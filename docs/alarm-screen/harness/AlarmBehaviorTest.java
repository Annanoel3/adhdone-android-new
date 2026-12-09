package co.median.android.odxqpdy;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.app.Activity;
import android.app.Notification;
import android.content.Context;
import android.content.Intent;
import android.os.SystemClock;
import android.view.MotionEvent;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;

import androidx.test.core.app.ApplicationProvider;

import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowLooper;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * What the alarm screen DOES, with no phone: which buttons each kind of alarm
 * has, what each one sends, that Later needs the full hold, and the off
 * switch. Copied into the build COPY by setup.py; never part of the app.
 */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, application = android.app.Application.class, shadows = { AlarmShotTest.QuietKeyguard.class })
public class AlarmBehaviorTest {

    private Context ctx;

    @Before
    public void setUp() {
        RuntimeEnvironment.setQualifiers("w360dp-h760dp-xhdpi");
        ctx = ApplicationProvider.getApplicationContext();
        ctx.getSharedPreferences("adhdone_alarm_screen", 0).edit().clear().commit();
        AlarmTheme.clear(ctx);
    }

    private static AlarmStore.Entry task(String id) {
        AlarmStore.Entry e = new AlarmStore.Entry();
        e.id = id;
        e.taskId = "t1";
        e.title = "Water the plants";
        e.heading = "Water the plants";
        e.body = "Now's a good time.";
        e.at = System.currentTimeMillis() - 10 * 60 * 1000L;
        return e;
    }

    private AlarmActivity open(AlarmStore.Entry e, boolean markDone) {
        AlarmStore.put(ctx, e);
        Intent i = new Intent(ctx, AlarmActivity.class).putExtra(AlarmScheduler.EXTRA_ALARM_ID, e.id);
        if (markDone) {
            i.putExtra(AlarmActivity.EXTRA_MARK_DONE, true);
        }
        AlarmActivity a = Robolectric.buildActivity(AlarmActivity.class, i).setup().get();
        ShadowLooper.idleMainLooper(2, TimeUnit.SECONDS);
        return a;
    }

    private static List<String> sentToService(Activity a) {
        List<String> out = new ArrayList<>();
        Intent i;
        while ((i = shadowOf(a).getNextStartedService()) != null) {
            out.add(String.valueOf(i.getAction()));
        }
        return out;
    }

    private static String openedPath(Activity a) {
        Intent i = shadowOf(a).getNextStartedActivity();
        return i == null ? null : i.getStringExtra(WidgetBridge.EXTRA_WIDGET_PATH);
    }

    private static boolean shown(Activity a, int id) {
        View v = a.findViewById(id);
        return v != null && v.getVisibility() == View.VISIBLE;
    }

    /**
     * From here on the test moves the clock itself: each idleMainLooper(x)
     * runs one frame x later. Left to itself, Robolectric runs a view's
     * frame-by-frame work to its end in no time, which is not what a phone does.
     */
    private static void ownTheClock() {
        org.robolectric.shadows.ShadowChoreographer.setPaused(true);
        org.robolectric.shadows.ShadowChoreographer.setFrameDelay(java.time.Duration.ofMillis(16));
    }

    private static void touch(View v, int action) {
        long t = SystemClock.uptimeMillis();
        v.dispatchTouchEvent(MotionEvent.obtain(t, t, action, 60f, 30f, 0));
    }

    private List<String> banner(AlarmStore.Entry e) throws Exception {
        java.lang.reflect.Method m = AlarmService.class.getDeclaredMethod("buildNotification", Context.class,
                AlarmStore.Entry.class, String.class, boolean.class, boolean.class, long.class);
        m.setAccessible(true);
        Notification n = (Notification) m.invoke(null, ctx, e, "test", false, false, 0L);
        List<String> out = new ArrayList<>();
        if (n.actions != null) {
            for (Notification.Action act : n.actions) {
                out.add(String.valueOf(act.title));
            }
        }
        return out;
    }

    @Test
    public void aTaskHasDoneAndLaterAndNothingElse() {
        AlarmActivity a = open(task("two"), false);
        assertTrue(shown(a, R.id.alarm_done));
        assertTrue(shown(a, R.id.alarm_later_hold));
        assertFalse("Snooze is showing", shown(a, R.id.alarm_snooze_10) || shown(a, R.id.alarm_snooze_30) || shown(a, R.id.alarm_snooze_60) || shown(a, R.id.alarm_snooze_label));
        assertFalse("Open task is showing on a plain task", shown(a, R.id.alarm_dismiss));
        assertEquals("Done ✓", ((Button) a.findViewById(R.id.alarm_done)).getText().toString());
    }

    @Test
    public void laterNeedsTheWholeHold() {
        AlarmActivity a = open(task("hold"), false);
        ownTheClock();
        View hold = a.findViewById(R.id.alarm_later_hold);
        touch(hold, MotionEvent.ACTION_DOWN);
        // (Timed off the hold's own length: 1 second from the build after 51.)
        ShadowLooper.idleMainLooper(HoldLaterView.HOLD_MS - 250, TimeUnit.MILLISECONDS);
        assertFalse("Later happened before the hold was over", a.isFinishing());
        ShadowLooper.idleMainLooper(450, TimeUnit.MILLISECONDS);
        assertTrue("Later did not happen after a full hold", a.isFinishing());
        assertTrue(sentToService(a).contains(AlarmService.ACTION_LATER));
    }

    @Test
    public void aQuickTapOnLaterOnlySaysKeepHolding() {
        AlarmActivity a = open(task("tap"), false);
        ownTheClock();
        View hold = a.findViewById(R.id.alarm_later_hold);
        touch(hold, MotionEvent.ACTION_DOWN);
        ShadowLooper.idleMainLooper(120, TimeUnit.MILLISECONDS);
        touch(hold, MotionEvent.ACTION_UP);
        ShadowLooper.idleMainLooper(1, TimeUnit.SECONDS);
        assertFalse(a.isFinishing());
        assertFalse(sentToService(a).contains(AlarmService.ACTION_LATER));
        assertEquals(ctx.getString(R.string.alarm_hold_more), ((TextView) a.findViewById(R.id.alarm_later_hint)).getText().toString());
        ShadowLooper.idleMainLooper(3, TimeUnit.SECONDS);
        assertEquals(ctx.getString(R.string.alarm_later_hint), ((TextView) a.findViewById(R.id.alarm_later_hint)).getText().toString());
    }

    @Test
    public void lettingGoEarlyIsNotLater() {
        AlarmActivity a = open(task("early"), false);
        ownTheClock();
        View hold = a.findViewById(R.id.alarm_later_hold);
        touch(hold, MotionEvent.ACTION_DOWN);
        ShadowLooper.idleMainLooper(500, TimeUnit.MILLISECONDS);
        touch(hold, MotionEvent.ACTION_UP);
        ShadowLooper.idleMainLooper(2, TimeUnit.SECONDS);
        assertFalse(a.isFinishing());
        assertFalse(sentToService(a).contains(AlarmService.ACTION_LATER));
    }

    @Test
    public void aScreenReadersDoubleTapCountsAsTheHold() {
        AlarmActivity a = open(task("reader"), false);
        a.findViewById(R.id.alarm_later_hold).performClick();
        assertTrue(a.isFinishing());
        assertTrue(sentToService(a).contains(AlarmService.ACTION_LATER));
    }

    @Test
    public void doneFinishesTheTaskInTheApp() {
        AlarmActivity a = open(task("done"), false);
        a.findViewById(R.id.alarm_done).performClick();
        assertTrue(a.isFinishing());
        assertTrue(sentToService(a).contains(AlarmService.ACTION_DONE));
        String path = openedPath(a);
        assertNotNull(path);
        assertTrue(path, path.contains("taskId=t1") && path.contains("done=1"));
    }

    @Test
    public void doneOnTheBannerDoesTheSame() {
        AlarmActivity a = open(task("bannerdone"), true);
        assertTrue(sentToService(a).contains(AlarmService.ACTION_DONE));
        String path = openedPath(a);
        assertNotNull(path);
        assertTrue(path, path.contains("done=1"));
    }

    @Test
    public void theBannerHasDoneAndLaterToo() throws Exception {
        assertEquals(Arrays.asList("Done ✓", "Later"), banner(task("b1")));
        AlarmStore.Entry ev = task("b2");
        ev.event = true;
        assertEquals(Arrays.asList("Stop"), banner(ev));
        AlarmStore.Entry timer = task("b3");
        timer.taskId = "";
        timer.noSnooze = true;
        assertEquals(Arrays.asList("Stop"), banner(timer));
        // switched off: the earlier banner
        ctx.getSharedPreferences("adhdone_alarm_screen", 0).edit().putString("screen", "classic").commit();
        assertEquals(Arrays.asList("Snooze 10 min", "Done ✓", "Stop"), banner(task("b4")));
    }

    @Test
    public void aTaskWithSomethingToDoInTheAppGetsItsButton() {
        AlarmStore.Entry e = task("text");
        e.openLabel = "Send the text";
        AlarmActivity a = open(e, false);
        assertTrue(shown(a, R.id.alarm_dismiss));
        assertEquals("Send the text", ((Button) a.findViewById(R.id.alarm_dismiss)).getText().toString());
        a.findViewById(R.id.alarm_dismiss).performClick();
        assertTrue(sentToService(a).contains(AlarmService.ACTION_DISMISS));
        String path = openedPath(a);
        assertNotNull(path);
        assertTrue(path, path.contains("taskId=t1") && !path.contains("done=1"));
    }

    @Test
    public void anEventHasGotItAndNoLater() {
        AlarmStore.Entry e = task("event");
        e.event = true;
        AlarmActivity a = open(e, false);
        assertEquals("Got it", ((Button) a.findViewById(R.id.alarm_done)).getText().toString());
        assertFalse(shown(a, R.id.alarm_later_hold));
        assertFalse(shown(a, R.id.alarm_dismiss));
        a.findViewById(R.id.alarm_done).performClick();
        assertTrue(sentToService(a).contains(AlarmService.ACTION_DISMISS));
        assertNull("Got it on an event opened the app", shadowOf(a).getNextStartedActivity());
    }

    @Test
    public void theTaskTimersEndShowsItsThreeChoices() {
        AlarmStore.Entry e = task("sprint");
        e.noSnooze = true;
        e.actionsJson = "[{\"label\":\"Keep going\",\"path\":\"/Home?sprint=keep\"},{\"label\":\"I finished the task\",\"path\":\"/Home?sprint=finish\"},{\"label\":\"Stop working\",\"path\":\"/Home?sprint=stop\"}]";
        AlarmActivity a = open(e, false);
        assertFalse(shown(a, R.id.alarm_done));
        assertFalse(shown(a, R.id.alarm_later_hold));
        assertEquals("Keep going", ((Button) a.findViewById(R.id.alarm_snooze_10)).getText().toString());
        assertEquals("I finished the task", ((Button) a.findViewById(R.id.alarm_snooze_30)).getText().toString());
        assertEquals("Stop working", ((Button) a.findViewById(R.id.alarm_snooze_60)).getText().toString());
        assertTrue(shown(a, R.id.alarm_snooze_10) && shown(a, R.id.alarm_snooze_30) && shown(a, R.id.alarm_snooze_60) && shown(a, R.id.alarm_dismiss));
        a.findViewById(R.id.alarm_snooze_30).performClick();
        assertEquals("/Home?sprint=finish", openedPath(a));
    }

    @Test
    public void theHelpingQuestionShowsYesAndNo() {
        AlarmStore.Entry e = task("ask");
        e.taskId = "";
        e.actionsJson = "[{\"label\":\"Yes\",\"path\":\"/Home?remindersHelping=yes\"},{\"label\":\"No\",\"path\":\"/Home?remindersHelping=no\"}]";
        AlarmActivity a = open(e, false);
        assertFalse(shown(a, R.id.alarm_done));
        assertFalse(shown(a, R.id.alarm_later_hold));
        assertEquals("Yes", ((Button) a.findViewById(R.id.alarm_snooze_10)).getText().toString());
        assertEquals("No", ((Button) a.findViewById(R.id.alarm_snooze_30)).getText().toString());
        assertFalse(shown(a, R.id.alarm_snooze_60));
        a.findViewById(R.id.alarm_snooze_30).performClick();
        assertEquals("/Home?remindersHelping=no", openedPath(a));
    }

    @Test
    public void thePhonesOwnBarsAreKeptClearOf() {
        AlarmActivity a = open(task("bars"), false);
        View content = a.findViewById(R.id.alarm_content);
        float d = a.getResources().getDisplayMetrics().density;
        // An older phone reports no bars (the system keeps the app out of them): nothing moves.
        assertEquals(Math.round(26 * d), content.getPaddingTop());
        assertEquals(Math.round(20 * d), content.getPaddingBottom());
        // Android 15 and up: a 40dp status bar and a 48dp three-button bar, drawn over the app.
        android.view.WindowInsets bars = new android.view.WindowInsets.Builder()
                .setInsets(android.view.WindowInsets.Type.systemBars(),
                        android.graphics.Insets.of(0, Math.round(40 * d), 0, Math.round(48 * d)))
                .build();
        a.findViewById(android.R.id.content).dispatchApplyWindowInsets(bars);
        ShadowLooper.idleMainLooper(2, TimeUnit.SECONDS);
        int h = a.getWindow().getDecorView().getHeight();
        int[] at = new int[2];
        for (int id : new int[] { R.id.alarm_clock, R.id.alarm_done, R.id.alarm_later_hold, R.id.alarm_later_hint }) {
            View v = a.findViewById(id);
            assertTrue(shown(a, id));
            v.getLocationInWindow(at);
            assertTrue("under the status bar", at[1] >= Math.round(40 * d));
            assertTrue("under the navigation bar", at[1] + v.getHeight() <= h - Math.round(48 * d));
        }
    }

    @Test
    @Config(sdk = 35)
    public void onALightThemeThePhonesOwnIconsGoDark() {
        AlarmTheme.set(ctx, java.util.Arrays.asList("#fcd3a6", "#fbbfa8", "#f7a9b4"), 180, "#111827", "#4b5563", "#8b5cf6", "#ffffff", "");
        AlarmActivity a = open(task("light bars"), false);
        assertTrue("the new screen did not come up", shown(a, R.id.alarm_later_hold));
        int look = a.getWindow().getDecorView().getWindowInsetsController().getSystemBarsAppearance();
        assertTrue((look & android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS) != 0);
    }

    @Test
    @Config(sdk = 35)
    public void onADarkThemeTheyStayWhite() {
        AlarmActivity a = open(task("dark bars"), false);
        assertTrue("the new screen did not come up", shown(a, R.id.alarm_later_hold));
        int look = a.getWindow().getDecorView().getWindowInsetsController().getSystemBarsAppearance();
        assertEquals(0, look & android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS);
    }

    @Test
    public void onItsSideTheTitleAndBothButtonsAreWhole() {
        RuntimeEnvironment.setQualifiers("w760dp-h360dp-land-xhdpi");
        AlarmActivity a = open(task("side"), false);
        assertFalse("the screen's own clock steps aside in a short window", shown(a, R.id.alarm_clock));
        android.widget.TextView big = a.findViewById(R.id.alarm_heading);
        assertTrue("the title is cut", big.getLayout().getLineBottom(0) <= big.getHeight());
        int h = a.getWindow().getDecorView().getHeight();
        int[] at = new int[2];
        for (int id : new int[] { R.id.alarm_done, R.id.alarm_later_hold }) {
            View v = a.findViewById(id);
            assertTrue(shown(a, id));
            v.getLocationInWindow(at);
            assertTrue(at[1] >= 0 && at[1] + v.getHeight() <= h);
        }
    }

    @Test
    public void aSmallPhoneWithBigTextCutsNoLine() {
        RuntimeEnvironment.setQualifiers("w320dp-h568dp-xhdpi");
        RuntimeEnvironment.setFontScale(1.3f);
        try {
            AlarmStore.Entry e = task("small");
            e.body = "Now's a good time. Two minutes and it's off your list.";
            AlarmActivity a = open(e, false);
            for (int id : new int[] { R.id.alarm_heading, R.id.alarm_task_title }) {
                android.widget.TextView tv = a.findViewById(id);
                if (tv.getVisibility() != View.VISIBLE || tv.getLineCount() == 0) {
                    continue;
                }
                int last = Math.min(tv.getLineCount(), Math.max(1, tv.getMaxLines())) - 1;
                assertTrue("a line of text is cut along its bottom", tv.getLayout().getLineBottom(last) <= tv.getHeight());
            }
        } finally {
            RuntimeEnvironment.setFontScale(1f);
        }
    }

    @Test
    public void threeTasksAtOnceOpenTheList() {
        AlarmStore.Entry e = task("three");
        e.companionsJson = "[{\"taskId\":\"t2\",\"title\":\"Feed the cat\"},{\"taskId\":\"t3\",\"title\":\"Take out the trash\"}]";
        AlarmActivity a = open(e, false);
        assertEquals("Open the app", ((Button) a.findViewById(R.id.alarm_done)).getText().toString());
        assertTrue(shown(a, R.id.alarm_later_hold));
        a.findViewById(R.id.alarm_done).performClick();
        assertEquals("/Tasks", openedPath(a));
    }

    @Test
    public void twoTasksEachGetTheirOwnDone() {
        AlarmStore.Entry e = task("pair");
        e.companionsJson = "[{\"taskId\":\"t2\",\"title\":\"Feed the cat\"}]";
        AlarmActivity a = open(e, false);
        View second = a.findViewById(R.id.alarm_done_row).findViewWithTag("done-second");
        assertNotNull(second);
        second.performClick();
        String path = openedPath(a);
        assertNotNull(path);
        assertTrue(path, path.contains("taskId=t2") && path.contains("done=1"));
    }

    @Test
    public void anAlarmThatIsNoLongerOnFileJustCloses() {
        Intent i = new Intent(ctx, AlarmActivity.class).putExtra(AlarmScheduler.EXTRA_ALARM_ID, "gone");
        AlarmActivity a = Robolectric.buildActivity(AlarmActivity.class, i).setup().get();
        assertTrue(a.isFinishing());
    }

    @Test
    public void theOffSwitchBringsTheEarlierScreenBack() throws Exception {
        assertTrue(AlarmLook.useNew(ctx));
        AlarmLook.adopt(ctx, new Base44Api.Result(200, new JSONObject().put("success", true), null));
        assertTrue("an answer with no word changed the screen", AlarmLook.useNew(ctx));
        AlarmLook.adopt(ctx, new Base44Api.Result(200, new JSONObject().put("alarm_screen", "classic"), null));
        assertFalse(AlarmLook.useNew(ctx));
        AlarmActivity a = open(task("classic"), false);
        assertNull(a.findViewById(R.id.alarm_later_hold));
        assertTrue(shown(a, R.id.alarm_snooze_10) && shown(a, R.id.alarm_later));
        AlarmLook.adopt(ctx, new Base44Api.Result(500, new JSONObject().put("alarm_screen", "new"), null));
        assertFalse("a failed answer changed the screen", AlarmLook.useNew(ctx));
        AlarmLook.adopt(ctx, new Base44Api.Result(200, new JSONObject().put("alarm_screen", "new"), null));
        assertTrue(AlarmLook.useNew(ctx));
    }

    @Test
    public void theEasedPlansAlarmIsDoneAndLaterOnly() {
        AlarmStore.Entry e = task("eased");
        e.eased = true;
        e.openLabel = "Send the text";
        AlarmActivity a = open(e, false);
        assertTrue(shown(a, R.id.alarm_done) && shown(a, R.id.alarm_later_hold));
        assertFalse(shown(a, R.id.alarm_dismiss) || shown(a, R.id.alarm_snooze_10));
    }

    // ---- slips: the alarm takes over a phone someone is in the middle of using (Nov 18 2026) ----

    /** The alarm screen the instant it comes up: nobody has had time to look yet. */
    private AlarmActivity openJustNow(AlarmStore.Entry e) {
        AlarmStore.put(ctx, e);
        Intent i = new Intent(ctx, AlarmActivity.class).putExtra(AlarmScheduler.EXTRA_ALARM_ID, e.id);
        AlarmActivity a = Robolectric.buildActivity(AlarmActivity.class, i).setup().get();
        ShadowLooper.idleMainLooper(100, TimeUnit.MILLISECONDS);
        return a;
    }

    private Notification trayCopy(String taskId) {
        android.app.NotificationManager nm = (android.app.NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        return shadowOf(nm).getNotification(("record:" + taskId).hashCode());
    }

    private static List<String> buttonsOn(Notification n) {
        List<String> out = new ArrayList<>();
        if (n != null && n.actions != null) {
            for (Notification.Action act : n.actions) {
                out.add(String.valueOf(act.title));
            }
        }
        return out;
    }

    @Test
    public void aTapTheInstantItTakesOverAPhoneInUseDoesNotCount() {
        AlarmActivity a = openJustNow(task("slip"));
        a.findViewById(R.id.alarm_done).performClick();
        assertFalse("a tap the instant the alarm took over finished the task", a.isFinishing());
        assertTrue(sentToService(a).isEmpty());
        assertNull(shadowOf(a).getNextStartedActivity());
        ShadowLooper.idleMainLooper(800, TimeUnit.MILLISECONDS);
        a.findViewById(R.id.alarm_done).performClick();
        assertTrue("Done still did nothing a moment later", a.isFinishing());
        assertTrue(sentToService(a).contains(AlarmService.ACTION_DONE));
    }

    @Test
    public void onAPhoneThatWasAsleepTheFirstTapCounts() {
        shadowOf((android.os.PowerManager) ctx.getSystemService(Context.POWER_SERVICE)).setIsInteractive(false);
        AlarmActivity a = openJustNow(task("asleep"));
        a.findViewById(R.id.alarm_done).performClick();
        assertTrue(a.isFinishing());
        assertTrue(sentToService(a).contains(AlarmService.ACTION_DONE));
    }

    @Test
    public void onALockedPhoneTheFirstTapCounts() {
        shadowOf((android.app.KeyguardManager) ctx.getSystemService(Context.KEYGUARD_SERVICE)).setKeyguardLocked(true);
        AlarmActivity a = openJustNow(task("locked"));
        a.findViewById(R.id.alarm_done).performClick();
        assertTrue(a.isFinishing());
        assertTrue(sentToService(a).contains(AlarmService.ACTION_DONE));
    }

    @Test
    public void theHoldForLaterDoesNotWait() {
        AlarmActivity a = openJustNow(task("holdnow"));
        ownTheClock();
        touch(a.findViewById(R.id.alarm_later_hold), MotionEvent.ACTION_DOWN);
        ShadowLooper.idleMainLooper(HoldLaterView.HOLD_MS + 200, TimeUnit.MILLISECONDS);
        assertTrue("a full hold begun at once was not Later", a.isFinishing());
        assertTrue(sentToService(a).contains(AlarmService.ACTION_LATER));
    }

    @Test
    public void doneOnTheBannerDoesNotWaitEither() {
        AlarmStore.Entry e = task("bannernow");
        AlarmStore.put(ctx, e);
        Intent i = new Intent(ctx, AlarmActivity.class).putExtra(AlarmScheduler.EXTRA_ALARM_ID, e.id)
                .putExtra(AlarmActivity.EXTRA_MARK_DONE, true);
        AlarmActivity a = Robolectric.buildActivity(AlarmActivity.class, i).setup().get();
        assertTrue(sentToService(a).contains(AlarmService.ACTION_DONE));
    }

    @Test
    public void everyOtherButtonWaitsTheSameMoment() {
        AlarmStore.Entry ev = task("gotit");
        ev.event = true;
        AlarmActivity a = openJustNow(ev);
        a.findViewById(R.id.alarm_done).performClick();
        assertFalse("Got it counted the instant the alarm took over", a.isFinishing());
        ShadowLooper.idleMainLooper(800, TimeUnit.MILLISECONDS);
        a.findViewById(R.id.alarm_done).performClick();
        assertTrue(a.isFinishing());
        // the earlier screen too
        ctx.getSharedPreferences("adhdone_alarm_screen", 0).edit().putString("screen", "classic").commit();
        AlarmActivity old = openJustNow(task("classicslip"));
        old.findViewById(R.id.alarm_dismiss).performClick();
        assertFalse("Stop on the earlier screen counted the instant it took over", old.isFinishing());
        ShadowLooper.idleMainLooper(800, TimeUnit.MILLISECONDS);
        old.findViewById(R.id.alarm_dismiss).performClick();
        assertTrue(old.isFinishing());
    }

    @Test
    public void closedWithHomeItsReminderShowsItself() {
        assertTrue(AlarmService.showsItselfAfter("home"));
        assertTrue(AlarmService.showsItselfAfter("closed"));
        assertFalse("two Backs are on purpose", AlarmService.showsItselfAfter("back"));
        AlarmStore.Entry e = task("homecopy");
        TaskActions.postRecord(ctx, e, true);
        Notification n = trayCopy("t1");
        assertNotNull("no copy of the reminder after Home", n);
        assertEquals("not on the channel that shows as a banner", AlarmService.CHANNEL_ID, n.getChannelId());
        assertFalse("marked silent, which Android never shows as a banner",
                n.getGroupAlertBehavior() == Notification.GROUP_ALERT_SUMMARY);
        assertEquals(Arrays.asList("Done", "Snooze 10 min"), buttonsOn(n));
        assertEquals("Water the plants", String.valueOf(n.extras.getCharSequence(Notification.EXTRA_TITLE)));
        android.app.NotificationManager nm = (android.app.NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        android.app.NotificationChannel ch = nm.getNotificationChannel(AlarmService.CHANNEL_ID);
        assertNotNull(ch);
        assertEquals(android.app.NotificationManager.IMPORTANCE_HIGH, ch.getImportance());
        assertNull("the banner would make a sound", ch.getSound());
        assertFalse("the banner would vibrate", ch.shouldVibrate());
    }

    @Test
    public void rungOutOrClosedWithBackItsReminderStillGoesInQuietly() {
        AlarmStore.Entry e = task("quietcopy");
        TaskActions.postRecord(ctx, e);
        Notification n = trayCopy("t1");
        assertNotNull(n);
        assertFalse(AlarmService.CHANNEL_ID.equals(n.getChannelId()));
        assertEquals(Notification.GROUP_ALERT_SUMMARY, n.getGroupAlertBehavior());
        TaskActions.postRecord(ctx, e, AlarmService.showsItselfAfter("back"));
        assertEquals(Notification.GROUP_ALERT_SUMMARY, trayCopy("t1").getGroupAlertBehavior());
    }

    @Test
    public void whileRemindersArePausedNothingShowsItself() {
        ReminderPause.silence(ctx, 1, false);
        try {
            TaskActions.postRecord(ctx, task("pausedcopy"), true);
            Notification n = trayCopy("t1");
            assertNotNull(n);
            assertEquals(Notification.GROUP_ALERT_SUMMARY, n.getGroupAlertBehavior());
        } finally {
            ReminderPause.unsilence(ctx);
        }
    }
}
