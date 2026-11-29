import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ONBOARDING_STEPS, waitForStep } from '@/components/onboarding/onboardingGate';
import { snoozeTask } from '@/components/utils/snoozeTask';
import { answerRemindersHelping, HELPING_PARAM } from '@/components/shared/RemindersHelpingPopup';
import { answerStillWant, STILL_WANT_PARAM, STILL_WANT_STEP } from '@/components/shared/StillWantPopup';

// The same tap can reach here twice (the warm-start event, then the launch
// notification read on a later mount): one answer per tap.
let lastHelpingTap = { key: '', at: 0 };
let lastStillTap = { key: '', at: 0 };
// The day-7 question's buttons and what each one answers (stillWant).
const STILL_ANSWERS = { still_keep: 'keep', still_shelve: 'back_burner', still_yes: 'still_high', still_no: 'not_high' };

// Persist the OneSignal subscription/player ID to the user record so the
// backend can deliver pushes by include_player_ids (per-device, reliable).
async function savePlayerId(playerId) {
  if (!playerId) return;
  try {
    await base44.functions.invoke('saveMyPlayerId', { playerId });
    console.log('[OneSignal] ✅ Saved player ID:', playerId);
  } catch (err) {
    console.error('[OneSignal] Failed to save player ID:', err);
  }
}

// Helper function to detect if running in Capacitor mobile app
function isRunningInCapacitor() {
    return window.Capacitor?.isNativePlatform?.() ?? false;
}

// The native bridge attaches a moment after the web layer boots. Checking only
// once meant that if the profile loaded first, the notification permission ask
// was skipped until some later profile refresh happened to re-run this — long
// after the Home popup. Wait for the bridge instead.
function waitFor(check, timeoutMs) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const tick = () => {
      const found = check();
      if (found || Date.now() - startedAt > timeoutMs) return resolve(found || null);
      setTimeout(tick, 250);
    };
    tick();
  });
}

// Server-side breadcrumb so we can see whether a notification tap actually
// reached the web layer (phone console logs aren't reachable).
function traceOpen(source, data) {
  base44.functions.invoke('captureTrace', {
    step: `notificationOpened:${source}`,
    detail: data || null,
  }).catch(() => {});
}

// Handle incoming notification data and route to the correct in-app screen.
// Every task-bearing notification navigates to the task's own screen so the tap
// lands somewhere unmistakable instead of just opening the app on Home.
function handleNotificationData(data, navigate) {
  if (!data) return;
  // A tracker's "time to log" reminder opens straight to its log.
  const trackerId = data.type === 'tracker_reminder' ? (data.idea_id || data.ideaId) : null;
  if (trackerId) {
    const target = `/ParkingLot?log=${encodeURIComponent(trackerId)}`;
    if (navigate) navigate(target); else window.location.href = target;
    return;
  }
  // A come-back push ("Brain getting crowded?", cronBackBurnerCheckIn) opens
  // Add Task: it's about putting something on an empty list.
  // The evening brain-dump push (cronDailyDigest, alternating nights with the
  // win check-in; Anna, Nov 6 2026) opens Add Task the same way.
  if (data.type === 'comeback' || data.type === 'evening_dump') {
    const target = data.screen || '/AddTask';
    if (navigate) navigate(target); else window.location.href = target;
    return;
  }
  // The evening "what's one win from today?" push opens the win box on Home
  // (WinAskFromLink in the Layout reads win=1).
  if (data.type === 'win_ask') {
    const target = '/Home?win=1';
    if (navigate) navigate(target); else window.location.href = target;
    return;
  }
  // The one "tell us about your life" push (cronDailyTips, sendAboutMeNudges;
  // Anna, Nov 4 2026) opens the about-you question on Home (CatchUpDialog
  // reads askAbout=1). Booked as a plain 'general' push so the send ledger
  // treats it as the soft one it is; `ask` says what it opens.
  if (data.ask === 'about') {
    const target = '/Home?askAbout=1';
    if (navigate) navigate(target); else window.location.href = target;
    return;
  }
  // "Are your reminders helping?" (cronSmartTaskNudge, Anna, Oct 31 2026).
  // Its Yes / No buttons answer it right here. A tap on the push itself, or a
  // phone that doesn't pass the button on, opens the same question as a popup
  // (RemindersHelpingPopup); so does an answer that couldn't be saved.
  if (data.type === 'reminders_helping') {
    const ask = `/Home?${HELPING_PARAM}=1`;
    const go = (target) => { if (navigate) navigate(target); else window.location.href = target; };
    const answer = data.actionId === 'helping_yes' ? 'yes' : data.actionId === 'helping_no' ? 'no' : '';
    if (!answer) { go(ask); return; }
    const key = `${answer}|${data.asked_at || ''}`;
    if (lastHelpingTap.key === key && Date.now() - lastHelpingTap.at < 60 * 1000) return;
    lastHelpingTap = { key, at: Date.now() };
    answerRemindersHelping(answer).then((ok) => { if (!ok) go(ask); });
    return;
  }
  // The day-7 question (cronSmartTaskNudge, DAYS OF REMINDERS, STILL NOT
  // DONE; Anna, Nov 29 2026): "Is this still high priority?" Yes / No, or "Still want to
  // do this?" Keep reminding me / Back Burner. Its buttons answer it right
  // here. A tap on the notification itself, or a phone that doesn't pass the
  // button on, opens the same question as a popup (StillWantPopup); so does
  // an answer that couldn't be saved. After a No the popup offers the Back
  // Burner. The task's id comes as `task` (a `taskId` would make the phone
  // treat the question as that task's reminder).
  if (data.type === 'still_want') {
    const id = String(data.task || '');
    if (!id) return;
    const go = (target) => { if (navigate) navigate(target); else window.location.href = target; };
    const ask = `/Home?${STILL_WANT_PARAM}=${encodeURIComponent(id)}`;
    const answer = STILL_ANSWERS[data.actionId] || '';
    if (!answer) { go(ask); return; }
    const key = `${answer}|${id}|${data.asked_at || ''}`;
    if (lastStillTap.key === key && Date.now() - lastStillTap.at < 60 * 1000) return;
    lastStillTap = { key, at: Date.now() };
    answerStillWant(id, answer).then((r) => {
      if (!r) { go(ask); return; }
      if (answer === 'not_high' && r.offer_back_burner) go(`${ask}&${STILL_WANT_STEP}=shelve`);
    });
    return;
  }
  const taskId = data.taskId || data.task_id;
  if (!taskId) return;

  // The buttons on an iPhone reminder (ReminderActions.swift, Nov 4 2026):
  // Done finishes the task on its page, the way Android's Done button does;
  // Write questions opens the appointment's questions. Snooze and Later are
  // answered on the phone and never reach here.
  if (data.actionId === 'done') {
    const target = `/TaskNotification?taskId=${encodeURIComponent(taskId)}&done=1`;
    if (navigate) navigate(target); else window.location.href = target;
    return;
  }
  if (data.actionId === 'questions') {
    const target = `/Notes?task=${encodeURIComponent(taskId)}&prep=1`;
    if (navigate) navigate(target); else window.location.href = target;
    return;
  }

  // Focus Mode's morning question ("pick up where you left off?") opens the
  // app on that choice (FocusModePrompt).
  if (data.type === 'focus_morning') {
    const target = `/Home?focusMorning=${encodeURIComponent(taskId)}`;
    if (navigate) navigate(target); else window.location.href = target;
    return;
  }

  // A snooze button on the push itself ("Snooze 15 min", "Snooze 1 hour").
  // Native passes which button was tapped; until it did, every button just
  // opened the app. Snoozing here = one extra reminder, nothing else touched.
  const snoozeMatch = /^snooze_(\d+)$/.exec(String(data.actionId || ''));
  if (snoozeMatch) {
    const minutes = parseInt(snoozeMatch[1], 10);
    base44.entities.Task.filter({ id: taskId })
      .then((rows) => (rows?.[0] ? snoozeTask(rows[0], minutes) : null))
      .then(() => {
        const label = minutes >= 60 ? `${minutes / 60} hour${minutes > 60 ? 's' : ''}` : `${minutes} min`;
        if (navigate) navigate('/Home', { state: { reload: true, message: `Snoozed! Reminder in ${label} ⏰` } });
      })
      .catch((err) => {
        console.error('[OneSignal] snooze from notification failed:', err);
        if (navigate) navigate(`/TaskNotification?taskId=${taskId}`);
      });
    return;
  }

  const screen = data.screen || '/TaskNotification';
  // Alarms on: the full-screen alarm already asked "done / snooze", so a tap
  // just opens the task on the Tasks page instead of the "Task Reminder"
  // check-in screen. Read live at tap time so it follows the alarm switch.
  if (screen === '/TaskNotification') {
    base44.auth.me()
      .then((u) => u?.alarm_mode === 'alarm')
      .catch(() => false)
      .then((alarmsOn) => {
        const target = `${alarmsOn ? '/Tasks' : screen}?taskId=${taskId}`;
        if (navigate) navigate(target); else window.location.href = target;
      });
    return;
  }
  if (navigate) {
    navigate(`${screen}?taskId=${taskId}`);
  } else {
    // No router available — hard-navigate to the same task screen.
    window.location.href = `${screen}?taskId=${taskId}`;
  }
}

export default function OneSignalInit({ user }) {
  const navigate = useNavigate();

  // Handle notification-open deep links on app launch (native: from cold start data)
  useEffect(() => {
    // Check if app was opened via a notification (Capacitor)
    if (isRunningInCapacitor()) {
      const NotifyBridge = window.Capacitor?.Plugins?.NotifyBridge;
      if (NotifyBridge) {
        NotifyBridge.addListener?.('notificationOpened', (event) => {
          const data = event?.notification?.data || event?.data;
          traceOpen('warm', data);
          handleNotificationData(data, navigate);
        });
        // Also check for launch notification
        NotifyBridge.getLaunchNotification?.().then((result) => {
          if (result?.notification?.data) {
            traceOpen('cold', result.notification.data);
            handleNotificationData(result.notification.data, navigate);
          }
        }).catch(() => {});
      }
    }
  }, [navigate]);

  useEffect(() => {
    const syncOneSignal = async () => {
      if (!user) {
        console.log('[OneSignal] No user provided to OneSignalInit');
        return;
      }

      const userEmail = user?.email;

      // Use real email if available, otherwise construct a fake one from user.id
      // (OneSignal requires email format for external ID)
      let externalId;
      if (userEmail && userEmail.includes('@')) {
        externalId = userEmail;
        console.log('[OneSignal] ✅ Using real email as external ID:', externalId);
      } else if (user?.id) {
        externalId = `${user.id}@adhdone.app`;
        console.log('[OneSignal] ⚠️ No email found, using generated ID:', externalId);
      } else {
        console.error('[OneSignal] No email or user ID available, skipping');
        return;
      }

      // A browser never grows a Capacitor bridge, so it only waits briefly.
      const native = isRunningInCapacitor() || !!(await waitFor(isRunningInCapacitor, 4000));
      if (native) {
        // Running in Capacitor native app - call NotifyBridge plugin directly
        console.log('[OneSignal] Running in Capacitor mobile app');
        const NotifyBridge = await waitFor(() => window.Capacitor?.Plugins?.NotifyBridge, 15000);

        if (!NotifyBridge) {
          console.warn('[OneSignal] NotifyBridge plugin not found');
          return;
        }

        if (externalId) {
          console.log('[OneSignal] ✅ Calling NotifyBridge.login() with:', externalId);
          // On a fresh install the permissions card (QuickCapturePrompt) asks
          // for notifications right after the Home tour, with a sentence on
          // why — so the ask happens there, not here. If that card never
          // shows (no bridge on this build), fall back to asking directly.
          // The question is asked inside the welcome chat now, so the link is
          // made the moment it's answered — before the chat closes — and the
          // first task's reminders are booked to a phone that can receive them.
          await Promise.race([waitForStep(ONBOARDING_STEPS.homeTour), waitForStep(ONBOARDING_STEPS.permissions)]);
          const cardAnswered = await Promise.race([
            waitForStep(ONBOARDING_STEPS.permissions).then(() => true),
            new Promise((resolve) => setTimeout(() => resolve(false), 90000)),
          ]);
          if (!cardAnswered) await NotifyBridge.requestPermission();
          const loginResult = await NotifyBridge.login({ externalId: externalId });
          // Native plugin returns the player ID synchronously — save it.
          if (loginResult?.playerId) {
            await savePlayerId(loginResult.playerId);
          } else {
            // Fallback: fetch it explicitly if login didn't return it.
            try {
              const idResult = await NotifyBridge.getPlayerId?.();
              if (idResult?.playerId) await savePlayerId(idResult.playerId);
            } catch (e) {
              console.warn('[OneSignal] Could not retrieve native player ID:', e);
            }
          }
          // This phone can now receive pushes for the account — anything that
          // was waiting for that (the welcome chat's demo reminder) books now.
          window.__adhdonePushLinked = true;
          window.dispatchEvent(new Event('adhdone:push-linked'));
        } else {
          console.log('[OneSignal] Calling NotifyBridge.logout()');
          await NotifyBridge.logout();
        }
      } else {
        // Running in web browser - use web SDK
        console.log('[OneSignal] Running in web browser');
        
        if (externalId) {
          // Initialize OneSignal web SDK
          window.OneSignal = window.OneSignal || [];
          window.OneSignal.push(function() {
            window.OneSignal.init({
              appId: "dc1933bc-e49e-4d8a-aa4a-2c9ca749ff37",
              allowLocalhostAsSecureOrigin: true
            });

            console.log('[OneSignal] ✅ Web SDK using login() with:', externalId);
            window.OneSignal.login(externalId);
            window.__adhdonePushLinked = true;
            window.dispatchEvent(new Event('adhdone:push-linked'));

            // Persist the push subscription ID to the backend so pushes
            // can be delivered by include_player_ids (per-device).
            const syncWebSubscriptionId = () => {
              const subId = window.OneSignal.User?.PushSubscription?.id;
              if (subId) savePlayerId(subId);
            };
            syncWebSubscriptionId();
            window.OneSignal.User?.PushSubscription?.addEventListener?.('change', syncWebSubscriptionId);

            // Handle notification clicks in web
            window.OneSignal.Notifications.addEventListener('click', (event) => {
              const data = event?.notification?.data;
              handleNotificationData(data, navigate);
            });
          });
        } else {
          // FIXED: Use SDK 5.x logout() method instead of deprecated removeExternalUserId()
          if (window.OneSignal) {
            window.OneSignal.push(function() {
              window.OneSignal.logout();
              console.log('[OneSignal] Web SDK logged out');
            });
          }
        }
      }
    };

    syncOneSignal();
  }, [user]);

  return null;
}