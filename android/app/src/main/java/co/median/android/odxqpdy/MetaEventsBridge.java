package co.median.android.odxqpdy;

import android.app.Application;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

import com.facebook.FacebookSdk;
import com.facebook.appevents.AppEventsConstants;
import com.facebook.appevents.AppEventsLogger;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Set;

/**
 * MetaEvents — Facebook (Meta) app events, so Facebook ads can see which taps
 * became installs, accounts and finished setups (Anna, Nov 29 2026: "You were
 * supposed to put facebooks tracking in the code"). Until then Ads Manager's
 * Results column stayed empty: nothing told Meta an ad became an install.
 *
 * NOTHING GOES TO META UNTIL THE WEB APP SAYS SO. The manifest turns the SDK's
 * own start-up, automatic events and advertising-ID collection off
 * (AndroidManifest.xml, com.facebook.sdk.*). The web app calls start() on each
 * open only once META_EVENTS_LIVE is true in src/lib/metaEvents.js, which waits
 * for the privacy policy to name Meta. start() turns on what Meta's own setup
 * would: the install and app-open events and the advertising ID. stop() turns
 * them back off (from the next open on; the SDK remembers the choice).
 * Never sent, whatever the web app asks: screen titles and screen layouts
 * (AutoLogMetaDataEnabled / AutoLogProductImprovementEnabled are false in the
 * manifest), and any event outside ALLOWED. Events carry no task, name, email
 * or anything typed.
 *
 * Needs the app's client token. The web app hands it to start({ clientToken })
 * from the Base44 secret FACEBOOK_CLIENT_TOKEN (metaConfig function; Anna
 * pastes it once, never in code), so this build doesn't have to carry it.
 * (android/local.properties facebook.clientToken also works, built in.)
 * Without either the SDK can't start, start() answers
 * { ok: false, reason: "no_client_token" } and nothing is sent.
 */
@CapacitorPlugin(name = "MetaEvents")
public class MetaEventsBridge extends Plugin {

    private static final String TAG = "ADHDone";

    private static final Set<String> ALLOWED = new HashSet<>(Arrays.asList(
            AppEventsConstants.EVENT_NAME_COMPLETED_REGISTRATION,
            AppEventsConstants.EVENT_NAME_COMPLETED_TUTORIAL
    ));

    private static volatile boolean started = false;

    private boolean ready() {
        try {
            return FacebookSdk.isInitialized();
        } catch (Throwable t) {
            return false;
        }
    }

    @PluginMethod
    public void start(PluginCall call) {
        // On the main thread, where the SDK normally starts (FacebookInitProvider):
        // it registers activity callbacks while starting.
        new Handler(Looper.getMainLooper()).post(() -> startOnMain(call));
    }

    @SuppressWarnings("deprecation")
    private void startOnMain(PluginCall call) {
        JSObject ret = new JSObject();
        // No token in this build (the usual case): the one from the web app.
        // FacebookInitProvider tried at app start and stopped for lack of it;
        // with the token set first, starting again goes through.
        String token = call.getString("clientToken", "");
        if (!ready() && token != null && !token.trim().isEmpty()) {
            try {
                FacebookSdk.setClientToken(token.trim());
                FacebookSdk.sdkInitialize(getContext().getApplicationContext());
            } catch (Throwable t) {
                Log.w(TAG, "MetaEvents: SDK did not start: " + t.getMessage());
            }
        }
        if (!ready()) {
            ret.put("ok", false);
            ret.put("reason", "no_client_token");
            call.resolve(ret);
            return;
        }
        try {
            FacebookSdk.setAutoInitEnabled(true);
            FacebookSdk.fullyInitialize();
            FacebookSdk.setAdvertiserIDCollectionEnabled(true);
            FacebookSdk.setAutoLogAppEventsEnabled(true);
            Application app = getActivity() != null ? getActivity().getApplication() : null;
            // Publishes the install once per phone and starts the app-open events.
            if (app != null) AppEventsLogger.activateApp(app);
            started = true;
            ret.put("ok", true);
        } catch (Throwable t) {
            Log.w(TAG, "MetaEvents.start failed: " + t.getMessage());
            ret.put("ok", false);
            ret.put("reason", "error");
        }
        call.resolve(ret);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        started = false;
        JSObject ret = new JSObject();
        if (ready()) {
            try {
                FacebookSdk.setAutoLogAppEventsEnabled(false);
                FacebookSdk.setAdvertiserIDCollectionEnabled(false);
                FacebookSdk.setAutoInitEnabled(false);
            } catch (Throwable t) {
                Log.w(TAG, "MetaEvents.stop failed: " + t.getMessage());
            }
        }
        ret.put("ok", true);
        call.resolve(ret);
    }

    /** { name: "fb_mobile_complete_registration", params: { fb_registration_method: "..." } } */
    @PluginMethod
    public void log(PluginCall call) {
        JSObject ret = new JSObject();
        String name = call.getString("name", "");
        if (!started || !ready() || name == null || !ALLOWED.contains(name)) {
            ret.put("ok", false);
            call.resolve(ret);
            return;
        }
        try {
            Bundle bundle = new Bundle();
            JSObject params = call.getObject("params");
            if (params != null) {
                Iterator<String> keys = params.keys();
                while (keys.hasNext()) {
                    String k = keys.next();
                    Object v = params.opt(k);
                    if (v instanceof Number) {
                        bundle.putDouble(k, ((Number) v).doubleValue());
                    } else if (v != null) {
                        String s = String.valueOf(v);
                        bundle.putString(k, s.length() > 40 ? s.substring(0, 40) : s);
                    }
                }
            }
            AppEventsLogger.newLogger(getContext()).logEvent(name, bundle);
            ret.put("ok", true);
        } catch (Throwable t) {
            Log.w(TAG, "MetaEvents.log failed: " + t.getMessage());
            ret.put("ok", false);
        }
        call.resolve(ret);
    }
}
