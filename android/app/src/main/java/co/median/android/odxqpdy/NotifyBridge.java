package co.median.android.odxqpdy;

import android.util.Log;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import com.onesignal.OneSignal;
import com.onesignal.user.subscriptions.IPushSubscription;
import com.onesignal.user.subscriptions.IPushSubscriptionObserver;
import com.onesignal.user.subscriptions.PushSubscriptionChangedState;
import com.onesignal.user.subscriptions.PushSubscriptionState;
import com.onesignal.notifications.INotification;
import com.onesignal.notifications.INotificationClickListener;
import com.onesignal.notifications.INotificationClickEvent;

import kotlin.coroutines.Continuation;
import kotlin.coroutines.CoroutineContext;
import kotlin.coroutines.EmptyCoroutineContext;

import org.jetbrains.annotations.NotNull;
import org.json.JSONObject;

import java.util.Iterator;

/**
 * NotifyBridge — Custom Capacitor plugin bridging the web app to the native OneSignal SDK.
 * Called from the web app via: window.Capacitor.Plugins.NotifyBridge.<method>()
 */
@CapacitorPlugin(name = "NotifyBridge")
public class NotifyBridge extends Plugin {

    private static final String TAG = "NotifyBridge";

    // Holds the additional-data payload of the notification that opened the
    // app on cold start. The web app retrieves (and clears) it via
    // getLaunchNotification() so the follow-up popup can be shown even when
    // the JS listener wasn't attached yet when the click fired.
    private static JSONObject lastLaunchNotificationData = null;

    /** Event emitted once the push subscription actually has an FCM token. */
    private static final String EVENT_SUBSCRIPTION_CHANGED = "pushSubscriptionChanged";

    // ── The sign-in sheet (build 52 on) ──────────────────────────────────
    // Google stopped letting people sign in inside an app's built-in browser
    // (Anna's phone, Dec 17 2026: "Couldn't sign you in. This browser or app
    // may not be secure."). So Continue with Google and Continue with Facebook
    // open the sign-in page in a browser sheet on top of the app (a Custom
    // Tab: the phone's real browser, where the person is usually signed in
    // already). When they have signed in, the page sends them back with an
    // adhdone://signin link. The manifest gives that link to MainActivity;
    // because the sheet sat on top of MainActivity in the same task
    // (launchMode singleTask), Android closes the sheet as it delivers the
    // link, and the web app is told with the "signInReturn" event. The sign-in
    // itself is never in that link: the web app fetches it, locked, from the
    // signInHandoff function (src/lib/browserSignIn.js has the whole story).
    // Anna: "make the next ... build and get this working the way it's
    // supposed to!!!" (YES_LIST.md).
    private static final String EVENT_SIGN_IN_RETURN = "signInReturn";
    private static final int SIGN_IN_RETURN_MAX = 2000;
    /** The plugin the running web app talks to, for deliverSignInReturn(). */
    private static NotifyBridge live = null;
    /** The link the sheet came back with, until the web app has asked for it. */
    private static String waitingSignInReturn = null;

    /** Held so it can be detached in handleOnDestroy() and not leak the plugin. */
    private IPushSubscriptionObserver pushSubscriptionObserver = null;

    @Override
    public void load() {
        Log.d(TAG, "NotifyBridge loaded");
        super.load();
        live = this;
        registerNotificationClickListener();
        registerPushSubscriptionObserver();
    }

    @Override
    protected void handleOnDestroy() {
        if (live == this) {
            live = null;
        }
        removePushSubscriptionObserver();
        super.handleOnDestroy();
    }

    /**
     * Watch the push subscription so the web app learns when the device becomes genuinely
     * deliverable.
     *
     * On a fresh install OneSignal.login() returns before FCM has issued a token: the
     * subscription record exists but has no token behind it, so a player ID saved at that
     * moment is undeliverable (cronTaskReminders -> notifySend targets include_player_ids).
     * This fires when the token lands, letting the web app save the ID at the right moment
     * instead of at t=0.
     */
    private void registerPushSubscriptionObserver() {
        try {
            IPushSubscription subscription = OneSignal.getUser().getPushSubscription();
            if (subscription == null) {
                Log.w(TAG, "No push subscription available to observe");
                return;
            }

            pushSubscriptionObserver = new IPushSubscriptionObserver() {
                @Override
                public void onPushSubscriptionChange(@NotNull PushSubscriptionChangedState state) {
                    try {
                        PushSubscriptionState current = state.getCurrent();
                        if (current == null) {
                            return;
                        }

                        String token = current.getToken();
                        String id = current.getId();
                        boolean optedIn = current.getOptedIn();

                        // Only interesting once a real token exists — that is the moment the
                        // device can actually receive a push.
                        if (token == null || token.isEmpty()) {
                            Log.d(TAG, "Push subscription changed but token is still empty");
                            return;
                        }

                        JSObject payload = new JSObject();
                        payload.put("id", id != null ? id : "");
                        payload.put("token", token);
                        payload.put("optedIn", optedIn);
                        payload.put("subscribed", optedIn);

                        Log.d(TAG, "Push subscription ready: id=" + id + " optedIn=" + optedIn);
                        notifyListeners(EVENT_SUBSCRIPTION_CHANGED, payload, true);
                    } catch (Exception e) {
                        Log.e(TAG, "Error handling push subscription change: " + e.getMessage());
                    }
                }
            };

            subscription.addObserver(pushSubscriptionObserver);
            Log.d(TAG, "Push subscription observer registered");
        } catch (Exception e) {
            Log.e(TAG, "Failed to register push subscription observer: " + e.getMessage());
        }
    }

    private void removePushSubscriptionObserver() {
        if (pushSubscriptionObserver == null) {
            return;
        }
        try {
            IPushSubscription subscription = OneSignal.getUser().getPushSubscription();
            if (subscription != null) {
                subscription.removeObserver(pushSubscriptionObserver);
                Log.d(TAG, "Push subscription observer removed");
            }
        } catch (Exception e) {
            Log.w(TAG, "Failed to remove push subscription observer: " + e.getMessage());
        } finally {
            pushSubscriptionObserver = null;
        }
    }

    /**
     * Register a OneSignal click listener so tapping a notification emits a
     * "notificationOpened" Capacitor event to the web app and stores the data
     * for cold-start retrieval. Without this, notification taps only open the
     * app and the web-side follow-up popup never appears.
     */
    private void registerNotificationClickListener() {
        try {
            OneSignal.getNotifications().addClickListener(new INotificationClickListener() {
                @Override
                public void onClick(@NotNull INotificationClickEvent event) {
                    try {
                        INotification notification = event.getNotification();
                        JSONObject data = notification.getAdditionalData();
                        if (data == null) data = new JSONObject();
                        // Which action button was tapped (snooze_15, snooze_60, complete),
                        // or nothing for a plain tap. The web app acts on it; without this
                        // every button just opened the app.
                        try {
                            String actionId = event.getResult() != null ? event.getResult().getActionId() : null;
                            if (actionId != null && !actionId.isEmpty()) {
                                data.put("actionId", actionId);
                            }
                        } catch (Exception ignored) {
                        }

                        // Store for cold-start retrieval (getLaunchNotification)
                        lastLaunchNotificationData = data;

                        // Emit to any live web listeners (warm start)
                        JSObject wrapper = new JSObject();
                        wrapper.put("data", toJSObject(data));
                        notifyListeners("notificationOpened", wrapper);

                        Log.d(TAG, "Notification opened, data: " + data.toString());
                    } catch (Exception e) {
                        Log.e(TAG, "Error handling notification click: " + e.getMessage());
                    }
                }
            });
            Log.d(TAG, "Notification click listener registered");
        } catch (Exception e) {
            Log.e(TAG, "Failed to register notification click listener: " + e.getMessage());
        }
    }

    /** Convert a JSONObject to a Capacitor JSObject by copying keys. */
    private JSObject toJSObject(JSONObject data) {
        JSObject result = new JSObject();
        if (data == null) return result;
        Iterator<String> keys = data.keys();
        while (keys.hasNext()) {
            String key = keys.next();
            try {
                Object value = data.get(key);
                result.put(key, value == null ? "" : value);
            } catch (Exception e) {
                // skip unreadable key
            }
        }
        return result;
    }

    /** Associate the logged-in user's email with their OneSignal player ID */
    @PluginMethod
    public void login(PluginCall call) {
        String externalId = call.getString("externalId");
        if (externalId == null || externalId.isEmpty()) {
            call.reject("External ID is required");
            return;
        }
        try {
            OneSignal.login(externalId);

            String playerId = getPlayerId();
            JSObject result = new JSObject();
            result.put("playerId", playerId);
            result.put("externalId", externalId);

            // Honest readiness. OneSignal.login() is asynchronous, so on a fresh install the
            // token is usually still empty here — "subscribed" says whether this device can
            // actually receive a push right now, rather than implying success. The web app
            // should wait for the "pushSubscriptionChanged" event before saving the player ID
            // when subscribed is false.
            String token = "";
            boolean optedIn = false;
            try {
                IPushSubscription sub = OneSignal.getUser().getPushSubscription();
                if (sub != null) {
                    String subToken = sub.getToken();
                    token = subToken != null ? subToken : "";
                    optedIn = sub.getOptedIn();
                }
            } catch (Exception e) {
                Log.w(TAG, "Could not read push subscription state: " + e.getMessage());
            }

            boolean subscribed = !token.isEmpty() && optedIn;
            result.put("token", token);
            result.put("optedIn", optedIn);
            result.put("subscribed", subscribed);

            Log.d(TAG, "login: playerId=" + playerId + " hasToken=" + !token.isEmpty()
                    + " optedIn=" + optedIn + " subscribed=" + subscribed);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Failed to login: " + e.getMessage());
        }
    }

    /** Get the OneSignal Player ID for this device */
    @PluginMethod
    public void getPlayerId(PluginCall call) {
        try {
            JSObject result = new JSObject();
            result.put("playerId", getPlayerId());
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Failed to get Player ID: " + e.getMessage());
        }
    }

    /** Remove the external user ID association (call on logout) */
    @PluginMethod
    public void logout(PluginCall call) {
        try {
            OneSignal.logout();
            call.resolve();
        } catch (Exception e) {
            call.reject("Failed to logout: " + e.getMessage());
        }
    }

    /**
     * Opens ADHDone's page in the Play Store app, for the "there's an update"
     * popup. The web app can't do this itself: the WebView keeps every web
     * link inside the app and only hands sms:/tel:/mailto:/geo: to other apps
     * (MainActivity.launchExternalScheme). Falls back to the Play web page in
     * the phone's browser when the Play Store app isn't there.
     */
    @PluginMethod
    public void openPlayStore(PluginCall call) {
        String pkg = getContext().getPackageName();
        try {
            android.content.Intent market = new android.content.Intent(android.content.Intent.ACTION_VIEW,
                    android.net.Uri.parse("market://details?id=" + pkg));
            market.setPackage("com.android.vending");
            market.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(market);
            call.resolve();
            return;
        } catch (android.content.ActivityNotFoundException e) {
            Log.w(TAG, "openPlayStore: no Play Store app, trying the web page");
        } catch (Exception e) {
            Log.w(TAG, "openPlayStore: Play Store app refused, trying the web page", e);
        }
        try {
            android.content.Intent web = new android.content.Intent(android.content.Intent.ACTION_VIEW,
                    android.net.Uri.parse("https://play.google.com/store/apps/details?id=" + pkg));
            web.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(web);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not open the Play Store: " + e.getMessage());
        }
    }

    /**
     * Opens a web link in the phone's browser, or in the app that owns it (a
     * video-session link opens BetterHelp, say), for a link in a task's notes
     * (Anna, Oct 19 2026). The web app can't do this itself: the WebView keeps
     * every web page inside the app (MainActivity.launchExternalScheme hands
     * out only sms:/tel:/mailto:/geo:). Web links only.
     */
    @PluginMethod
    public void openUrl(PluginCall call) {
        String url = call.getString("url", "");
        android.net.Uri uri;
        try {
            uri = android.net.Uri.parse(url == null ? "" : url.trim());
        } catch (Exception e) {
            call.reject("Not a link");
            return;
        }
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(java.util.Locale.US);
        if (!"http".equals(scheme) && !"https".equals(scheme)) {
            call.reject("Only web links open here");
            return;
        }
        try {
            android.content.Intent view = new android.content.Intent(android.content.Intent.ACTION_VIEW, uri);
            view.addCategory(android.content.Intent.CATEGORY_BROWSABLE);
            view.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(view);
            call.resolve();
        } catch (Exception e) {
            Log.w(TAG, "openUrl: could not open the link", e);
            call.reject("Could not open the link: " + e.getMessage());
        }
    }

    /**
     * Opens a sign-in page in a browser sheet on top of the app (a Custom
     * Tab), build 52 on. https links only. Resolves { way: "tab" } when a
     * browser that can show a sheet took it, { way: "browser" } when the link
     * went to the phone's browser the ordinary way. { browser: "<package>" }
     * asks for one particular browser when it can show a sheet (the web app
     * sends none today: the phone's own default browser is used).
     */
    @PluginMethod
    public void openSignIn(PluginCall call) {
        String url = call.getString("url", "");
        android.net.Uri uri;
        try {
            uri = android.net.Uri.parse(url == null ? "" : url.trim());
        } catch (Exception e) {
            call.reject("Not a link");
            return;
        }
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(java.util.Locale.US);
        if (!"https".equals(scheme)) {
            call.reject("Only https links open here");
            return;
        }
        android.app.Activity activity = getActivity();
        if (activity == null) {
            call.reject("No screen to open it over");
            return;
        }
        // A new sign-in: a return left over from an earlier one is not wanted.
        waitingSignInReturn = null;

        JSObject ret = new JSObject();
        try {
            // Which browser shows the sheet: the one asked for if it can, else the
            // phone's default browser if it can. null: none can be found.
            String wanted = call.getString("browser", "");
            String pkg = null;
            try {
                if (wanted != null && !wanted.trim().isEmpty()) {
                    pkg = androidx.browser.customtabs.CustomTabsClient.getPackageName(
                            activity, java.util.Collections.singletonList(wanted.trim()), true);
                }
                if (pkg == null) {
                    pkg = androidx.browser.customtabs.CustomTabsClient.getPackageName(activity, null);
                }
            } catch (Exception e) {
                Log.w(TAG, "openSignIn: could not look for a browser", e);
            }

            androidx.browser.customtabs.CustomTabsIntent tab =
                    new androidx.browser.customtabs.CustomTabsIntent.Builder()
                            .setShowTitle(false)
                            .setShareState(androidx.browser.customtabs.CustomTabsIntent.SHARE_STATE_OFF)
                            .build();
            // Tells the page it was this app that opened it (document.referrer),
            // which a link somebody was sent can never say.
            tab.intent.putExtra(android.content.Intent.EXTRA_REFERRER,
                    android.net.Uri.parse("android-app://" + activity.getPackageName()));
            if (pkg != null) {
                tab.intent.setPackage(pkg);
            }
            // From the activity, with no NEW_TASK: the sheet goes on top of
            // MainActivity in this task, which is what lets the return link
            // close it.
            tab.launchUrl(activity, uri);
            ret.put("way", pkg != null ? "tab" : "browser");
            call.resolve(ret);
            return;
        } catch (Exception e) {
            Log.w(TAG, "openSignIn: no browser sheet, trying the browser itself", e);
        }
        try {
            android.content.Intent view = new android.content.Intent(android.content.Intent.ACTION_VIEW, uri);
            view.addCategory(android.content.Intent.CATEGORY_BROWSABLE);
            view.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
            activity.startActivity(view);
            ret.put("way", "browser");
            call.resolve(ret);
        } catch (Exception e) {
            Log.w(TAG, "openSignIn: could not open the sign-in page", e);
            call.reject("Could not open the sign-in page: " + e.getMessage());
        }
    }

    /**
     * Closes the sign-in sheet from the app's side: brings MainActivity back
     * to the front of its task, which removes whatever sits on top of it. For
     * the web app when it has the sign-in before the page has sent the person
     * back. Does nothing visible when no sheet is open.
     */
    @PluginMethod
    public void closeSignIn(PluginCall call) {
        android.app.Activity activity = getActivity();
        if (activity == null) {
            call.resolve();
            return;
        }
        try {
            android.content.Intent front = new android.content.Intent(activity, MainActivity.class);
            front.addFlags(android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP
                    | android.content.Intent.FLAG_ACTIVITY_SINGLE_TOP);
            activity.startActivity(front);
            call.resolve();
        } catch (Exception e) {
            Log.w(TAG, "closeSignIn: could not come back to the front", e);
            call.reject("Could not close the sign-in page: " + e.getMessage());
        }
    }

    /**
     * The adhdone://signin link the sheet came back with, once: { url } or
     * { url: "" }. For an app that was started by that link (the phone had
     * closed it while the sheet was in front), where the event below fired
     * before the web app was listening.
     */
    @PluginMethod
    public void getSignInReturn(PluginCall call) {
        JSObject result = new JSObject();
        result.put("url", waitingSignInReturn == null ? "" : waitingSignInReturn);
        waitingSignInReturn = null;
        call.resolve(result);
    }

    /** MainActivity hands over the adhdone://signin link the sheet came back with. */
    static void deliverSignInReturn(String link) {
        String value = link == null ? "" : link;
        if (value.length() > SIGN_IN_RETURN_MAX) {
            value = value.substring(0, SIGN_IN_RETURN_MAX);
        }
        waitingSignInReturn = value;
        NotifyBridge plugin = live;
        if (plugin == null) {
            Log.d(TAG, "signInReturn: held until the web app asks");
            return;
        }
        try {
            JSObject payload = new JSObject();
            payload.put("url", value);
            plugin.notifyListeners(EVENT_SIGN_IN_RETURN, payload, true);
            Log.d(TAG, "signInReturn: told the web app");
        } catch (Exception e) {
            Log.w(TAG, "signInReturn: could not tell the web app", e);
        }
    }

    /**
     * Google Play's own update screen, inside the app (InAppUpdate). Resolves
     * { result: "started" | "cancelled" | "none" | "unavailable" | "failed" };
     * the web app opens the Play Store page (openPlayStore) for anything but
     * "started". Builds before 1.3.12 don't have this.
     */
    @PluginMethod
    public void startAppUpdate(PluginCall call) {
        android.app.Activity activity = getActivity();
        if (activity == null) {
            JSObject ret = new JSObject();
            ret.put("result", "unavailable");
            call.resolve(ret);
            return;
        }
        InAppUpdate.start(activity, outcome -> {
            JSObject ret = new JSObject();
            ret.put("result", outcome);
            call.resolve(ret);
        });
    }

    /** Request POST_NOTIFICATIONS permission (required for Android 13+) */
    @PluginMethod
    public void requestPermission(PluginCall call) {
        try {
            OneSignal.getNotifications().requestPermission(true, new Continuation<Boolean>() {
                @NotNull
                @Override
                public CoroutineContext getContext() {
                    return EmptyCoroutineContext.INSTANCE;
                }

                @Override
                public void resumeWith(@NotNull Object result) {
                    // `result` is the granted Boolean, or a kotlin.Result.Failure if the
                    // coroutine threw. Previously this was discarded, so the web app could
                    // not tell a granted permission from a denied one.
                    boolean granted = (result instanceof Boolean) && (Boolean) result;
                    JSObject response = new JSObject();
                    response.put("granted", granted);
                    Log.d(TAG, "requestPermission: granted=" + granted);
                    call.resolve(response);
                }
            });
        } catch (Exception e) {
            call.reject("Failed to request permission: " + e.getMessage());
        }
    }

    /**
     * Returns the data payload of the notification that opened the app (cold
     * start), then clears it so the popup only fires once. Returns an empty
     * object when the app was not opened from a notification.
     */
    @PluginMethod
    public void getLaunchNotification(PluginCall call) {
        try {
            JSObject result = new JSObject();
            if (lastLaunchNotificationData != null) {
                JSObject notification = new JSObject();
                notification.put("data", toJSObject(lastLaunchNotificationData));
                result.put("notification", notification);
                // Clear so it only triggers once per launch
                lastLaunchNotificationData = null;
            }
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Failed to get launch notification: " + e.getMessage());
        }
    }

    private String getPlayerId() {
        String id = OneSignal.getUser().getOnesignalId();
        if (id == null || id.isEmpty()) {
            IPushSubscription sub = OneSignal.getUser().getPushSubscription();
            if (sub != null) id = sub.getId();
        }
        return id != null ? id : "";
    }
}