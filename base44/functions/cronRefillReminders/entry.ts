// Re-saved Dec 17 2026 (night, and again after the first try: one thing each, ID in capitals) so the bundled shared/nextCopy.ts, prepNote.ts and prepThings.ts are picked up: the prep ask names two or three things that fit the appointment, chosen by the parser beside prep_worthy and saved as Task.prep_things (shared/prepThings.ts; Anna: "Yes to fitted hints i guess"). A re-planned appointment is planned with its prep_things, and the next copy of a repeating one carries them.
// Dec 8 2026: owner check 2 ("Smart Reminders not re-planning") no longer counts an account whose Smart Reminders are paused by rule (smart_nudge_paused_at: a week with no sign of them, or reminders that were not helping). Nothing is planned while paused, so its "plan out of date" flag stays up and nothing is failing. On Dec 7 a calendar import on a paused account's phone marked its plan out of date and Anna was sent the alert.
// Dec 3 2026: FLIGHTS (shared/flight.ts). Anna: "maybe if someone has a flight on their calendar, they dont get the one hour before notification. Instead they get a 3 hour before notification", then, with it stated back: "Yes flights". FLIGHTS ALREADY IN THE APP: once per event, the events nobody has read yet (Task.is_flight not set) are read by the model, one person's at a time (shared/flightJudge.ts), and each flight's hour-before or "leave now" still ahead is swapped for "3 hours before" (planned, marked their_time; the event pass right after books it, and the old push is cancelled). A connection (another flight of theirs is not over 3 hours before it leaves) keeps, or gets back, the hour before, and never a drive-time "leave now". Every flight still ahead is looked at each run, so a leg added or moved later is put right. Nothing is written for an event that is not a flight; User.flights_judged_through on the owner's phone account says how far the reading has got. A far-off event planned here saves is_flight with its plan.
// Re-saved Nov 30 2026 so the bundled shared/nextCopy.ts is picked up: the next copy of a repeating task keeps the model's reading of whether it has to happen at its time (Task.right_then; RIGHT THEN, shared/rightThen.ts), so no round is read again. Nothing else changes here.
// Nov 27 2026 (night): owner check 3 ("reminders never booked") leaves out a task dated beyond OneSignal's ~30-day window, or whose plan holds only planned entries not bookable yet: nothing can be booked for those yet, by design (the promotion loop books each entry once it comes inside the window). A new user's Feb 14 2027 event with its three reminders planned was reported at 9:32 PM as never booked.
// Nov 27 2026 (midday): "pushes are back" (check 11) is said only once a notification sent after the last refused one has actually gone through (OneSignal: successful, none failed). A phone signing up again is not proof: Bri's did at 11:30 PM Nov 26, Anna was told her pushes were back, and the next one at 9:39 AM was refused the same way (Anna: "the notification made it seem like Bri's onesignal thing broke and then was fixed. But that was not the issue").
// Nov 27 2026: a birthday's "1 week before" / "1 day before" at the app's 9:00 AM steps aside to a free minute when another push to the same person shares its minute (A BIRTHDAY'S HEADS-UPS, with stackedHeadsUpsIn), the same way an event's heads-up does; a birthday time the person changed never moves. The "two pushes in the same minute" alert shows whole titles (it cut them at 24 characters).
// Nov 25 2026 (night): Smart Reminders' new daily ceiling for someone with no sign of them in 3 days (shared/awayCeiling.ts; Anna: "Fix") is known to the owner checks. Once they've had today's 6 (or, on one a day, today's one), Smart Reminders plans and sends nothing more for them that day by design, so check 2 ("not re-planning") and checks 8 and 8b (due today / promised tonight / pressing, got nothing) don't count that as Smart Reminders failing. Signs are read erring toward "around", so a real miss for someone who is around is still reported. Later that night: the same for someone not back since the day they joined (one a day); the bundled shared/claudeAi.ts holds Claude for everyone off (CLAUDE_JOBS_LIVE, CLAUDE_EVERYONE) and goes straight to OpenAI once the Claude credit runs out (CREDITS GONE).
// Nov 18 2026 (night): an event's heads-up (night before, morning of, prep ask) that another push has since been booked onto is moved to a free minute in the hourly run (stackedHeadsUps, freeMinuteFor): new one booked first, then the old one cancelled, never lost. It only stepped aside when it was the one booked second; booked first, it went out in the same minute as a weekly task's 8 PM reminder and Anna got "two pushes in the same minute". previewRepeats lists what it would move as `headsUps`. No AI call.
// Nov 18 2026: a repeating event whose reminders stayed behind when its date moved on is set right in the hourly run. The calendar sync moves a repeating event from a phone's calendar on to its next date and leaves its reminders on the day already gone; when that lands before the repeat pass, the pass finds a date still ahead and does nothing (a weekly appointment: happened Nov 17, put on Dec 8 by the phone's sync that evening, no reminders for Dec 8). Such an event's reminders are moved to the same times on the event's day (eventPlanMoves, eventPlanMove), planned, and booked by the promotion pass in the same run. previewRepeats lists them as `plans`. The same for a birthday: one already on next year's date with only last year's reminders (the same sync, the evening of the day, ahead of the yearly rollover) is planned again exactly as the rollover plans it (birthday pass, 1b).
// Re-saved Nov 16 2026 (late, again) so the bundled shared/reminderTitle.ts and alarmScreen.ts are picked up: an alarm about a task that IS sending someone a text carries the words for its open button ("Send the text" / "Write the text"), which the phone's new alarm screen (build 49) needs to show that button. Nothing else changes here.
// Nov 16 2026 (late): when a phone stops taking notifications (owner check 11), a second alert gives the facts of that person's last days: how long and how much they used the app, their last time in it screen by screen, the first push that bounced afterwards and what had reached them in the 24 hours before (both from OneSignal's own list). Anna: "We really need to figure out the reasons people leave. We cant keep making bad guesses." See departureFacts. No AI call.
// Nov 20 2026: owner check 1 (can the app reach OpenAI) tries a second time before telling Anna about anything that isn't the account itself, and "out of credits" has its own alert title. On Nov 19 one "500" from OpenAI at 9:45 AM sent "AI calls are failing", and that title's 6-hour rest then held back the real out-of-credits alert from about 1:10 PM until 4:00 PM.
// Nov 16 2026 (night): owner check 8 also tells Anna about a high-priority or urgent task with no date (or already late) that got nothing today or yesterday, with Smart Reminders' own latest reason for holding it ("⚠️ ADHDone: high priority, nothing in two days"). Anna, with the planner changes of that day: the goal is "for it to not leave things out that should have happened"; this is the free daily read of that. No AI call. See check 8b.
// Re-saved Nov 15 2026 (evening, later) so the bundled shared/nextCopy.ts is picked up: a repeating call-someone task's next copy keeps who it's to and their number (Task.calls_someone, call_person, call_phone). Only the wording of owner check 14 reads that plan here.
// Nov 15 2026 (evening): owner check 11's "phone stopped taking notifications" alert, for a phone with no check-in on record, now names that person's build and says whether a check-in was even due (a new install's first one comes about 12 hours after first open), instead of the stock "(only Android builds after 47 check in)" (Anna: "Did this person never update to 48?"). Alert wording only.
// Re-saved Nov 15 2026 (afternoon) so the bundled shared/nextCopy.ts is picked up: a repeating text-someone task's next copy keeps who it's to and their number (Task.texts_someone, text_person, text_phone). Only the wording of owner check 14 reads that plan here; nothing is made or changed by this job.
// Re-saved Nov 15 2026 so the bundled shared/nextCopy.ts is picked up: a repeating event's next copy keeps how long it runs (Task.event_guess_minutes) and whether it means going somewhere (goes_somewhere). Only the wording of owner check 14 reads that plan here; nothing is made or changed by this job.
// Nov 14 2026 (night): owner check 14 ("repeating task has no next copy") says what really happens next. It said "Nothing will ring for it until they next open the app" for everyone; an Android phone on build 48 or later makes the copy by itself at its next 12-hour check-in, so the alert now says when that is and whether the task is next due before or after it (shared/nextCopy.ts planNextCopy, now bundled here too: re-save this function when that file changes). Anna, on the second such alert: "Why does this keep happening".
// Nov 14 2026 (afternoon, later): a monthly repeat on a date moves to the same DAY next month, or that month's last day when it is shorter, and goes back to its own day after (Jan 31 -> Feb 28 -> Mar 31; Task.recurrence_month_day). Adding a month to the date spilled over (Jan 31 became Mar 3 and stayed on the 3rd). Anna: "if someone makes something monthly, they actually mean that same day each month".
// Nov 14 2026: a monthly repeat on a weekday of the month ("the second Tuesday", Task.recurrence_nth_weekday, shared/nthWeekday.ts) moves on to that weekday of the next month in the hourly repeat pass (repeatStep); until now every monthly repeat moved to the same DATE (Anna: "we need a way to allow users to make recurring for second tuesday of every month, third thursday, first monday").
// Re-saved Nov 12 2026 (night) so the bundled shared/reminderBrief.ts is picked up: r44, a chore is only brought up when there is time to finish it before their bedtime (laundry at 10:29 PM, an hour before quiet hours; Anna: "Too late to be suggesting this").
// Nov 13 2026: owner check 2 ("Smart Reminders not re-planning") no longer counts an account Smart Reminders skips by rule (the phone doesn't allow ADHDone's notifications, or no phone has ever opened the account); a new account that was asked about notifications and still has them off an hour after joining is told as that, the same day.
// Nov 13 2026: owner check 6 (two pushes in the same minute) no longer counts a minute where every push is a different event's own reminder tied to its start (two calendar events at 9:00 AM each got their hour-before at 8:00, as planned).
// Nov 12 2026 (evening): "pushes are broken (app still installed)" is only said when the phone has checked in SINCE its pushes died, or its own check saw the sign-up off. A check-in from before (Jordan: 1:52 PM, pushes dead by 6:09 PM) proves nothing about now: that is told as "stopped taking notifications", reads as an uninstall, and is marked suspected_uninstall. If the phone then checks in and signs up again, Anna is told once that the pushes are back.
// Nov 11 2026: owner check 8 treats the day after a mention as the planned day off for a task on the every-other-day plan.
// Nov 11 2026: the morning summary is gone, so owner check 8 (due today, never reminded) no longer counts a summary as the reminder.
// Re-saved Nov 11 2026 so the bundled shared/sendLedger.ts is picked up: reminder history is filed by what OneSignal says happened (sent, reached no phone, or cancelled and not kept).
// Nov 10 2026: owner check 6 (two pushes in the same minute) no longer counts a minute where every push is a different task at a time the person set. The far-out pass's plan building moved into buildPlanFor (unchanged), shared with the owner-only { planEvent } repair.
// Re-saved Nov 9 2026 (night) so the bundled shared/easeOff.ts is picked up: a one-time task is never put on the morning-summary-only plan.
// Re-saved Nov 7 2026 (night) so the bundled shared/reminderBrief.ts is picked up: r43, store runs wait for daytime or early evening (after about 7 PM, the next day).
// Re-saved Nov 6 2026 (night) so the bundled shared/aiCost.ts is picked up: AI token counts per feature (counting only, nothing else changes).
// Re-saved Nov 4 2026 (night) so the bundled shared/sendLedger.ts is picked up: an event's night-before / morning-of / prep ask is never cancelled to make room for a task's reminder booked after it (softer nudges still are).
// Re-saved Nov 4 2026 (event alarms, all of them) so the bundled shared/reminderTitle.ts is picked up: every reminder of a timed event rings for an alarm user (night before, morning of, hour before, leave now, its time).
// Re-saved Nov 1 2026 so the bundled shared/sendLedger.ts is picked up: ledgerPrune keeps each push that went out as an AppEvent 'reminder_sent' before clearing it from the ledger (30 days of reminder history).
// Re-saved Oct 21 2026 (noon) so the bundled shared/reminderTitle.ts is picked up: alarms at a time they set in the same minute ring in the order alarmOrder.ts judged (alarm_order), each one marked theirTime with the bell.
// Re-saved Oct 21 2026 so the bundled shared/reminderTitle.ts is picked up: an alarm at a time they set is marked theirTime and headed with the bell, so the phone never moves it.
// Re-saved Oct 16 2026 so the bundled shared/reminderTitle.ts is picked up: a daily reminder after its first day reads as a reminder, never "slipped past".
// Re-saved Oct 13 2026 (night) so the bundled shared/reminderTitle.ts is picked up: an appointment's alarm carries "Record notes" as its second button.
// Re-saved Oct 13 2026 (evening) so the bundled shared/reminderTitle.ts is picked up: an event's alarm is marked `event` for the phone (build 42 on shows "Got it" only).
// Re-saved Oct 13 2026 so the bundled shared/reminderTitle.ts and eventReminderPlan.ts are picked up (timed events: alarm at the time, heads-ups as pushes; the at-start entry survives the cap).
// Re-saved Oct 12 2026 (pets) so the bundled shared/reminderTitle.ts is picked up: a pet's birthday alarm has no "Write a text" button.
// Nov 12 2026: a calendar series saved weekly or daily that really repeats every 2 weeks / 6 weeks / 30 days is set right before the repeating-task pass; an all-day calendar entry is planned by what it is (a day off, holiday or payday: no reminder; work hours: the night before only); { planEvent } takes all-day events too. Re-saved the same day so the bundled shared/calendarEntry.ts is picked up (an occasion that belongs to a person keeps its reminders). Later the same day: a person's own birthday greeting uses the name they gave the app (ownGreetingName). The owner alert for notifications off says so when the person left before being asked. A young child's birthday (birthday_no_text) gets no text reminders, and an all-day calendar entry's kind is kept on it (day_entry_kind).
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { getReminderContent, pushPhoneAlarms, phoneCanRing } from '../../shared/reminderTitle.ts';
import { localMinutesOfDay, resolveQuietHours, anchorToDaytime, placeRepeatingSlot, userTimeZone, localDateKey, rhythmNamedMin, notBeforeNamedTime, isTimeTheySet, isInQuietHours, placeAppReminder, wakeStartMs, theirDayKeyFor } from '../../shared/quietHours.ts';
import { AWAY_CEILING_AFTER_MS, awayCeilingFor, smartSentOn } from '../../shared/awayCeiling.ts';
import { getFocusModeContent } from '../../shared/focusMode.ts';
import { ledgerCheck, ledgerRecord, ledgerCancel, ledgerPrune } from '../../shared/sendLedger.ts';
import { easeNow } from '../../shared/easeOff.ts';
import { asPerson, aiServe } from '../../shared/aiPerson.ts';
import { listAll, filterAll } from '../../shared/listAll.ts';
import { getHomeOrigin } from '../../shared/homeOrigin.ts';
import { businessHoursLine } from '../../shared/mapsDistance.ts';
import { buildEventReminderPlan, isBookableNow, isBookedId, BOOKABLE_WINDOW_MS } from '../../shared/eventReminderPlan.ts';
import { usedAppBetween } from '../../shared/usedApp.ts';
import { seriesPattern, oldSeriesPattern, dayEntryKind } from '../../shared/calendarEntry.ts';
import { nthOfTask, nextMonthNthWeekdayKey, monthDayWanted, nextMonthSameDayKey, monthDayToKeep } from '../../shared/nthWeekday.ts';
import { planNextCopy } from '../../shared/nextCopy.ts';
import { flightWords, flightReplan, connectionWords, connectionReplan, isConnection, flightSpan } from '../../shared/flight.ts';
import { judgeFlights } from '../../shared/flightJudge.ts';
import { withPrep } from '../../shared/prepNote.ts';
import { calendarLengths } from '../../shared/leaveOrigin.ts';

const CRON_SECRET = Deno.env.get('CRON_SECRET');
const BATCH_SIZE = 10;

// Grace window. A task whose creator is still booking its first reminders
// (reminder_scheduling_since set, or simply created moments ago) looks exactly
// like an orphan — no ids yet — and the cron used to book a second batch on top.
// Both markers are timestamps, so a creator that crashed mid-booking only holds
// the cron off for these few minutes, never forever.
const CREATION_GRACE_MS = 10 * 60 * 1000;
const isBeingScheduledElsewhere = (t: any, nowMs: number) => {
  const since = t.reminder_scheduling_since ? new Date(t.reminder_scheduling_since).getTime() : 0;
  const created = t.created_date ? new Date(t.created_date).getTime() : 0;
  return (since && nowMs - since < CREATION_GRACE_MS) || (created && nowMs - created < CREATION_GRACE_MS);
};

// When OneSignal refuses a booking (most often: the user's device is no longer
// subscribed), wait this long before trying that task again. Without it the job
// either claimed the task was "covered" for days (it wasn't) or would re-try
// every run forever and burn function calls.
const RETRY_AFTER_MS = 2 * 60 * 60 * 1000;
const isInRetryBackoff = (t: any, nowMs: number) =>
  !!t.reminder_retry_after && new Date(t.reminder_retry_after).getTime() > nowMs;

// Every task is read once when the run starts, and booking a batch takes a
// while (ten pushes, one after another). A task finished, deleted or moved to
// the Back Burner in the meantime used to get the whole batch anyway — and a
// deleted task's pushes were then tracked nowhere, so nothing could ever cancel
// them. So the task is read again right before booking and again before its
// ids are written. Returns the fresh copy, or null when it no longer wants
// reminders (gone, not active, or silenced).
async function stillWantsReminders(base44: any, taskId: string): Promise<any | null> {
  const fresh = await base44.asServiceRole.entities.Task.get(taskId).catch(() => null);
  if (!fresh || fresh.status !== 'active' || fresh.silenced) return null;
  return fresh;
}

// Takes back pushes this run just booked for a task that no longer wants them.
async function cancelJustBooked(base44: any, ids: string[]) {
  if (!ids.length) return;
  const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
  const restApiKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
  await Promise.allSettled(ids.map(id =>
    fetch(`https://onesignal.com/api/v1/notifications/${id}?app_id=${appId}`, {
      method: 'DELETE',
      headers: { Authorization: `Basic ${restApiKey}` }
    })
  ));
  await ledgerCancel(base44, ids);
}

// Far-out dated tasks get their reminder plan written here (one schedule-
// generator call each); cap that work per run.
const MAX_PLANS_BUILT_PER_RUN = 10;

const intervalMsMap = {
  '10min':           10 * 60 * 1000,
  '20min':           20 * 60 * 1000,
  '30min':           30 * 60 * 1000,
  '1hour':       60 * 60 * 1000,
  '2hours':   2 * 60 * 60 * 1000,
  '4hours':   4 * 60 * 60 * 1000,
  'daily':   24 * 60 * 60 * 1000,
  'every_other_day': 2 * 24 * 60 * 60 * 1000,
};

// Timing marks in the log only (Dec 8 2026): cron-job.org gives up on this run
// after 30 seconds, so each part's time is logged to see where the run goes.
// Changes nothing the run does.
let RUN_T0 = Date.now();
const lap = (what: string) => console.log(`⏱️ [REFILL] ${what} at ${((Date.now() - RUN_T0) / 1000).toFixed(1)}s`);

Deno.serve(aiServe(async (req) => {
  try {
    RUN_T0 = Date.now();
    console.log('🔄 [REFILL] Starting reminder refill check...');

    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    // The Base44 scheduler invokes this over plain HTTP and does not inject the
    // CRON_SECRET, so a secret gate here would 401 every scheduled run and get
    // the automation disabled. The POST check is sufficient.
    const base44 = createClientFromRequest(req);
    // One account only (setFocusMode exit, onTaskUpdate when the focused task
    // is finished): their recurring reminders come back right away instead of
    // at the next hourly run. Only the recurring pass and the Focus Mode
    // check-ins run in that mode.
    const body: any = await req.json().catch(() => ({}));
    const onlyEmail = body && typeof body.onlyEmail === 'string' ? body.onlyEmail.trim() : '';
    if (!onlyEmail) await ledgerPrune(base44);
    lap('ledger pruned');

    // Every profile, once: quiet hours are stored as local "HH:MM" on it, and
    // Focus Mode lives on it. Fetched before the tasks because the pass right
    // below can change tasks.
    const allUsers = await listAll(base44.asServiceRole.entities.User);

    // The two looks below show people's tasks and emails: the owner's
    // account only (Test Function in the editor).
    if (body?.previewRepeats === true || body?.previewHealth === true || body?.previewFlights === true || body?.runFlights === true || Array.isArray(body?.markTold) || Array.isArray(body?.checkPhones) || body?.planEvent) {
      const me = await base44.auth.me().catch(() => null);
      if (me?.role !== 'admin') return Response.json({ error: 'Not allowed' }, { status: 403 });
    }

    // Ask OneSignal right now whether these people's phones still take pushes,
    // and set suspected_uninstall (and push_unreachable_at) from the answer
    // (Test Function, owner only): { checkPhones: ["<email>", ...] }. For a
    // failed push the hourly check already looked at (Liz, Nov 3 2026).
    if (Array.isArray(body.checkPhones)) {
      const out: any[] = [];
      for (const raw of body.checkPhones.slice(0, 20)) {
        const email = String(raw || '').trim().toLowerCase();
        const u = allUsers.find((x: any) => String(x?.email || '').toLowerCase() === email);
        if (!u?.id) { out.push({ email, result: 'no such account' }); continue; }
        const takes = await phoneTakesPushes(u.email);
        if (takes === null) { out.push({ email, result: 'OneSignal could not say' }); continue; }
        const stamp = new Date().toISOString();
        const lastMs = Date.parse(u.last_active_at || '') || 0;
        const goneMs = Date.parse(u.push_unreachable_at || '') || 0;
        // The phone app has checked in from the background SINCE its pushes
        // died (PushHealthWorker), or its own look since their last open saw
        // the sign-up off: still installed, so broken pushes, not an
        // uninstall. A check-in from before proves nothing (Nov 12 2026).
        const seenMs = Date.parse(u.phone_seen_at || '') || 0;
        const diedMs = goneMs > lastMs ? goneMs : Date.now();
        const lookMs = Date.parse(u.phone_push_state?.at || '') || 0;
        const installed = seenMs > 0 && Date.now() - seenMs < 36 * 60 * 60 * 1000
          && (seenMs > diedMs || (u.phone_push_state?.server_enabled === false && lookMs > lastMs));
        const patch: any = takes
          ? { suspected_uninstall: false }
          : installed
            ? { suspected_uninstall: false, ...(goneMs > lastMs ? {} : { push_unreachable_at: stamp }) }
            : { suspected_uninstall: true, suspected_uninstall_at: goneMs > lastMs ? (u.push_unreachable_at || stamp) : stamp, ...(goneMs > lastMs ? {} : { push_unreachable_at: stamp }) };
        await base44.asServiceRole.entities.User.update(u.id, patch);
        out.push({ email, takes_pushes: takes, ...patch });
      }
      return Response.json({ success: true, checked: out });
    }

    // "I've seen this one": write owner_alert_marks on the owner record by hand
    // (Test Function, owner only). { markTold: [{ key: "alarms:<email>",
    // value: "<iso>" }, { key: "gone:<email>", value: "<their last_active_at>" }] }
    if (Array.isArray(body.markTold)) {
      const owner = allUsers.find((u: any) => u?.email === OWNER_ALERT_EMAIL);
      if (!owner?.id) return Response.json({ error: 'owner record not found' }, { status: 404 });
      const marks: Record<string, string> = { ...((owner.owner_alert_marks && typeof owner.owner_alert_marks === 'object') ? owner.owner_alert_marks : {}) };
      for (const m of body.markTold) if (m?.key && m?.value) marks[String(m.key)] = String(m.value);
      await base44.asServiceRole.entities.User.update(owner.id, { owner_alert_marks: marks });
      return Response.json({ success: true, owner_alert_marks: marks });
    }

    // Owner-only repair (Test Function): { planEvent: { id, fields } } makes
    // one task a timed event the way the app's "Event" choice does: writes the
    // given fields, takes back what was booked for it, and builds its reminder
    // plan exactly as the far-out pass below does (buildPlanFor). The entries
    // are PLANNED; the next hourly run books them. Nov 10 2026: a screenshot
    // capture of a lab visit came out as a task, and Anna, once it had her
    // 8:30 AM time: "This should have been an event".
    if (body?.planEvent && typeof body.planEvent === 'object') {
      const id = String(body.planEvent.id || '');
      const fields = body.planEvent.fields && typeof body.planEvent.fields === 'object' ? body.planEvent.fields : {};
      const before = id ? await base44.asServiceRole.entities.Task.get(id).catch(() => null) : null;
      if (!before || before.status !== 'active') return Response.json({ error: 'no active task with that id' }, { status: 404 });
      const task = { ...before, ...fields };
      // Nov 12 2026: an all-day event too (no event_time), so an all-day
      // calendar entry can be planned again by what it is (buildPlanFor).
      if (task.classification !== 'event' || task.day_only_task || !task.next_reminder) {
        return Response.json({ error: 'planEvent is for an event (classification event, next_reminder set, not an all-day task)' }, { status: 400 });
      }
      const owner = allUsers.find((u: any) => u?.email === task.notification_recipient_email);
      // Built first: if it fails, nothing has been changed.
      const plan = await buildPlanFor(base44, task, owner);
      const oldIds = [...new Set([
        ...(Array.isArray(before.onesignal_notification_ids) ? before.onesignal_notification_ids : []),
        ...(Array.isArray(before.reminder_schedule) ? before.reminder_schedule.map((r: any) => r?.notification_id) : []),
      ].filter((x: any) => x && !String(x).startsWith('planned_')))] as string[];
      await cancelJustBooked(base44, oldIds);
      const patch = { ...fields, onesignal_notification_ids: [], reminder_schedule: plan, reminder_plan_built_at: new Date().toISOString(), reminder_scheduling_since: null,
        // Whether it is a flight, as the planner just read it (buildPlanFor).
        ...(typeof task.is_flight === 'boolean' ? { is_flight: task.is_flight } : {}) };
      await base44.asServiceRole.entities.Task.update(id, patch);
      await pushPhoneAlarms({ ...task, ...patch }, owner, { before, changedAt: Date.now(), source: 'cronRefillReminders' });
      return Response.json({ success: true, cancelled: oldIds, plan: plan.map((e: any) => ({ send_at: e.send_at, label: e.label, title: e.notification_title, body: e.notification_body })) });
    }

    // A look at what the flight pass would do for ONE account, changing
    // nothing (see replanFlights; Test Function, owner only):
    // { previewFlights: true, email }. One model call, for that account's
    // events that have not been read yet. No names come back, only ids,
    // times and labels.
    if (body?.previewFlights === true) {
      const email = typeof body.email === 'string' ? body.email.trim() : '';
      if (!email) return Response.json({ error: 'previewFlights needs { email }: one account at a time' }, { status: 400 });
      const owner = allUsers.find((u: any) => u?.email === email);
      const mine = await filterAll(base44.asServiceRole.entities.Task, { status: 'active', notification_recipient_email: email });
      const nowMs = Date.now();
      const ahead = mine.filter((t: any) => couldBeFlight(t, nowMs));
      const unread = ahead.filter((t: any) => typeof t.is_flight !== 'boolean').slice(0, FLIGHT_READ_EACH);
      const got = await judgeFlights(unread.map(flightAsk), email, 'cronRefillReminders', 20000);
      const flights = ahead.filter((t: any) => t.is_flight === true || got[t.id] === true);
      const spans = (await flightSpans(base44, flights))[email] || [];
      const line = (e: any) => `${e?.label} @ ${e?.send_at}${e?.their_time === true ? ' (their_time)' : ''}${isBookedId(e?.notification_id) ? '' : ' (planned)'}`;
      return Response.json({
        success: true, copy: '2026-12-03: flights', timedEventsAhead: ahead.length, unread: unread.length, answered: Object.keys(got).length,
        through: allUsers.find((u: any) => u?.email === OWNER_ALERT_EMAIL)?.flights_judged_through || null,
        flights: flights.map((t: any) => {
          const re = flightPlanFor(t, owner, spans, nowMs, t.is_flight !== true);
          return {
            id: t.id, starts: t.event_time, firstReading: t.is_flight !== true, connection: re.connection, changed: re.changed, why: re.why,
            now: (Array.isArray(t.reminder_schedule) ? t.reminder_schedule : []).map(line),
            ...(re.changed ? { would: re.schedule.map(line), cancels: droppedPushes(t.reminder_schedule, re.schedule).length } : {}),
          };
        }),
        notFlights: unread.filter((t: any) => got[t.id] === false).length,
      });
    }
    // The flight pass for real, for ONE account, now (see replanFlights; Test
    // Function, owner only): { runFlights: true, email }. What it plans is
    // booked by the next regular run.
    if (body?.runFlights === true) {
      const email = typeof body.email === 'string' ? body.email.trim() : '';
      if (!email) return Response.json({ error: 'runFlights needs { email }: one account at a time' }, { status: 400 });
      const users: Record<string, any> = {};
      for (const u of allUsers) if (u && u.email) users[u.email] = u;
      const mine = await filterAll(base44.asServiceRole.entities.Task, { status: 'active', notification_recipient_email: email });
      return Response.json({ success: true, copy: '2026-12-03: flights', ...(await replanFlights(base44, mine, users, new Date(), email)) });
    }

    // What the owner health check would tell Anna right now, sending nothing
    // (see ownerHealthCheck).
    if (body?.previewHealth === true) {
      const active = await filterAll(base44.asServiceRole.entities.Task, { status: 'active' });
      // mistakeHours (1 to 168): how far back checks 15-17 look in this
      // preview only; the hourly run always looks back one hour.
      const mistakeHours = Math.min(168, Math.max(1, Number(body?.mistakeHours) || 1));
      const look: any = await ownerHealthCheck(base44, { allUsers, allTasks: active, now: new Date(), dryRun: true, mistakeHours });
      // `copy`: which save of this file answered (the top line's date), so a
      // look right after a change can tell whether the new copy is the one
      // running yet (a save can land in the files while its upload fails).
      return Response.json({ success: true, copy: '2026-12-08: check 2 skips paused accounts', ...look });
    }

    // A look at what the repeating-task rollover would do right now, changing
    // nothing (see REPEATING TASKS WHOSE DAY IS OVER below).
    if (body?.previewRepeats === true) {
      const users: Record<string, any> = {};
      for (const u of allUsers) if (u && u.email) users[u.email] = u;
      const active = await filterAll(base44.asServiceRole.entities.Task, { status: 'active' });
      const nowMs = Date.now();
      const { rolls, twins } = repeatRollPlan(active, users, nowMs);
      return Response.json({
        success: true,
        rolls: rolls.map(({ task, owner, tz, roll }: any) => {
          const { moved, cancel } = repeatMove(task, owner, tz, roll, nowMs);
          return {
            id: task.id, title: task.title, owner: task.created_by, tz, from: roll.fromKey, to: roll.toKey,
            next_reminder: moved.next_reminder ?? null, due_date: moved.due_date ?? null, event_time: moved.event_time ?? null,
            reminders: moved.reminder_schedule.map((e: any) => `${e.send_at} ${e.label || ''}`.trim()), cancel: cancel.length,
          };
        }),
        twins: twins.map(({ task, twin }: any) => ({ id: task.id, title: task.title, owner: task.created_by, twin: twin.id })),
        // Repeating events whose reminders sit on another day than the event
        // (A REPEATING EVENT WHOSE REMINDERS STAYED BEHIND below).
        plans: eventPlanMoves(active, users, nowMs).map(({ task, tz, fromKey, toKey, days }: any) => {
          const { moved, cancel } = eventPlanMove(task, tz, days, nowMs);
          return {
            id: task.id, title: task.title, owner: task.created_by, tz, from: fromKey, to: toKey, days,
            reminders: moved.reminder_schedule.map((e: any) => `${e.send_at} ${e.label || ''}`.trim()), cancel: cancel.length,
          };
        }),
        // Heads-ups that share their minute with another push, and the free
        // minute each would move to (A HEADS-UP SOMETHING ELSE HAS LANDED ON).
        headsUps: await (async () => {
          const list: any[] = [];
          for (const { row, task, index } of await stackedHeadsUps(base44, active, nowMs, (email: string) => userTimeZone(users[email]))) {
            const owner = users[row.user_email];
            list.push({ id: task.id, title: task.title, owner: row.user_email, label: task.reminder_schedule?.[index]?.label || '', from: row.send_at, to: owner ? await freeMinuteFor(base44, row, task, owner, nowMs) : null });
          }
          return list;
        })(),
      });
    }

    // Focus Mode's morning question went unanswered — Anna, Oct 14 2026:
    // "ignored morning ends focus mode". The question goes out at the end of
    // quiet hours (Task.focus_mode_quiet_ask_at); "continue" moves that stamp
    // to the next morning, so a stamp in the past means nobody answered. The
    // session ends through setFocusMode's own exit (the task put back as it
    // was, the other reminders back), and the morning offer stays on the
    // profile so the app still asks when they open it that day. Runs before
    // the task fetch so nothing below books on the session's stale state.
    let focusEnded = 0;
    for (const u of allUsers) {
      if (!u?.email || !u?.focus_mode_task_id) continue;
      if (onlyEmail && u.email !== onlyEmail) continue;
      try {
        const ft = await base44.asServiceRole.entities.Task.get(u.focus_mode_task_id).catch(() => null);
        if (!ft || ft.status !== 'active') continue; // finished: onTaskUpdate ends the session itself
        const askMs = ft.focus_mode_quiet_ask_at ? Date.parse(ft.focus_mode_quiet_ask_at) : 0;
        if (!askMs || askMs > Date.now()) continue;
        await base44.asServiceRole.functions.invoke('setFocusMode', {
          internalKey: CRON_SECRET,
          email: u.email,
          action: 'exit',
          keepOffer: true,
        });
        u.focus_mode_task_id = null; // the passes below read this copy
        focusEnded++;
        console.log(`🌅 [REFILL] Focus Mode ended for ${u.email}: this morning's "pick up where you left off?" went unanswered`);
      } catch (e) {
        console.error(`[REFILL] Could not end the unanswered focus session for ${u.email}:`, e);
      }
    }

    // EVERY active task, paged — not "the 500 most recently updated". Every pass
    // below only ever looks at active tasks.
    const allTasks = onlyEmail
      ? await filterAll(base44.asServiceRole.entities.Task, { status: 'active', notification_recipient_email: onlyEmail })
      : await filterAll(base44.asServiceRole.entities.Task, { status: 'active' });
    console.log(`📦 [REFILL] Active tasks fetched: ${allTasks.length}${onlyEmail ? ` (only ${onlyEmail})` : ''}`);

    // Tasks with no due date, no event time, and no start date are handled by
    // cronSmartTaskNudge (one intelligent nudge per hour) instead of interval
    // flooding (10+ notifications/day). Skip them here.
    const isSmartNudgeTask = (t: any) =>
      !t.due_date && !t.event_time && !t.start_date &&
      t.classification !== 'birthday' && t.classification !== 'event' &&
      !t.birthday_person && !t.day_only_task;

    // Since 2026-09-24 a dateless task with an explicit rhythm ("every hour",
    // "keep reminding me until I finish") is owned HERE, not by the smart-nudge
    // cron: that cron skips every recurring interval, so between the two
    // exclusions nobody was booking those tasks past their first batch. Tasks
    // from before that date keep the old rule, so a long-forgotten hourly task
    // doesn't suddenly start ringing again.
    const RHYTHM_OWNED_SINCE = Date.parse('2026-09-24T00:00:00Z');
    const rhythmOwnedHere = (t: any) => new Date(t.created_date || 0).getTime() >= RHYTHM_OWNED_SINCE;

    const recurringTasks = allTasks.filter(t =>
      t.status === 'active' &&
      !t.silenced &&  // Back Burner: silenced tasks get no notifications
      !t.parent_task_id &&  // steps are a checklist; the parent does the reminding
      t.reminder_interval &&
      t.reminder_interval !== 'once' &&
      intervalMsMap[t.reminder_interval] &&
      t.notification_recipient_email &&  // require explicit email — never fall back to created_by
      (!isSmartNudgeTask(t) || rhythmOwnedHere(t))  // smart nudge cron handles the old dateless ones
    );

    console.log(`📊 [REFILL] Found ${recurringTasks.length} recurring tasks`);

    // Each task owner's quiet hours apply in their local timezone (see allUsers above).
    const userMap: Record<string, any> = {};
    for (const u of allUsers) if (u && u.email) userMap[u.email] = u;

    const now = new Date();
    let refilled = 0;
    let skipped = 0;
    let staleStopped = 0;
    // Owners OneSignal refused during THIS run. If one booking for a user is
    // refused (device not subscribed), every other booking for them would be too
    // — skip the rest of their tasks until the next run instead of asking again.
    const refusedEmails = new Set<string>();

    // Short intervals that become spam if a task is never completed
    const shortIntervals = new Set(['10min', '20min', '30min', '1hour', '2hours', '4hours']);
    const staleThresholdMs = 21 * 24 * 60 * 60 * 1000; // 21 days

    for (const task of recurringTasks) {
      const interval = intervalMsMap[task.reminder_interval];

      if (isBeingScheduledElsewhere(task, now.getTime())) {
        console.log(`⏳ [REFILL] Skipping "${task.title}" — created/scheduling within the last few minutes`);
        skipped++;
        continue;
      }

      if (isInRetryBackoff(task, now.getTime()) || refusedEmails.has(task.notification_recipient_email)) {
        skipped++;
        continue;
      }

      // Skip and silence tasks that are old and on short intervals — they've become pure spam.
      // Base staleness on last ACTIVITY (updated_date), not creation date, and only silence
      // tasks that actually have a scheduling history. Orphaned tasks that never got scheduled
      // (e.g. created during an outage) must be scheduled, not silenced — otherwise they're
      // trapped forever. Basing age on updated_date also means a freshly repaired task won't be
      // re-silenced on the next hourly run.
      const taskAge = now.getTime() - new Date(task.updated_date || task.created_date).getTime();
      const hasSchedulingHistory = (Array.isArray(task.onesignal_notification_ids) && task.onesignal_notification_ids.length > 0) || !!task.last_scheduled_until;
      if (shortIntervals.has(task.reminder_interval) && taskAge > staleThresholdMs && hasSchedulingHistory) {
        console.log(`🧹 [REFILL] Silencing stale short-interval task "${task.title}" (${Math.round(taskAge / 86400000)}d untouched)`);
        await base44.asServiceRole.entities.Task.update(task.id, {
          next_reminder: null,
          onesignal_notification_ids: [],
          last_scheduled_until: null
        });
        // Its alarm comes off the phone too, instead of ringing for a reminder that stopped.
        await pushPhoneAlarms({ ...task, next_reminder: null }, userMap[task.created_by] || userMap[task.notification_recipient_email],
          { before: task, changedAt: Date.now(), source: 'cronRefillReminders' });
        staleStopped++;
        continue;
      }

      // Determine end of currently-scheduled window
      let scheduledUntil;
      const hasIds = Array.isArray(task.onesignal_notification_ids) && task.onesignal_notification_ids.length > 0;
      if (task.last_scheduled_until) {
        scheduledUntil = new Date(task.last_scheduled_until);
      } else if (hasIds && task.next_reminder) {
        // Legacy fallback: has REAL notification IDs but no last_scheduled_until — estimate window
        scheduledUntil = new Date(new Date(task.next_reminder).getTime() + 9 * interval);
      } else {
        // No real notifications scheduled (orphaned / never scheduled) — force a fresh schedule
        scheduledUntil = new Date(now.getTime() - 1);
      }

      // Refill when within 2 intervals of the end of the window — and never
      // later than the next run of this hourly job can cover. For a short
      // rhythm ("every 10 minutes") two intervals is 20 minutes: a window that
      // ended 25 minutes after one run was only noticed by the next, 35 minutes
      // past its end, and the restart added up to 49 more minutes of stagger —
      // "every 10 minutes" had holes of 30–90 minutes every couple of hours.
      const refillThreshold = new Date(now.getTime() + Math.max(2 * interval, 75 * 60 * 1000));
      if (scheduledUntil > refillThreshold) {
        skipped++;
        continue;
      }

      console.log(`🔋 [REFILL] Task "${task.title}" (${task.id}) needs refill — scheduled until: ${scheduledUntil.toISOString()}`);

      try {
        // Two cases:
        //  - APPENDING: the booked run still has pushes ahead (a refill fires
        //    when two intervals are left). Those pushes are still wanted, so
        //    they stay live and the new batch goes on after them. This used to
        //    cancel them and start after them anyway, so every refill dropped
        //    the last two reminders of the run: "keep reminding me until I do
        //    it" went quiet at 5 PM with 6 and 7 PM thrown away, and a daily
        //    reminder skipped two days out of every ten.
        //  - STARTING OVER: nothing booked is still ahead, so anything on the
        //    task is already sent (or an orphan) and is cleared as before.
        const oldIds = Array.isArray(task.onesignal_notification_ids) ? task.onesignal_notification_ids : [];
        const appending = scheduledUntil > now;
        // The still-live pushes from the run being extended stay on the task, so
        // finishing it cancels them too. The newest batch is all that can
        // still be ahead, so older (already sent) ids are let go.
        const keptIds: string[] = appending ? oldIds.slice(-BATCH_SIZE) : [];
        if (oldIds.length > 0 && !appending) {
          const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
          const restApiKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
          await Promise.allSettled(oldIds.map(id =>
            fetch(`https://onesignal.com/api/v1/notifications/${id}?app_id=${appId}`, {
              method: 'DELETE',
              headers: { Authorization: `Basic ${restApiKey}` }
            })
          ));
          await ledgerCancel(base44, oldIds);
          console.log(`🗑 [REFILL] Cancelled ${oldIds.length} old notifications for "${task.title}"`);
        }

        // Add a deterministic stagger offset per task (based on task ID hash) so
      // multiple tasks with the same interval don't all fire at the exact same minute.
      const idHash = task.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const staggerMs = (idHash % 50) * 60 * 1000; // 0–49 minute stagger

      // Extending a run keeps its rhythm: the next one is one interval after
      // the last booked one. The stagger is only for a run starting from
      // scratch; adding it again on every refill pushed an hourly reminder
      // later and later (7:00, then 8:17, …).
      let batchStart = appending
          ? new Date(scheduledUntil.getTime() + interval)
          : new Date(now.getTime() + interval + staggerMs);
      // A schedule starting from scratch whose task already knows when it wants
      // to begin (tomorrow's "pills at 10", made when today's was checked off)
      // starts THERE, not an interval from now — or it would nag overnight
      // about something that isn't due until morning.
      if (scheduledUntil <= now && task.next_reminder) {
        const wanted = new Date(task.next_reminder);
        if (!isNaN(wanted.getTime()) && wanted.getTime() > batchStart.getTime()) {
          batchStart = wanted;
        }
      }
      // A daily (or every-other-day) rhythm starting over keeps its time of
      // day: the next slot on its own clock (next_reminder plus whole
      // intervals), not "a day from now" plus the stagger. Oct 16 2026: a 9 AM
      // daily reminder rebuilt from scratch at 4:02 PM was booked for 4:46 PM
      // every day.
      if (!appending && interval >= 24 * 60 * 60 * 1000 && task.next_reminder) {
        const anchor = new Date(task.next_reminder).getTime();
        if (Number.isFinite(anchor)) {
          let t = anchor;
          if (t <= now.getTime()) t += Math.ceil((now.getTime() - t + 1) / interval) * interval;
          batchStart = new Date(t);
        }
      }
      // They tapped Later on this task's alarm: the app cancelled the pings
      // inside the break and moved next_reminder to its end. Whatever else is
      // computed above, nothing is booked before the break ends.
      const breakUntil = task.later_until ? new Date(task.later_until) : null;
      if (breakUntil && !isNaN(breakUntil.getTime()) && breakUntil.getTime() > batchStart.getTime()) {
        batchStart = breakUntil;
      }

      const email = task.notification_recipient_email;

      // Owner's quiet hours (local "HH:MM"), read in the owner's timezone (the
      // shared fallback when none is saved — without one this used to skip
      // quiet hours and the daytime anchor entirely).
      // Quiet hours default to ON — a profile that never touched the setting is
      // silenced overnight, not left wide open (that's how daily reminders ended
      // up firing at 3 AM local for new users).
      const owner = userMap[email];
      const { enabled: quietEnabled, startMin, endMin } = resolveQuietHours(owner);
      const timeZone = userTimeZone(owner);
      // "Keep reminding me until I mark it complete" + a yes to running through
      // the night (Task.quiet_hours_exempt): no quiet window for this one.
      const useQuiet = quietEnabled && task.quiet_hours_exempt !== true;
      // ...and on a phone set to full-screen reminders, each of its pings rings
      // as an alarm on arrival (the phone's own alarm only covers the first).
      const ringsEachTime = task.quiet_hours_exempt === true && phoneCanRing(owner) &&
        (task.alert_style === 'alarm' || (task.alert_style !== 'notification' && owner?.alarm_mode === 'alarm'));

      // RULES.md hard rule 3. A schedule that is starting from scratch (a task the
      // server created, or one whose bookings had lapsed) takes its time of day
      // from "now" — so a daily task first booked at 2:57 AM stayed at 2:57 AM
      // forever. Pin that first slot to a daytime hour. Only for reminders that
      // repeat at the same time of day, and never for a task that already has a
      // running schedule — that one keeps the time it has.
      // A time they set themselves stays where they put it, quiet hours or not
      // (RULES.md §9 Q4: "every day at 6 AM" rings at 6).
      if (interval >= 24 * 60 * 60 * 1000 && scheduledUntil <= now && !isTimeTheySet(task, batchStart.getTime(), timeZone)) {
        batchStart = anchorToDaytime(batchStart, startMin, endMin, timeZone);
      }

      // Focus Mode: while the owner has an active focus task, only that task
      // gets recurring reminders — everything else stays silent until they exit.
      const focusTaskId = owner && owner.focus_mode_task_id ? owner.focus_mode_task_id : null;
      if (focusTaskId && task.id !== focusTaskId) {
        console.log(`🎯 [REFILL] Skipping "${task.title}" — owner is in Focus Mode`);
        skipped++;
        continue;
      }

      // Finished, deleted or back-burnered since the run started? Book nothing.
      // (A changed rhythm is left to onTaskUpdate, which re-books it itself.)
      const current = await stillWantsReminders(base44, task.id);
      if (!current || current.reminder_interval !== task.reminder_interval) {
        console.log(`⏭ [REFILL] Skipping "${task.title}" — finished, deleted, silenced or changed since this run started`);
        skipped++;
        continue;
      }

      // A repeating task's rhythm never pings before the time they named
      // (see rhythmNamedMin): those slots are left out.
      const namedMin = rhythmNamedMin(task, interval);

      const notificationIds = [];
      let lastScheduledAt: Date | null = null; // de-dupe quiet-hour slots that collapse to the same time
      let rejected = false; // OneSignal refused a booking — not the same as "the digest covers it"

      for (let i = 0; i < BATCH_SIZE; i++) {
        let sendAt = new Date(batchStart.getTime() + interval * i);
        // The slot at the time they set themselves goes out at that time, quiet
        // hours or not (RULES.md §9 Q4); every other slot follows quiet hours.
        if (useQuiet && !isTimeTheySet(task, sendAt.getTime(), timeZone)) {
          // A night-time ping of a short rhythm is dropped (the morning digest
          // replaces it); a daily one moves to a daytime slot instead of being
          // dropped. See placeRepeatingSlot — dropping every slot that landed
          // on the minute quiet hours end silenced daily rhythms for good.
          const placed = placeRepeatingSlot(sendAt, interval, startMin, endMin, timeZone);
          if (!placed) continue;
          sendAt = placed;
          // Two slots can still land on the same minute — skip the duplicate
          // rather than send two notifications at once.
          if (lastScheduledAt && Math.abs(sendAt.getTime() - lastScheduledAt.getTime()) < 60000) {
            continue;
          }
        }
        // The named-time floor keeps a 9 PM chore from pinging all morning — but
        // one the user asked to run through the night keeps going past midnight.
        if (namedMin !== null && task.quiet_hours_exempt !== true && notBeforeNamedTime(sendAt, namedMin, timeZone).getTime() !== sendAt.getTime()) continue;
        if (sendAt.getTime() <= now.getTime()) continue;
        const sendAtISO = sendAt.toISOString();
        // Focus Mode: the focused task gets check-in style reminders.
        const isFocusTask = !!(focusTaskId && task.id === focusTaskId);
        const { title, body } = isFocusTask
          ? getFocusModeContent(task.title)
          : getReminderContent(task.title, task.due_date, sendAtISO, timeZone, task.reminder_interval);
        try {
          const res = await base44.asServiceRole.functions.invoke('schedulePush', {
            internalKey: CRON_SECRET, // proves this call comes from the app's own backend
            toUserExternalId: email,
            title,
            body,
            sendAtISO,
            data: {
              screen: '/TaskNotification',
              taskId: task.id,
              urgency: task.urgency || 'medium',
              type: 'task_reminder',
              ...(ringsEachTime ? { alarm: true } : {})
            },
            buttons: [
              { id: "snooze_15", text: "Snooze 15 min" },
              { id: "snooze_60", text: "Snooze 1 hour" },
              { id: "complete", text: "✅ Done" }
            ]
          });
          const result = res?.data || res;
          if (result?.notificationId) {
            notificationIds.push(result.notificationId);
            lastScheduledAt = sendAt;
          } else if (result && result.success === false) {
            // Refused outright. The other nine would be refused too — stop here.
            console.warn(`[REFILL] OneSignal refused a reminder for "${task.title}": ${result.error || 'unknown error'}`);
            rejected = true;
            break;
          }
        } catch (e) {
          console.error(`[REFILL] Failed to schedule reminder #${i + 1} for task ${task.id}:`, e);
          rejected = true;
          break;
        }
      }

      // Read the task again before writing anything: finished, deleted or
      // back-burnered while the batch was being booked means the batch is
      // taken back here, since no one else knows these ids exist.
      const fresh = await stillWantsReminders(base44, task.id);
      if (!fresh) {
        await cancelJustBooked(base44, notificationIds);
        console.log(`↩️ [REFILL] "${task.title}" was finished, deleted or silenced mid-refill — cancelled the ${notificationIds.length} push(es) just booked`);
        skipped++;
        continue;
      }

      if (notificationIds.length > 0) {
        // Use the last actually-scheduled time (may differ from batchStart math once
        // quiet-hours shifting/skipping is applied) so the next refill window is correct.
        const newLastScheduledUntil = lastScheduledAt
          ? lastScheduledAt.toISOString()
          : new Date(batchStart.getTime() + interval * (notificationIds.length - 1)).toISOString();

        // Reconcile before overwriting: if anything else booked ids on this
        // task while we were working (the creator's fire-and-forget landing
        // late), cancel those pushes rather than silently drop the ids and
        // leave them live and untracked.
        const freshIds: string[] = Array.isArray(fresh?.onesignal_notification_ids) ? fresh.onesignal_notification_ids : [];
        const foreign = freshIds.filter(id => !oldIds.includes(id) && !notificationIds.includes(id));
        if (foreign.length > 0) {
          const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
          const restApiKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
          await Promise.allSettled(foreign.map(id =>
            fetch(`https://onesignal.com/api/v1/notifications/${id}?app_id=${appId}`, {
              method: 'DELETE',
              headers: { Authorization: `Basic ${restApiKey}` }
            })
          ));
          await ledgerCancel(base44, foreign);
          console.log(`🧹 [REFILL] Cancelled ${foreign.length} push(es) another writer booked on "${task.title}" mid-refill`);
        }

        await base44.asServiceRole.entities.Task.update(task.id, {
          onesignal_notification_ids: [...keptIds.filter(id => !notificationIds.includes(id)), ...notificationIds],
          last_scheduled_until: newLastScheduledUntil,
          reminder_retry_after: null,
            ...(!task.next_reminder || new Date(task.next_reminder) <= now
              ? { next_reminder: batchStart.toISOString() }
              : {})
          });
        // A new next reminder: the phone's alarm moves to it now, not at the next app open.
        if (!task.next_reminder || new Date(task.next_reminder) <= now) {
          await pushPhoneAlarms({ ...task, next_reminder: batchStart.toISOString() }, userMap[task.created_by] || owner,
            { before: task, changedAt: Date.now(), source: 'cronRefillReminders' });
        }

          // newLastScheduledUntil is ALREADY an ISO string — calling .toISOString()
          // on it threw a TypeError here, which the catch below swallowed as
          // "Failed to refill", so `refilled` never incremented and every real
          // refill was reported as a failure. Do not re-add the conversion.
          console.log(`✅ [REFILL] Scheduled ${notificationIds.length} reminders for "${task.title}", last at: ${newLastScheduledUntil}`);
          refilled++;
        } else if (rejected) {
          // Nothing was booked because OneSignal refused it. Nothing is "covered".
          // Leave last_scheduled_until alone and try again after the backoff.
          refusedEmails.add(task.notification_recipient_email);
          await base44.asServiceRole.entities.Task.update(task.id, {
            // The pushes already booked ahead stay live, so they stay tracked.
            onesignal_notification_ids: keptIds,
            reminder_retry_after: new Date(now.getTime() + RETRY_AFTER_MS).toISOString(),
          });
          console.warn(`📵 [REFILL] Could not book "${task.title}" — will retry after ${new Date(now.getTime() + RETRY_AFTER_MS).toISOString()}`);
        } else {
          // Every slot of this batch fell inside their quiet hours, so nothing
          // was booked (a short rhythm's night pings are dropped). Move
          // last_scheduled_until on anyway, to prevent infinite retry loops;
          // the next batch picks the rhythm up after quiet hours. (This used
          // to say the morning summary would cover them; it is gone since
          // Nov 11 2026.)
          const batchEnd = new Date(batchStart.getTime() + interval * (BATCH_SIZE - 1));
          await base44.asServiceRole.entities.Task.update(task.id, {
            // The pushes already booked ahead stay live, so they stay tracked.
            onesignal_notification_ids: keptIds,
            last_scheduled_until: batchEnd.toISOString(),
          });
          console.log(`📭 [REFILL] All notifications for "${task.title}" fell inside quiet hours — nothing booked for this batch`);
        }
      } catch (error) {
        console.error(`❌ [REFILL] Failed to refill task ${task.id}:`, error);
      }
    }

    // ── Focus Mode check-ins, until the task is done ─────────────────────────
    // setFocusMode books the first six hourly "how's it going?" check-ins. A
    // recurring focus task then carries on through the pass above (its rhythm
    // is 1hour for the session). A one-time or smart-reminder focus task has
    // no rhythm, so after six hours it went quiet while still in focus. Anna,
    // Oct 13 2026: "remind the user of whatever task they are focusing on once
    // an hour until done". When the last booked check-in is under two hours
    // out, the next six go on — hourly, never inside the owner's quiet hours.
    let focusCheckins = 0;
    for (const owner of allUsers) {
      const focusId = owner?.focus_mode_task_id;
      if (!focusId || !owner?.email) continue;
      if (onlyEmail && owner.email !== onlyEmail) continue;
      const task = allTasks.find((t: any) => t.id === focusId);
      if (!task || task.status !== 'active') continue;
      if (task.reminder_interval && task.reminder_interval !== 'once' && intervalMsMap[task.reminder_interval]) continue; // the pass above keeps this one going
      const H = 60 * 60 * 1000;
      const untilMs = task.focus_mode_checkins_until ? new Date(task.focus_mode_checkins_until).getTime() : 0;
      if (untilMs > now.getTime() + 2 * H) continue;
      try {
        const { enabled: fqEnabled, startMin: fqStart, endMin: fqEnd } = resolveQuietHours(owner);
        const tz = userTimeZone(owner);
        // A task that runs through quiet hours anyway keeps its night slots;
        // otherwise a slot inside quiet hours is dropped — quiet hours just
        // start, and the morning question (setFocusMode) picks the session
        // back up at their end.
        const throughQuiet = task.quiet_hours_exempt === true;
        const slots: Date[] = [];
        let t = Math.max(untilMs, now.getTime()) + H;
        for (let i = 0; i < 6; i++, t += H) {
          const sendAt = new Date(t);
          if (fqEnabled && !throughQuiet && isInQuietHours(sendAt, fqStart, fqEnd, tz)) continue;
          if (sendAt.getTime() <= now.getTime()) continue;
          slots.push(sendAt);
        }
        if (!slots.length) continue;
        const { title, body } = getFocusModeContent(task.title);
        const ids: string[] = [];
        let lastAt: Date | null = null;
        for (const sendAt of slots) {
          const res = await base44.asServiceRole.functions.invoke('schedulePush', {
            internalKey: CRON_SECRET,
            toUserExternalId: owner.email,
            title,
            body,
            sendAtISO: sendAt.toISOString(),
            data: { screen: '/TaskNotification', taskId: task.id, urgency: task.urgency || 'medium', type: 'task_reminder', focus: true },
            buttons: [
              { id: 'snooze_15', text: 'Snooze 15 min' },
              { id: 'snooze_60', text: 'Snooze 1 hour' },
              { id: 'complete', text: '✅ Done' }
            ]
          });
          const r = res?.data || res;
          if (r?.notificationId) { ids.push(String(r.notificationId)); lastAt = sendAt; }
          else if (r && r.success === false) break;
        }
        if (!ids.length) continue;
        // Still in focus on this task? (The run takes a while.)
        const fresh = await base44.asServiceRole.entities.Task.get(task.id).catch(() => null);
        const ownerNow = await base44.asServiceRole.entities.User.get(owner.id).catch(() => null);
        if (!fresh || fresh.status !== 'active' || !ownerNow || ownerNow.focus_mode_task_id !== task.id) {
          await cancelJustBooked(base44, ids);
          continue;
        }
        await base44.asServiceRole.entities.Task.update(task.id, {
          focus_mode_notification_ids: [...(Array.isArray(fresh.focus_mode_notification_ids) ? fresh.focus_mode_notification_ids : []), ...ids],
          focus_mode_checkins_until: (lastAt || slots[slots.length - 1]).toISOString(),
        });
        focusCheckins += ids.length;
        console.log(`🎯 [REFILL] Booked ${ids.length} more Focus Mode check-ins for "${task.title}" (${owner.email}), last at ${(lastAt || slots[slots.length - 1]).toISOString()}`);
      } catch (e) {
        console.error(`[REFILL] Focus Mode check-ins failed for ${owner.email}:`, e);
      }
    }

    if (onlyEmail) {
      const scoped = { success: true, onlyEmail, refilled, skipped, focusCheckins, focusEnded, at: now.toISOString() };
      console.log('✅ [REFILL] Complete (one account):', scoped);
      return Response.json(scoped);
    }

    // ── Birthday reminders (yearly recurring) ───────────────────────────────────
  // Birthdays recur yearly. This pass:
  //   1. Rolls over any birthday whose day-of has passed → next year, cancelling
  //      old notifications and rebuilding the planned reminder schedule.
  //   2. Rebuilds the planned schedule for any birthday missing one (legacy/orphaned).
  //   3. Promotes planned (scheduled:false) entries to live OneSignal notifications
  //      as they come within the scheduling window (~30 days).
  // Doing the rollover server-side means birthdays advance every year reliably —
  // not just when the user happens to open the Birthdays dialog.
  const BIRTHDAY_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
  const DAY_MS = 24 * 60 * 60 * 1000;

  function birthdayReminderContent(person: string, kind: string, birthdayIso: string, animal?: string | null) {
    const dateStr = new Date(birthdayIso).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    // A pet's birthday (birthday_animal): the same three reminders, never a
    // word about a text (Anna, Oct 12 2026). Same words as birthdayScheduler.jsx.
    if (animal) {
      switch (kind) {
        case 'week_before':
          return { title: `🎂 ${person}'s birthday is in 1 week`, body: `${person}'s birthday is coming up on ${dateStr}.`, offsetDays: -7 };
        case 'day_before':
          return { title: `🎂 ${person}'s birthday is tomorrow`, body: `Heads up: ${person}'s birthday is tomorrow (${dateStr}).`, offsetDays: -1 };
        case 'day_of':
          return { title: `🎂 It's ${person}'s birthday today!`, body: `Don't forget to celebrate ${person}'s birthday today!`, offsetDays: 0 };
        default:
          return null;
      }
    }
    switch (kind) {
      case 'week_before':
        return { title: `🎂 ${person}'s birthday is in 1 week`, body: `Don't lose it — ${person}'s birthday is coming up on ${dateStr}. Time to sort a gift or message.`, offsetDays: -7 };
      case 'day_before':
        return { title: `🎂 ${person}'s birthday is tomorrow`, body: `Heads up — ${person}'s birthday is tomorrow (${dateStr}).`, offsetDays: -1 };
      case 'day_of':
        return { title: `🎂 It's ${person}'s birthday today!`, body: `Today is ${person}'s birthday 🎉 Don't forget to reach out.`, offsetDays: 0 };
      default:
        return null;
    }
  }

  function computeNextBirthday(month: number, day: number): Date {
    const c = new Date(now.getFullYear(), month - 1, day, 9, 0, 0, 0);
    if (c <= now) c.setFullYear(c.getFullYear() + 1);
    return c;
  }

  // On the day, the "Write a text for X" / "Text X!" reminder (below) comes
  // every 3 hours until they send it, so the plain "It's X's birthday today!"
  // is left out. Oct 29 2026, Tricia: "Write a text for Twins" at 8:00, "It's
  // Twins's birthday today!" at 9:00, "Write a text" again at 9:15 (Anna: "The
  // regular thing just saying its their birthday should go away because they
  // are already getting reminded by the text thing"). Kept for a pet (no
  // text), for your own birthday, and when the text was already sent.
  // Same rule in the client's birthdayScheduler.
  function textCoversTheDay(task: any): boolean {
    return !!task.birthday_person && !task.is_own_birthday && !task.birthday_animal && !task.birthday_no_text && task.birthday_text_sent !== true;
  }
  // `kind` isn't kept on saved entries; the label is.
  const isDayOfEntry = (e: any) => e?.kind === 'day_of' || (String(e?.label || '').toLowerCase() === 'day of' && e?.kind !== 'own_day_of');

  // The name a person's own birthday greeting uses: the one they gave the app
  // (the welcome chat's "Your name", Settings) before the sign-in's. A Google
  // or email sign-up often has only the address's handle as its name, and the
  // greeting was planned as "Happy Birthday, [the address's handle]!" for someone
  // who had told the app her name (Anna, Nov 12 2026: "fix all of the issues
  // on [one user's] account and make sure it doesn't keep happening"; five of
  // the seven planned greetings used a handle). A sign-in name that is just
  // the handle is no name: the greeting goes without one.
  function ownGreetingName(u: any): string {
    const given = String(u?.preferred_name || u?.display_name || '').trim();
    if (given) return given;
    const full = String(u?.full_name || '').trim();
    const handle = String(u?.email || '').split('@')[0].trim().toLowerCase();
    return full && full.toLowerCase() !== handle ? full : '';
  }

  // Build the 3 planned reminder entries for a birthday (mirrors the client scheduler).
  function buildBirthdaySchedule(task: any, birthdayIso: string, ownerName?: string): any[] {
    const person = task.birthday_person || 'Someone';
    const birthdayDate = new Date(birthdayIso);

    // The user's OWN birthday isn't a "reach out to them" reminder — it's a
    // celebration. One message, on the day, greeting them by name.
    if (task.is_own_birthday || !task.birthday_person) {
      const firstName = (ownerName || '').trim().split(/\s+/)[0];
      if (birthdayDate.getTime() <= now.getTime()) return [];
      return [{
        notification_id: `planned_${task.id}_own_day_of_${birthdayDate.getTime()}`,
        send_at: birthdayDate.toISOString(),
        label: 'Day of',
        kind: 'own_day_of',
        notification_title: firstName ? `🎂 Happy Birthday, ${firstName}!` : '🎂 Happy Birthday!',
        notification_body: firstName
          ? `It's your day, ${firstName} 🎉 Take it easy on yourself today — you've earned it.`
          : `It's your day 🎉 Take it easy on yourself today — you've earned it.`,
        scheduled: false,
      }];
    }
    const toggles = {
      week_before: task.birthday_remind_week_before !== false,
      day_before: task.birthday_remind_day_before !== false,
      day_of: task.birthday_remind_day_of !== false,
    };
    const kinds = [
      { key: 'week_before', kind: 'week_before', label: '1 week before' },
      { key: 'day_before', kind: 'day_before', label: '1 day before' },
      { key: 'day_of', kind: 'day_of', label: 'Day of' },
    ];
    const entries: any[] = [];
    for (const { key, kind, label } of kinds) {
      if (!toggles[key]) continue;
      if (key === 'day_of' && textCoversTheDay(task)) continue;
      // Their own young child's birthday (birthday_no_text; Anna, Nov 12
      // 2026: "Yes, like pets") is worded like a pet's: nothing about a text.
      const content = birthdayReminderContent(person, kind, birthdayIso, task.birthday_animal || (task.birthday_no_text ? 'child' : null));
      if (!content) continue;
      const sendAt = new Date(birthdayDate.getTime() + content.offsetDays * DAY_MS);
      if (sendAt.getTime() <= now.getTime()) continue;
      entries.push({
        notification_id: `planned_${task.id}_${kind}_${sendAt.getTime()}`,
        send_at: sendAt.toISOString(),
        label,
        kind,
        notification_title: content.title,
        notification_body: content.body,
        scheduled: false,
      });
    }
    return entries;
  }

  async function cancelOneSignalIds(ids: string[]) {
    const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
    const restApiKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
    await Promise.allSettled(ids.map(id =>
      fetch(`https://onesignal.com/api/v1/notifications/${id}?app_id=${appId}`, {
        method: 'DELETE',
        headers: { Authorization: `Basic ${restApiKey}` },
      })
    ));
    await ledgerCancel(base44, ids);
  }

  let birthdayScheduled = 0;
  let birthdayRolledOver = 0;
  let birthdayTextReminders = 0;

  const birthdayTasks = allTasks.filter(t =>
    t.status === 'active' &&
    (t.birthday_person || t.is_own_birthday || t.classification === 'birthday') &&
    t.next_reminder &&
    t.notification_recipient_email
  );

  // People OneSignal answered "not subscribed" for in this pass (Dec 10 2026):
  // their other birthdays wait out the same 2 hours, and so do their event
  // tasks in the event pass below (it starts from this set).
  const birthdayUnsubscribedEmails = new Set<string>();

  for (const task of birthdayTasks) {
    const ownerName = ownGreetingName(userMap[task.notification_recipient_email]);
    const isOwn = !!task.is_own_birthday || !task.birthday_person;
    let nextReminderIso = task.next_reminder;
    let schedule = Array.isArray(task.reminder_schedule) ? [...task.reminder_schedule] : [];
    let ids = Array.isArray(task.onesignal_notification_ids) ? [...task.onesignal_notification_ids] : [];
    let dirty = false;
    let resetBirthdayText = false;

    // 1. Yearly rollover — birthday day-of has passed
    const birthdayDate = new Date(nextReminderIso);
    const dayAfter = new Date(birthdayDate.getTime() + DAY_MS);
    if (dayAfter <= now) {
      const month = birthdayDate.getMonth() + 1;
      const day = birthdayDate.getDate();
      // Keep the birthday's existing time-of-day on rollover instead of
      // re-anchoring to the server's 9 AM (which is 9 AM UTC = pre-dawn local).
      const nextDate = new Date(birthdayDate);
      nextDate.setFullYear(birthdayDate.getFullYear() + 1);
      if (ids.length) await cancelOneSignalIds(ids);
      nextReminderIso = nextDate.toISOString();
      schedule = buildBirthdaySchedule(task, nextReminderIso, ownerName);
      ids = [];
      dirty = true;
      resetBirthdayText = true;
      birthdayRolledOver++;
      console.log(`🎂 [REFILL] Rolled over "${task.title}" → ${nextDate.toLocaleDateString()}`);
    } else if (birthdayDate.getTime() > now.getTime() && schedule.length > 0 && schedule.every((e: any) => {
      const at = new Date(e?.send_at).getTime();
      return Number.isFinite(at) && at < birthdayDate.getTime() - 60 * DAY_MS;
    })) {
      // 1b. Already on next year's date with last year's reminders. The
      // calendar sync moves a birthday from a phone's calendar on by itself
      // (syncGoogleCalendar, patchExistingTaskDates), usually the evening of
      // the day, before the rollover above gets to it, and leaves the
      // reminders alone. Then nothing here applied: the date is ahead, and the
      // plan isn't empty. Found Nov 18 2026 (a birthday of Nov 5, moved to
      // 2027 that night, still carrying only its "1 day before" of Nov 4),
      // along with the same thing on a repeating event (A REPEATING EVENT
      // WHOSE REMINDERS STAYED BEHIND, below). Every reminder it has is from
      // more than two months before the day, so none is this birthday's (the
      // earliest of those is a week before): set up again as the rollover does.
      if (ids.length) await cancelOneSignalIds(ids);
      schedule = buildBirthdaySchedule(task, nextReminderIso, ownerName);
      ids = [];
      dirty = true;
      resetBirthdayText = true;
      birthdayRolledOver++;
      console.log(`🎂 [REFILL] "${task.title}" was already on its next date with last year's reminders: planned again for ${birthdayDate.toLocaleDateString()}`);
    } else if (schedule.length === 0 && ids.length === 0) {
      // 2. Legacy/orphaned birthday with no plan at all — rebuild it. Only
      // saved when there is something to save: a birthday whose only entry
      // left was the day-of (taken off below) would otherwise be rewritten,
      // empty, every run.
      const rebuilt = buildBirthdaySchedule(task, nextReminderIso, ownerName);
      if (rebuilt.length) {
        schedule = rebuilt;
        dirty = true;
      }
    } else if (isOwn && !schedule.every((e: any) => String(e.notification_title || '').includes('Happy Birthday'))) {
      // Own birthday that was previously planned as a generic event ("night
      // before" / "1 hour before" with no name) — replace with the greeting.
      // The reconcile step below cancels the old bookings.
      // Detected by the message itself, NOT by `kind`: kind wasn't persisted on
      // the entity, so it came back undefined on every run and this branch
      // rebuilt + re-booked + cancelled the same reminder once per cron run,
      // filling OneSignal with hundreds of cancelled notifications.
      schedule = buildBirthdaySchedule(task, nextReminderIso, ownerName);
      dirty = true;
    } else if (isOwn && schedule.length === 1 && String(schedule[0]?.notification_id || '').startsWith('planned_')) {
      // A greeting not booked yet that was written with another name (the
      // sign-in's handle, or a name they have changed since): written again
      // with theirs (ownGreetingName). Compared by the words themselves, so
      // once they match nothing is rewritten.
      const fresh = buildBirthdaySchedule(task, nextReminderIso, ownerName);
      if (fresh.length === 1 && fresh[0].notification_title !== schedule[0].notification_title) {
        schedule = fresh;
        dirty = true;
        console.log(`🎂 [REFILL] Own-birthday greeting for ${task.notification_recipient_email} now uses the name they gave`);
      }
    }

    // The plain day-of reminder goes when the day's text reminders cover it
    // (textCoversTheDay); one already booked is cancelled by the reconcile below.
    if (textCoversTheDay(task)) {
      const kept = schedule.filter((e: any) => !isDayOfEntry(e));
      if (kept.length !== schedule.length) {
        schedule = kept;
        dirty = true;
      }
    }

    // 3. Promote planned entries within the scheduling window
    // Held like the other passes (Anna, Dec 11 2026): when OneSignal has said
    // this person's phone isn't signed up for pushes, in this run or in the
    // last 2 hours, their birthday reminders wait out those 2 hours instead of
    // being tried again on every run. They were tried every 15 minutes, 2 to 5
    // seconds each, and helped push the run past cron-job.org's 30 seconds.
    // Only booking waits: the rollover and plan building above still run.
    const birthdayHeld = isInRetryBackoff(task, now.getTime()) || refusedEmails.has(task.notification_recipient_email);
    let holdBirthday = !isInRetryBackoff(task, now.getTime()) && birthdayUnsubscribedEmails.has(task.notification_recipient_email);
    const newIds: string[] = [];
    for (const entry of schedule) {
      if (birthdayHeld || holdBirthday) break;
      // Already booked with a real OneSignal notification. Do NOT trust
      // entry.scheduled — that flag isn't in the Task schema, so it's stripped
      // on save and always comes back undefined, which previously caused this
      // pass to re-book the same 3 reminders on every single cron run
      // (thousands of duplicate pushes). The notification_id IS persisted:
      // planned entries carry a `planned_…` placeholder, booked ones carry the
      // real OneSignal id, so that's the reliable signal.
      if (entry.notification_id && !String(entry.notification_id).startsWith('planned_')) continue;
      let sendAtMs = new Date(entry.send_at).getTime();
      if (sendAtMs <= now.getTime()) continue;
      if (sendAtMs - now.getTime() > BIRTHDAY_WINDOW_MS) continue;
      // Planned at 9 AM, which is the middle of the night for someone who
      // sleeps days: inside the owner's quiet hours it waits until they end
      // (Oct 12 2026; schedulePush applies no quiet hours of its own).
      {
        const bOwner = userMap[task.notification_recipient_email];
        const placed = placeAppReminder(sendAtMs, null, resolveQuietHours(bOwner), userTimeZone(bOwner));
        if (placed != null && placed !== sendAtMs) {
          sendAtMs = placed;
          entry.send_at = new Date(placed).toISOString();
          dirty = true;
        }
      }

      // If the user still hasn't drafted a birthday text, repurpose the
      // day-before and day-of reminders into a "write your text" nudge instead
      // of the generic "birthday is tomorrow/today" message. The hourly
      // send-text push and in-app popup are already gated on a drafted
      // message, so this is the only nudge they get when nothing is written.
      let pushTitle = entry.notification_title;
      let pushBody = entry.notification_body;
      if (!isOwn && !task.birthday_animal && !task.birthday_no_text && !task.birthday_text_message && (entry.kind === 'week_before' || entry.kind === 'day_before' || entry.kind === 'day_of')) {
        const person = task.birthday_person || 'Someone';
        const dateStr = new Date(nextReminderIso).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
        pushTitle = `🎂 Write a text for ${person}`;
        pushBody = entry.kind === 'week_before'
          ? `${person}'s birthday is in a week (${dateStr}) and you haven't written a text yet. Tap to draft one now.`
          : entry.kind === 'day_before'
          ? `It's ${person}'s birthday tomorrow (${dateStr}) — you haven't written a text yet. Tap to draft one now.`
          : `It's ${person}'s birthday today (${dateStr}) — you haven't written a text yet. Tap to draft one now.`;
        entry.notification_title = pushTitle;
        entry.notification_body = pushBody;
      }

      try {
        const res = await base44.asServiceRole.functions.invoke('schedulePush', {
          internalKey: CRON_SECRET,
          toUserExternalId: task.notification_recipient_email,
          title: pushTitle,
          body: pushBody,
          sendAtISO: entry.send_at,
          data: { screen: '/TaskNotification', taskId: task.id, type: 'birthday_reminder' },
        });
        const result = res?.data || res;
        if (result?.notificationId) {
          entry.notification_id = result.notificationId;
          // The minute it really went at (a heads-up moved off another push's minute).
          if (typeof result.sendAt === 'string' && result.sendAt) entry.send_at = result.sendAt;
          entry.scheduled = true;
          delete entry.book_error;
          newIds.push(result.notificationId);
          dirty = true;
          birthdayScheduled++;
        } else {
          // Not booked. Say why on the entry itself (visible in the Task
          // table), so a reminder that keeps failing isn't a silent mystery.
          const why = String(result?.reason || result?.error || JSON.stringify(result || {})).slice(0, 300);
          if (entry.book_error !== why) { entry.book_error = why; dirty = true; }
          console.warn(`[REFILL] Birthday reminder not booked for ${task.id}: ${why}`);
          if (/not subscribed/i.test(why)) {
            holdBirthday = true;
            birthdayUnsubscribedEmails.add(task.notification_recipient_email);
            refusedEmails.add(task.notification_recipient_email);
          }
        }
      } catch (e) {
        console.error(`[REFILL] Birthday schedule failed for ${task.id}:`, e);
        const why = String(e?.message || e).slice(0, 300);
        if (entry.book_error !== why) { entry.book_error = why; dirty = true; }
      }
    }
    // Reconcile, never append. The id list used to grow by up to 3 every time a
    // promotion ran, so ids the schedule no longer references stayed "tracked"
    // forever — 150+ live OneSignal notifications for ONE birthday, all firing
    // on the same day, with nothing left pointing at them to cancel them.
    // The schedule is the single source of truth: anything booked that the
    // schedule doesn't reference is an orphan and gets cancelled here.
    {
      const liveIds = schedule
        .map((e: any) => e.notification_id)
        .filter((id: any) => id && !String(id).startsWith('planned_'));
      const orphans = ids.filter((id: string) => !liveIds.includes(id));
      if (orphans.length) {
        await cancelOneSignalIds(orphans);
        console.log(`🧹 [REFILL] Cancelled ${orphans.length} orphaned birthday notification(s) for "${task.title}"`);
        dirty = true;
      }
      if (orphans.length || newIds.length) ids = liveIds;
    }
    if (holdBirthday) {
      const until = new Date(now.getTime() + RETRY_AFTER_MS).toISOString();
      await base44.asServiceRole.entities.Task.update(task.id, { reminder_retry_after: until }).catch(() => {});
      console.log(`📵 [REFILL] Birthday reminders for ${task.id} held until ${until}: OneSignal says their phone isn't signed up for pushes`);
    }

    if (dirty) {
      await base44.asServiceRole.entities.Task.update(task.id, {
        next_reminder: nextReminderIso,
        reminder_schedule: schedule,
        onesignal_notification_ids: ids,
        ...(resetBirthdayText ? { birthday_text_sent: false, birthday_text_last_reminded_at: null } : {}),
      });
    }

    // Birthday text reminder — every 3 hours on the day until the user sends
    // the text (Anna, Oct 29 2026: "The write a text thing should be once
    // every 3 hours"; it was hourly). Only fires during waking hours, respects
    // quiet hours, and dedupes via birthday_text_last_reminded_at.
    // "Is it the birthday today?" is asked on the owner's calendar. It used to
    // compare dates on the server's UTC clock, where a US evening is already
    // the next day — so the "text them today" pushes started the evening
    // BEFORE the birthday and stopped at dinner time on the day itself.
    const bdayDate = new Date(nextReminderIso);
    const owner = userMap[task.notification_recipient_email];
    const timeZone = userTimeZone(owner);
    const isDayOf = localDateKey(bdayDate, timeZone) === localDateKey(now, timeZone);
    // Never for a pet's birthday: there is no text (Oct 12 2026).
    if (isDayOf && !isOwn && !task.birthday_animal && !task.birthday_no_text && task.birthday_text_sent !== true) {
      const localMin = localMinutesOfDay(now, timeZone);
      const { enabled: quietEnabled, startMin: qStart, endMin: qEnd } = resolveQuietHours(owner);
      const inQuiet = quietEnabled && (qStart < qEnd
        ? (localMin >= qStart && localMin < qEnd)
        : (localMin >= qStart || localMin < qEnd));
      // Their own night (the quiet-hours times, even with the switch off), not
      // a fixed 9 PM to 8 AM, which is daytime for someone who works nights.
      const inDefaultSleep = isInQuietHours(now, qStart, qEnd, timeZone);
      const lastRemindedMs = task.birthday_text_last_reminded_at
        ? new Date(task.birthday_text_last_reminded_at).getTime() : 0;
      // 3 hours less a few minutes, so a run that starts a little early still counts.
      const dedupMs = 3 * 60 * 60 * 1000 - 5 * 60 * 1000;
      const bdayGate = (!inQuiet && !inDefaultSleep && (now.getTime() - lastRemindedMs) > dedupMs)
        ? await ledgerCheck(base44, { email: task.notification_recipient_email, taskId: task.id, kind: 'birthday_text_reminder' })
        : { allowed: false };
      if (bdayGate.allowed) {
        try {
          const bAppId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
          const bRestKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
          const pushPayload: any = {
            app_id: bAppId,
            headings: { en: task.birthday_text_message ? `🎂 Text ${task.birthday_person}!` : `🎂 Write a text for ${task.birthday_person}` },
            contents: { en: task.birthday_text_message
              ? `It's ${task.birthday_person}'s birthday today — don't forget to send your birthday text!`
              : `It's ${task.birthday_person}'s birthday today and you haven't written a text yet. Tap to draft one now.` },
            data: { screen: '/TaskNotification', taskId: task.id, type: 'birthday_text_reminder' },
          };
          // Sent live (no booked time for an alarm to mirror), so on accounts
          // that chose full-screen reminders the push asks the phone to ring
          // it on arrival, with these same words.
          if (owner?.alarm_mode === 'alarm' && phoneCanRing(owner)) {
            pushPayload.data.alarm = true;
            // OneSignal re-delivers recent pushes each time the app starts
            // fresh ("restore"), and the phone rang this again on every app
            // open for the push's 3-day default lifetime. Ten minutes: it is
            // never restored after that, and the next hourly one follows.
            pushPayload.ttl = 10 * 60;
            // The alarm's big button says what this is for (1.3.9+).
            pushPayload.data.openLabel = task.birthday_text_message ? 'Send a text' : 'Write a text';
          }
          // HARD RULE: external id (email) only. Never player ids.
          pushPayload.include_external_user_ids = [task.notification_recipient_email];
          const pushRes = await fetch('https://onesignal.com/api/v1/notifications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Basic ${bRestKey}` },
            body: JSON.stringify(pushPayload),
          });
          const pushResult = await pushRes.json();
          if (pushRes.ok && !pushResult.errors) {
            await ledgerRecord(base44, { email: task.notification_recipient_email, taskId: task.id, kind: 'birthday_text_reminder', source: 'cronRefillReminders', notificationId: pushResult.id, title: pushPayload.headings.en });
            await base44.asServiceRole.entities.Task.update(task.id, {
              birthday_text_last_reminded_at: now.toISOString(),
            });
            birthdayTextReminders++;
            console.log(`🎂 [REFILL] Sent birthday text reminder for "${task.title}"`);
          }
        } catch (e) {
          console.error(`[REFILL] Birthday text push failed for ${task.id}:`, e);
        }
      }
    }
  }

  // ── REPEATING TASKS WHOSE DAY IS OVER: on to the next day ───────────────
  // Anna, Oct 17 2026: "once a recurring task passes the point of being due,
  // just erase it and reschedule it for the next day". A repeating task only
  // moved on when its copy was checked off (the app makes the next copy
  // then), so a day it wasn't checked off left that copy sitting there with
  // nothing booked after it: "Clean the litter box" (every day at 9 PM) was
  // last checked off Wednesday Oct 14, rang Thursday at 9, then had no 9 PM
  // reminder Friday or Saturday, and Smart Reminders filled in at 9:09.
  // Repeating events never moved on at all (an event isn't checked off).
  //
  // So once a copy's day is over on their clock (4 AM, see
  // REPEAT_DAY_ENDS_MS), a task that repeats again the very next day (every
  // day, weekdays Monday to Thursday, Saturday into Sunday) or a repeating
  // event has that day wiped from it and is put on its next day. A task with
  // a gap before its next day (weekly, monthly, Friday to Monday) stays until
  // checked off (see repeatRollFor, Anna's later words). Wiped
  // means what a fresh copy starts with: that day's snoozes, Laters,
  // rang-out counts and booked pushes go; the words, notes, pictures and
  // settings stay. Its reminders move to the same times on the new day (the
  // promotion pass below books them, in this same run) and the phone gets
  // the new alarm. The record itself moves on, like the birthday rollover
  // above: a copy made by the server wouldn't belong to them.
  // A calendar series saved with the wrong repeat (shared/calendarEntry.ts):
  // until Nov 12 2026 the import dropped the number in "every 2 weeks" or
  // "every 30 days", so the pass below moved the entry on by one week or one
  // day. Each one still carrying what the import gave it is set right here,
  // before anything is moved (a repeat the person changed themselves no
  // longer matches and is left alone). The calendar's own rule is on the
  // import's record of the entry (CalendarSyncedEvent.recurrence_rule).
  try {
    const series = await filterAll(base44.asServiceRole.entities.CalendarSyncedEvent, { recurrence_rule: { $regex: 'INTERVAL=' } });
    const ruleOf = new Map<string, string>();
    for (const s of series) if (s?.adhd_task_id && s?.recurrence_rule) ruleOf.set(String(s.adhd_task_id), String(s.recurrence_rule));
    for (const t of allTasks) {
      const rule = t && t.status === 'active' ? ruleOf.get(String(t.id)) : null;
      if (!rule) continue;
      const want = seriesPattern(rule);
      const was = oldSeriesPattern(rule);
      if (want === was || t.recurrence_pattern !== was) continue;
      await base44.asServiceRole.entities.Task.update(t.id, { recurrence_pattern: want });
      t.recurrence_pattern = want;
      console.log(`🔁 [REFILL] "${t.title}" (${t.created_by}) repeats ${want === 'none' ? 'on the calendar\'s own dates' : want.replace(/_/g, ' ')}, not ${was} (${rule})`);
    }
  } catch (e) {
    console.error('[REFILL] Calendar series repeat check failed:', e);
  }

  let repeatsRolled = 0;
  {
    const { rolls, twins } = repeatRollPlan(allTasks, userMap, now.getTime());
    for (const t of twins) {
      console.log(`🔁 [REFILL] "${t.task.title}" (${t.task.created_by}) left as is: another copy (${t.twin.id}) is already on that day or later`);
    }
    for (const { task, owner, tz, roll } of rolls) {
      try {
        // Read again right before the change: checked off or changed since
        // the run started, it's left for the next run to look at again.
        const fresh = await base44.asServiceRole.entities.Task.get(task.id).catch(() => null);
        if (!fresh || fresh.status !== 'active' || fresh.silenced || trackerMs(fresh.updated_date) !== trackerMs(task.updated_date)) {
          console.log(`🔁 [REFILL] "${task.title}" (${task.created_by}) changed during this run; looked at again next run`);
          continue;
        }
        const { moved, cancel } = repeatMove(fresh, owner, tz, roll, Date.now());
        await base44.asServiceRole.entities.Task.update(task.id, moved);
        if (cancel.length) await cancelJustBooked(base44, cancel);
        Object.assign(task, moved); // so the promotion pass below books its reminders this run
        await pushPhoneAlarms({ ...fresh, ...moved }, owner, { before: fresh, changedAt: Date.now(), source: 'cronRefillReminders' });
        repeatsRolled++;
        console.log(`🔁 [REFILL] "${task.title}" (${task.created_by}): ${roll.fromKey} wasn't checked off, moved on to ${roll.toKey} (${moved.reminder_schedule.length} reminder(s) to book)`);
      } catch (e) {
        console.error(`[REFILL] Could not move "${task.title}" (${task.id}) on to its next day:`, e);
      }
    }
  }

  // ── A REPEATING EVENT WHOSE REMINDERS STAYED BEHIND: on to the event's day ──
  // Anna, Nov 18 2026: "Make sure no one is missing things they should be
  // notifications for." The calendar sync moves a repeating event from a
  // phone's calendar on to its next date by itself (syncGoogleCalendar,
  // patchExistingTaskDates: the phone sends the series' next start) and leaves
  // its reminders where they were. When that lands before the pass above has
  // moved the event on (the same evening, say), the pass then finds a date
  // that is still ahead and does nothing: a weekly appointment that happened
  // Nov 17 was put on Dec 8 by the phone's sync that evening, its four
  // reminders stayed on Nov 17, and Dec 8 had none. The same when the calendar
  // skips a week the pass above had already planned (a holiday week): the
  // reminders would ring on the skipped day and not on the real one.
  //
  // So a repeating event with its date ahead whose reminders are written for
  // another day (eventPlanDayKey) has them moved to the same times on the
  // event's day, the way the pass above moves them: planned, for the promotion
  // pass below to book in this same run, and the other day's pushes still on
  // the books cancelled. Only the reminders change. A plan with none stays
  // empty, and one whose day can't be read is left alone.
  let eventPlansMoved = 0;
  for (const { task, owner, tz, fromKey, toKey, days } of eventPlanMoves(allTasks, userMap, now.getTime())) {
    try {
      // Read again right before the change, like the pass above.
      const fresh = await base44.asServiceRole.entities.Task.get(task.id).catch(() => null);
      if (!fresh || fresh.status !== 'active' || fresh.silenced || trackerMs(fresh.updated_date) !== trackerMs(task.updated_date)) {
        console.log(`🩹 [REFILL] "${task.title}" (${task.created_by}) changed during this run; its reminders are looked at again next run`);
        continue;
      }
      const { moved, cancel } = eventPlanMove(fresh, tz, days, Date.now());
      // None of them is still ahead on the event's day: left as it is.
      if (moved.reminder_schedule.length === 0) continue;
      await base44.asServiceRole.entities.Task.update(task.id, moved);
      if (cancel.length) await cancelJustBooked(base44, cancel);
      Object.assign(task, moved); // so the promotion pass below books them this run
      await pushPhoneAlarms({ ...fresh, ...moved }, owner, { before: fresh, changedAt: Date.now(), source: 'cronRefillReminders' });
      eventPlansMoved++;
      console.log(`🩹 [REFILL] "${task.title}" (${task.created_by}): its reminders were still on ${fromKey}, moved to ${toKey} with the event (${moved.reminder_schedule.length} to book, ${cancel.length} cancelled)`);
    } catch (e) {
      console.error(`[REFILL] Could not move the reminders of "${task.title}" (${task.id}) to the event's day:`, e);
    }
  }

  // ── A HEADS-UP SOMETHING ELSE HAS LANDED ON: moved to a free minute ─────────
  // An event's heads-up (the night before, the morning of, the prep ask) goes
  // at a time the app picked, and steps aside for other pushes: booked second,
  // schedulePush moves it to a free minute. Booked FIRST, nothing moved it when
  // a reminder at a time they set was later booked onto its minute (the send
  // ledger never cancels a heads-up for one, RULES §9 Q6), so the two went out
  // together: Nov 18 2026, 8:00 PM, a weekly 8 PM task (its next copy booked
  // Nov 15) and the night-before of the next morning's appointment (booked Nov
  // 11), and Anna got "two pushes in the same minute" again.
  //
  // So every hour, a heads-up booked in the next day or so that shares its
  // minute with another push to the same person is moved the way schedulePush
  // would have moved it: the new one is booked first (25, 50 or 75 minutes
  // later, else 25 or 50 earlier; never in quiet hours, never within half an
  // hour of the event), then the old one is cancelled. No free minute, or the
  // booking refused: it stays where it was, never lost. Not a reminder they
  // added at a time they picked (their_time), and not one about to go out.
  let headsUpsMoved = 0;
  try {
    for (const { row, task, index } of await stackedHeadsUps(base44, allTasks, now.getTime(), (email: string) => userTimeZone(userMap[email]))) {
      try {
        const owner = userMap[row.user_email];
        if (!owner || isBeingScheduledElsewhere(task, now.getTime())) continue;
        const fresh = await base44.asServiceRole.entities.Task.get(task.id).catch(() => null);
        if (!fresh || fresh.status !== 'active' || fresh.silenced || trackerMs(fresh.updated_date) !== trackerMs(task.updated_date)) continue;
        const plan = Array.isArray(fresh.reminder_schedule) ? fresh.reminder_schedule.map((e: any) => ({ ...e })) : [];
        const entry = plan[index];
        const oldId = String(row.notification_id);
        if (!entry || String(entry.notification_id || '') !== oldId) continue;
        const to = await freeMinuteFor(base44, row, fresh, owner, Date.now());
        if (!to) {
          console.log(`🪜 [REFILL] "${fresh.title}" (${row.user_email}): its "${entry.label}" shares ${row.send_at} with another push and no free minute is near; left where it is`);
          continue;
        }
        const res = await base44.asServiceRole.functions.invoke('schedulePush', {
          internalKey: CRON_SECRET,
          toUserExternalId: row.user_email,
          title: entry.notification_title || fresh.title,
          body: entry.notification_body || fresh.title,
          sendAtISO: to,
          // A birthday's heads-up keeps its own kind (A BIRTHDAY'S HEADS-UPS).
          data: { screen: '/TaskNotification', taskId: fresh.id, type: isBirthdayTask(fresh) ? 'birthday_reminder' : 'task_checkin' },
        });
        const result = res?.data || res;
        if (!result?.notificationId) {
          console.log(`🪜 [REFILL] "${fresh.title}" (${row.user_email}): its "${entry.label}" could not be booked at ${to} (${result?.reason || result?.error || 'no id'}); left where it is`);
          continue;
        }
        entry.notification_id = result.notificationId;
        entry.send_at = typeof result.sendAt === 'string' && result.sendAt ? result.sendAt : to;
        entry.scheduled = true;
        const ids = [...(Array.isArray(fresh.onesignal_notification_ids) ? fresh.onesignal_notification_ids : []).map(String).filter((x: string) => x && x !== oldId), String(result.notificationId)];
        const moved = { reminder_schedule: plan, onesignal_notification_ids: ids };
        await base44.asServiceRole.entities.Task.update(fresh.id, moved);
        await cancelJustBooked(base44, [oldId]);
        Object.assign(task, moved);
        await pushPhoneAlarms({ ...fresh, ...moved }, owner, { before: fresh, changedAt: Date.now(), source: 'cronRefillReminders' });
        headsUpsMoved++;
        console.log(`🪜 [REFILL] "${fresh.title}" (${row.user_email}): its "${entry.label}" shared ${row.send_at} with another push, moved to ${entry.send_at}`);
      } catch (e) {
        console.error(`[REFILL] Could not move the heads-up of ${task.id} off a shared minute:`, e);
      }
    }
  } catch (e) {
    console.error('[REFILL] Heads-up spacing failed:', e);
  }

  // ── Event tasks (📅) — promote planned reminders within OneSignal's window ──
  // Events with classification='event' store a deterministic reminder schedule
  // (night before + 1 hour before) but OneSignal rejects scheduling more than
  // ~30 days out. This pass promotes unscheduled entries to live notifications
  // as the event date approaches, mirroring the birthday promotion logic.
  let eventScheduled = 0;
  // Covers classification='event' AND any one-time ('once') task with a planned
  // schedule (payments, deadlines with a specific date but no classification) —
  // they all use the same planned-entry promotion mechanics. Birthdays with a
  // birthday_person are handled by the birthday pass above, so exclude them.
  const datedTasks = allTasks.filter(t =>
    t.status === 'active' &&
    !t.silenced &&
    !t.parent_task_id &&  // steps never get their own pushes
    !t.birthday_person &&
    !t.is_own_birthday &&
    t.classification !== 'birthday' &&
    (t.classification === 'event' || t.reminder_interval === 'once') &&
    t.notification_recipient_email
  );

  // ── Far-out dated tasks: write the plan the app could not ───────────────────
  // OneSignal refuses anything more than ~30 days ahead. So a one-time task or
  // event created further out than that (in the app, by capture, or by calendar
  // import) had every reminder refused, was left with no plan and nothing
  // booked, and this pass — which only reads plans — never saw it again. It got
  // no reminder at all.
  //
  // The rule is deliberately narrow, because an EMPTY plan is also what the app
  // saves when the user removes every reminder from a task themselves, and that
  // choice must stand:
  //   • only a task whose date is still beyond the bookable window — nothing
  //     could have been booked for it yet, so there was nothing to remove;
  //   • only once per task — reminder_plan_built_at records that the server has
  //     written its plan, so a plan the user clears later is never rebuilt;
  //   • never a repeating task (those carry no lead-time plan).
  // Entries are written PLANNED (placeholder ids). The promotion loop below is
  // the only thing that books, and only inside the window. Nothing is booked early.
  let plansBuilt = 0;
  for (const task of datedTasks) {
    if (plansBuilt >= MAX_PLANS_BUILT_PER_RUN) break;
    if (task.reminder_plan_built_at) continue;
    if (task.recurrence_pattern && task.recurrence_pattern !== 'none') continue;
    const hasPlan = Array.isArray(task.reminder_schedule) && task.reminder_schedule.length > 0;
    const hasIds = Array.isArray(task.onesignal_notification_ids) && task.onesignal_notification_ids.length > 0;
    if (hasPlan || hasIds) continue;
    if (!task.next_reminder) continue;
    if (new Date(task.next_reminder).getTime() - now.getTime() <= BOOKABLE_WINDOW_MS) continue;
    if (isBeingScheduledElsewhere(task, now.getTime()) || isInRetryBackoff(task, now.getTime())) continue;

    // Only an event gets a plan. Any other task is Smart Reminders', with ONE
    // reminder at its own time when it has one (Anna, Oct 12 2026: "It's
    // literally just supposed to be smart reminders and events and birthdays
    // ... and tasks that the user gave a specific time to").
    if (task.classification !== 'event') {
      const plan = atItsOwnTimeEntry(task, userMap[task.notification_recipient_email]);
      await base44.asServiceRole.entities.Task.update(task.id, {
        ...(plan ? { reminder_schedule: [plan] } : {}),
        reminder_plan_built_at: now.toISOString(),
      }).catch(() => {});
      if (plan) task.reminder_schedule = [plan];
      continue;
    }

    plansBuilt++;
    try {
      const owner = userMap[task.notification_recipient_email];
      const plan = await buildPlanFor(base44, task, owner);
      if (plan.length > 0) {
        await base44.asServiceRole.entities.Task.update(task.id, {
          reminder_schedule: plan,
          reminder_plan_built_at: now.toISOString(),
          // Whether it is a flight, as the planner just read it (buildPlanFor).
          ...(typeof task.is_flight === 'boolean' ? { is_flight: task.is_flight } : {}),
        });
        // The plan's reminders replace the single one the phone held as an alarm.
        await pushPhoneAlarms({ ...task, reminder_schedule: plan }, userMap[task.created_by] || owner,
          { before: task, changedAt: Date.now(), source: 'cronRefillReminders' });
        task.reminder_schedule = plan; // so the promotion loop below sees it this run
        console.log(`🗓 [REFILL] Built a reminder plan for "${task.title}" (${plan.length} entr${plan.length === 1 ? 'y' : 'ies'})`);
      }
    } catch (e) {
      console.error(`[REFILL] Could not build a reminder plan for ${task.id}:`, e);
      await base44.asServiceRole.entities.Task.update(task.id, {
        reminder_retry_after: new Date(now.getTime() + RETRY_AFTER_MS).toISOString(),
      }).catch(() => {});
    }
  }

  // ── Abandoned bookings: the app closed before it could book ──────────────
  // The app books a new task's reminders in the background right after saving
  // it, marking the task with reminder_scheduling_since while it does. Closed
  // a few seconds after adding a task, the booking never happens: the marker
  // stays, and the task has no plan and no push. Nothing noticed — the
  // far-out pass above only covers dates beyond the booking window (Tabitha,
  // Oct 7 2026: "Feed obi pan kenobi after work tonight", added 11:28 AM; its
  // 6 PM reminder was never booked and a smart nudge covered it 39 minutes
  // late). So a task still carrying the marker past the grace window, with
  // nothing booked and its time still ahead, gets the one reminder at its
  // time here — a repeating task too (one reminder at its time is exactly
  // what each copy of a repeat gets; the next copy books its own when this
  // one is checked off). A "by" deadline is left to the smart nudges, as
  // everywhere else. A plan the person cleared themselves never looks like
  // this: clearing goes through commitNotificationIds, which drops the marker.
  let rescued = 0;
  for (const task of datedTasks) {
    if (rescued >= MAX_PLANS_BUILT_PER_RUN) break;
    if (!task.reminder_scheduling_since) continue;
    if (isBeingScheduledElsewhere(task, now.getTime()) || isInRetryBackoff(task, now.getTime())) continue;
    if (task.deadline_style === 'by') continue;
    // A task with no time of its own (all day) gets no "📅 due today" push:
    // Smart Reminders has it (Anna, Oct 12 2026).
    if (task.classification !== 'event' && !hasItsOwnTime(task)) continue;
    const hasPlan = Array.isArray(task.reminder_schedule) && task.reminder_schedule.length > 0;
    const hasIds = Array.isArray(task.onesignal_notification_ids) && task.onesignal_notification_ids.length > 0;
    if (hasPlan || hasIds) continue;
    const atMs = task.next_reminder ? new Date(task.next_reminder).getTime() : NaN;
    if (!Number.isFinite(atMs) || atMs <= now.getTime() + 2 * 60 * 1000) continue;
    if (atMs - now.getTime() > BOOKABLE_WINDOW_MS) continue;
    rescued++;
    const owner = userMap[task.notification_recipient_email];
    const timeZone = userTimeZone(owner);
    const full = (task.title || '').trim() || 'your task';
    const short = full.length > 40 ? `${full.slice(0, 37)}...` : full;
    const words = task.day_only_task
      ? getReminderContent(task.title, task.due_date, task.next_reminder, timeZone)
      : { title: `🔔 ${short}`, body: `It's time — "${short}". You've got this! 💪` };
    // A timed event's "It's time" rings one minute before the start (Anna, Oct 29 2026).
    const rescueAtISO = task.classification === 'event' && !task.day_only_task
      ? new Date(atMs - 60 * 1000).toISOString()
      : task.next_reminder;
    try {
      const res = await base44.asServiceRole.functions.invoke('schedulePush', {
        internalKey: CRON_SECRET,
        toUserExternalId: task.notification_recipient_email,
        title: words.title,
        body: words.body,
        sendAtISO: rescueAtISO,
        data: { screen: '/TaskNotification', taskId: task.id, urgency: task.urgency || 'medium', type: 'task_reminder' },
        buttons: [
          { id: 'snooze_15', text: 'Snooze 15 min' },
          { id: 'snooze_60', text: 'Snooze 1 hour' },
          { id: 'complete', text: '✅ Done' },
        ],
      });
      const result = res?.data || res;
      if (result?.notificationId) {
        // schedulePush rewrites the plain words in the brief's voice
        // (shared/reminderTitle.ts, atTimeWords); the ones that went out are the ones saved.
        const said = result.words?.title && result.words?.body ? result.words : words;
        const entry = { notification_id: result.notificationId, send_at: rescueAtISO, label: 'at the time', notification_title: said.title, notification_body: said.body };
        await base44.asServiceRole.entities.Task.update(task.id, {
          onesignal_notification_ids: [result.notificationId],
          reminder_schedule: [entry],
          reminder_plan_built_at: now.toISOString(),
          reminder_scheduling_since: null,
        });
        await pushPhoneAlarms({ ...task, onesignal_notification_ids: [result.notificationId], reminder_schedule: [entry] }, owner,
          { before: task, changedAt: Date.now(), source: 'cronRefillReminders' });
        console.log(`🩹 [REFILL] Booked the reminder the app never got to for "${task.title}" at ${task.next_reminder}`);
      } else if (result?.skipped && result?.reason === 'same_task_duplicate' && result?.existing?.notificationId
        && (!result.existing.kind || result.existing.kind === 'task_reminder')) {
        // The push IS booked, by the app, which then never got to write the
        // id onto the task (it books, then saves in a second call; the phone
        // was put away in between). Nov 4 2026: a daily 7 PM task's next copy
        // was made from the alarm screen's Done, its push booked 4 seconds
        // later (in the ledger, live in OneSignal), the save never landed.
        // This pass then tried to book it again every 2 hours, was refused
        // as a duplicate every time, and the owner alert called it "never
        // booked" all night. Adopt the booking the ledger knows instead.
        const existing = result.existing;
        const sendAt = existing.sendAt || rescueAtISO;
        const entry = { notification_id: existing.notificationId, send_at: sendAt, label: 'at the time', notification_title: existing.title || words.title, notification_body: words.body };
        await base44.asServiceRole.entities.Task.update(task.id, {
          onesignal_notification_ids: [existing.notificationId],
          reminder_schedule: [entry],
          reminder_plan_built_at: now.toISOString(),
          reminder_scheduling_since: null,
          reminder_retry_after: null,
        });
        await pushPhoneAlarms({ ...task, onesignal_notification_ids: [existing.notificationId], reminder_schedule: [entry] }, owner,
          { before: task, changedAt: Date.now(), source: 'cronRefillReminders' });
        console.log(`🩹 [REFILL] Adopted the reminder the app booked but never saved for "${task.title}" at ${sendAt} (${existing.notificationId})`);
      } else {
        await base44.asServiceRole.entities.Task.update(task.id, {
          reminder_retry_after: new Date(now.getTime() + RETRY_AFTER_MS).toISOString(),
        }).catch(() => {});
      }
    } catch (e) {
      console.error(`[REFILL] Could not book the abandoned reminder for ${task.id}:`, e);
    }
  }

  // Flights already in the app (replanFlights below): read once, and a
  // flight's hour-before becomes 3 hours before. Before the event pass, which
  // books what this plans. Never fails the run.
  let flights = { unread: 0, read: 0, found: 0, replanned: 0 };
  try {
    if (FLIGHTS_PASS_LIVE) flights = await replanFlights(base44, allTasks, userMap, now);
  } catch (e) {
    console.error('[REFILL] Flight pass failed:', e);
  }

  const eventTasks = datedTasks.filter(t =>
    Array.isArray(t.reminder_schedule) && t.reminder_schedule.length > 0
  );
  // Soonest first, and stop well inside the function's time limit. A big first
  // calendar import can leave hundreds of planned entries; whatever is not
  // booked this run is picked up by the next one, an hour later.
  eventTasks.sort((a, b) => new Date(a.next_reminder || 0).getTime() - new Date(b.next_reminder || 0).getTime());
  const EVENT_PASS_BUDGET_MS = 3 * 60 * 1000;

  // One refused try per person, not one per task (Anna, Dec 10 2026). When
  // OneSignal answers that a person's phone isn't signed up for pushes at all,
  // their other event tasks due this run wait out the same 2 hours as the one
  // refused. Before, each run tried the next of their tasks: about 6 seconds
  // and an AI call for the words each time, for a push that can't go out, and
  // the run went past cron-job.org's 30-second limit.
  const unsubscribedEmails = new Set<string>(birthdayUnsubscribedEmails);
  const heldForRefusal: string[] = [];
  lap('event pass start');
  for (const task of eventTasks) {
    if (Date.now() - now.getTime() > EVENT_PASS_BUDGET_MS) {
      console.warn('[REFILL] Event pass reached its time budget — the rest will be booked next run');
      break;
    }
    if (isBeingScheduledElsewhere(task, now.getTime()) || isInRetryBackoff(task, now.getTime())) continue;
    const refusedThisRun = refusedEmails.has(task.notification_recipient_email);
    // Nothing inside the booking window yet? Nothing to do (and no need to
    // read the task again).
    // A task that isn't an event books only its reminder at its own time, or
    // one they added themselves. The rest of an old AI plan (heads-ups, "📅
    // due today") stays unbooked: that is Smart Reminders' now (Anna, Oct 12 2026).
    const bookable = (t: any, e: any) => t.classification === 'event' || e?.their_time === true
      || (hasItsOwnTime(t) && Math.abs(new Date(e?.send_at).getTime() - new Date(t.next_reminder).getTime()) < 60 * 1000);
    const hasDue = task.reminder_schedule.some((e: any) =>
      !isBookedId(e?.notification_id) && isBookableNow(e?.send_at, now.getTime()) && bookable(task, e));
    if (!hasDue) continue;
    if (refusedThisRun) {
      if (unsubscribedEmails.has(task.notification_recipient_email) && !task.silenced) heldForRefusal.push(task.id);
      continue;
    }
    // Read the task again right before booking, and book from that copy:
    // finished, deleted or back-burnered since the run started gets nothing,
    // and a plan the user edited meanwhile isn't overwritten with the old one.
    const current = await stillWantsReminders(base44, task.id);
    if (!current || !Array.isArray(current.reminder_schedule) || current.reminder_schedule.length === 0) continue;
    const schedule = current.reminder_schedule.map((e: any) => ({ ...e }));
    const ids = Array.isArray(current.onesignal_notification_ids) ? [...current.onesignal_notification_ids] : [];
    let dirty = false;
    const newIds: string[] = [];

    let eventRejected = false;
    let eventUnsubscribed = false;
    for (const entry of schedule) {
      // Skip entries already booked with a real OneSignal id. A missing id OR a
      // `planned_…` placeholder both mean "not booked yet" (the birthday pass
      // already reads it this way; this pass used to skip placeholders forever).
      if (isBookedId(entry.notification_id)) continue;

      // Only inside OneSignal's window, never in the past. Nothing is booked early.
      if (!isBookableNow(entry.send_at, now.getTime())) continue;
      if (!bookable(current, entry)) continue;
      const isEventTask = current.classification === 'event';

      try {
        const res = await base44.asServiceRole.functions.invoke('schedulePush', {
          internalKey: CRON_SECRET,
          toUserExternalId: task.notification_recipient_email,
          title: entry.notification_title || task.title,
          body: entry.notification_body || task.title,
          sendAtISO: entry.send_at,
          // A task's reminder carries a task's buttons (Done, Snooze), not an
          // event's. An event's night-before / morning-of / prep ask is a
          // check-in (no buttons, soft, moved to a free minute when stacked),
          // the same as the calendar import and captures book it; it used to
          // go out from here as 'event_reminder' with a Snooze button (fixed
          // Nov 4 2026).
          data: { screen: '/TaskNotification', taskId: task.id, type: isEventTask
            ? (/night before|morning of/i.test(String(entry.label || '')) ? 'task_checkin' : 'event_reminder')
            : 'task_reminder' },
          ...(isEventTask ? {} : { buttons: [
            { id: 'snooze_15', text: 'Snooze 15 min' },
            { id: 'snooze_60', text: 'Snooze 1 hour' },
            { id: 'complete', text: '✅ Done' },
          ] }),
        });
        const result = res?.data || res;
        if (result?.notificationId) {
          entry.notification_id = result.notificationId;
          // The minute it really went at (a heads-up moved off another push's minute).
          if (typeof result.sendAt === 'string' && result.sendAt) entry.send_at = result.sendAt;
          entry.scheduled = true;
          // The reminder at its own time goes out in the brief's words
          // (schedulePush, shared/reminderTitle.ts): saved, so the alarm matches.
          if (result.words?.title && result.words?.body) {
            entry.notification_title = result.words.title;
            entry.notification_body = result.words.body;
          }
          newIds.push(result.notificationId);
          dirty = true;
          eventScheduled++;
        } else if (result && result.success === false) {
          console.warn(`[REFILL] OneSignal refused an event reminder for "${task.title}": ${result.error || 'unknown error'}`);
          eventRejected = true;
          if (/not subscribed/i.test(String(result.error || ''))) eventUnsubscribed = true;
          break;
        }
      } catch (e) {
        console.error(`[REFILL] Event schedule failed for ${task.id}:`, e);
        eventRejected = true;
        break;
      }
    }

    if (eventRejected) {
      refusedEmails.add(task.notification_recipient_email);
      if (eventUnsubscribed) unsubscribedEmails.add(task.notification_recipient_email);
      // Same rule as recurring tasks: don't hammer OneSignal every run for a
      // device that can't be reached. Anything booked above is still saved below.
      await base44.asServiceRole.entities.Task.update(task.id, {
        reminder_retry_after: new Date(now.getTime() + RETRY_AFTER_MS).toISOString(),
      }).catch(() => {});
    }

    if (dirty) {
      // Finished, deleted or back-burnered while these were being booked:
      // take them back — nothing else knows these ids exist.
      const fresh = await stillWantsReminders(base44, task.id);
      if (!fresh) {
        await cancelJustBooked(base44, newIds);
        console.log(`↩️ [REFILL] "${task.title}" was finished, deleted or silenced mid-booking — cancelled ${newIds.length} event push(es) just booked`);
        continue;
      }
      // Same reconcile-not-append rule as the birthday pass: the schedule owns
      // the id list, and anything booked that it no longer references is
      // cancelled instead of left running untracked.
      const liveIds = schedule
        .map((e: any) => e.notification_id)
        .filter((id: any) => id && !String(id).startsWith('planned_'));
      const orphans = ids.filter((id: string) => !liveIds.includes(id));
      if (orphans.length) {
        await cancelOneSignalIds(orphans);
        console.log(`🧹 [REFILL] Cancelled ${orphans.length} orphaned event notification(s) for "${task.title}"`);
      }
      await base44.asServiceRole.entities.Task.update(task.id, {
        reminder_schedule: schedule,
        onesignal_notification_ids: liveIds,
      });
    }
  }

  if (heldForRefusal.length) {
    const until = new Date(now.getTime() + RETRY_AFTER_MS).toISOString();
    await Promise.all(heldForRefusal.map((id) =>
      base44.asServiceRole.entities.Task.update(id, { reminder_retry_after: until }).catch(() => {})));
    console.log(`📵 [REFILL] Held ${heldForRefusal.length} more event task(s) until ${until}: OneSignal says their phone isn't signed up for pushes`);
  }
  lap('event pass done');

  // ── Scheduled texts (📞) — hourly follow-ups on the day-of until sent ─────────
  // The initial reminder(s) are pre-scheduled via OneSignal at save time (9 AM
  // for day-only, exact time + 10 min for time-specific). This pass sends the
  // hourly follow-ups: once the due time has passed and the text is unsent, it
  // pushes ~once per hour during waking hours, deduped by last_reminded_at.
  let scheduledTextReminders = 0;
  try {
    const allTexts = await base44.asServiceRole.entities.ScheduledText.list('-send_at', 500);
    const dueTexts = allTexts.filter(t =>
      t.sent !== true &&
      t.notification_recipient_email &&
      t.send_at
    );

    for (const text of dueTexts) {
      const due = new Date(text.send_at);
      if (now.getTime() < due.getTime()) continue;          // not due yet
      if (text.snoozed_until && new Date(text.snoozed_until).getTime() > now.getTime()) continue;

      const owner = userMap[text.notification_recipient_email];
      const timeZone = owner?.timezone || null;
      if (!timeZone) continue;                               // can't apply local-time rules

      // Only remind on the same local calendar day as the due time.
      const dueLocalStr = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(due);
      const nowLocalStr = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
      if (dueLocalStr !== nowLocalStr) continue;

      const localMin = localMinutesOfDay(now, timeZone);
      const { enabled: quietEnabled, startMin: qStart, endMin: qEnd } = resolveQuietHours(owner);
      const inQuiet = quietEnabled && (qStart < qEnd
        ? (localMin >= qStart && localMin < qEnd)
        : (localMin >= qStart || localMin < qEnd));
      // Their own night (the quiet-hours times, even with the switch off), not
      // a fixed 9 PM to 8 AM, which is daytime for someone who works nights.
      const inDefaultSleep = isInQuietHours(now, qStart, qEnd, timeZone);
      if (inQuiet || inDefaultSleep) continue;

      const lastRemindedMs = text.last_reminded_at ? new Date(text.last_reminded_at).getTime() : 0;
      const dedupMs = 50 * 60 * 1000;
      if (now.getTime() - lastRemindedMs < dedupMs) continue;

      const textGate = await ledgerCheck(base44, { email: text.notification_recipient_email, taskId: text.id, kind: 'scheduled_text' });
      if (!textGate.allowed) continue;

      try {
        const sAppId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
        const sRestKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
        const pushPayload: any = {
          app_id: sAppId,
          headings: { en: `📞 Time to text ${text.recipient_name}` },
          contents: { en: text.message || `Don't forget to send your text to ${text.recipient_name}.` },
          data: { screen: '/Home', type: 'scheduled_text', scheduledTextId: text.id },
        };
        // HARD RULE: external id (email) only. Never player ids.
        pushPayload.include_external_user_ids = [text.notification_recipient_email];
        const pushRes = await fetch('https://onesignal.com/api/v1/notifications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Basic ${sRestKey}` },
          body: JSON.stringify(pushPayload),
        });
        const pushResult = await pushRes.json();
        if (pushRes.ok && !pushResult.errors) {
          await ledgerRecord(base44, { email: text.notification_recipient_email, taskId: text.id, kind: 'scheduled_text', source: 'cronRefillReminders', notificationId: pushResult.id, title: pushPayload.headings.en });
          await base44.asServiceRole.entities.ScheduledText.update(text.id, {
            last_reminded_at: now.toISOString(),
          });
          scheduledTextReminders++;
          console.log(`📞 [REFILL] Sent scheduled text reminder for "${text.recipient_name}"`);
        }
      } catch (e) {
        console.error(`[REFILL] Scheduled text push failed for ${text.id}:`, e);
      }
    }
  } catch (e) {
    console.error('[REFILL] Scheduled text pass failed:', e);
  }

  // Tracker reminders: Parking Lot entries they log to, with "remind me to
  // log" every day, once a week or once a month (Anna, Oct 12 2026). The app
  // books the next one when it's set; this books each one after that once it
  // is within a day, so they keep coming with the app closed. A tap opens the
  // log (OneSignalInit, type tracker_reminder).
  let trackerBooked = 0;
  try {
    const trackers = await filterAll(base44.asServiceRole.entities.ParkingLotIdea, { tracker: true });
    const ownerOf: Record<string, any> = {};
    for (const u of allUsers) if (u?.email) ownerOf[String(u.email).toLowerCase()] = u;
    const nowMs = now.getTime();
    for (const t of trackers) {
      if (!['daily', 'weekly', 'monthly'].includes(t.tracker_remind) || t.converted_to_task) continue;
      const owner = ownerOf[String(t.created_by || '').toLowerCase()];
      if (!owner?.email) continue;
      const bookedMs = trackerMs(t.tracker_next_at);
      if (t.tracker_notification_id && Number.isFinite(bookedMs) && bookedMs > nowMs) continue;
      const next = trackerNextAt(t.tracker_remind, t.tracker_remind_time, t.tracker_remind_day, nowMs, userTimeZone(owner));
      if (next == null) continue;
      const nextIso = new Date(next).toISOString();
      if (next - nowMs > TRACKER_BOOK_AHEAD_MS) {
        if (t.tracker_notification_id || trackerMs(t.tracker_next_at) !== next) {
          await base44.asServiceRole.entities.ParkingLotIdea.update(t.id, { tracker_next_at: nextIso, tracker_notification_id: null }).catch(() => {});
        }
        continue;
      }
      try {
        const res = await base44.asServiceRole.functions.invoke('schedulePush', {
          internalKey: CRON_SECRET,
          toUserExternalId: owner.email,
          title: `📝 Time to log: ${String(t.idea || '').slice(0, 80)}`,
          body: 'Tap to add an entry.',
          sendAtISO: nextIso,
          data: { type: 'tracker_reminder', idea_id: t.id, screen: '/ParkingLot' },
        });
        const id = (res?.data || res)?.notificationId;
        if (id) {
          await base44.asServiceRole.entities.ParkingLotIdea.update(t.id, { tracker_next_at: nextIso, tracker_notification_id: id });
          trackerBooked++;
        }
      } catch (e) {
        console.error(`[REFILL] Tracker reminder not booked for ${t.id}:`, e);
      }
    }
    if (trackerBooked) console.log(`📝 [REFILL] Booked ${trackerBooked} tracker reminder(s)`);
  } catch (e) {
    console.error('[REFILL] Tracker reminder pass failed:', e);
  }

  // Two live pushes booked for the same task at the same minute. Oct 16 2026:
  // Tabitha's "Trash to the Curb" for Sunday 8 PM was booked twice, 94 ms
  // apart, the moment last week's copy was checked off, and the task only knew
  // about one of them, so checking it off early would still have left the
  // other to go off. The push the task keeps stays and the other is cancelled
  // (with neither on the task, the first booked stays). Pushes the task itself
  // lists are never touched, and nothing is done for a push that isn't for a
  // task (a scheduled text). Lived in Duplicate Watch for an hour, but that
  // workflow has been switched off since Sep 24 2026; this job runs hourly.
  try {
    const ahead = await filterAll(base44.asServiceRole.entities.NotificationLedger, { send_at: { $gt: now.toISOString() } });
    const byPush: Record<string, any[]> = {};
    for (const e of ahead || []) {
      if (!e?.task_id || !e?.notification_id) continue;
      const k = `${e.user_email}||${e.task_id}||${String(e.send_at).slice(0, 16)}`;
      (byPush[k] ||= []).push(e);
    }
    let secondPushes = 0;
    for (const group of Object.values(byPush)) {
      const ids = [...new Set(group
        .sort((a: any, b: any) => String(a.created_date || '').localeCompare(String(b.created_date || '')))
        .map((e: any) => e.notification_id))] as string[];
      if (ids.length < 2) continue;
      const task = await base44.asServiceRole.entities.Task.get(group[0].task_id).catch(() => null);
      if (!task) continue;
      const tracked = new Set<string>([
        ...(task.onesignal_notification_ids || []),
        ...((task.reminder_schedule || []).map((s: any) => s?.notification_id)),
        ...(task.focus_mode_notification_ids || []),
        task.follow_up_notification_id,
      ].filter(Boolean));
      const keep = ids.find((id) => tracked.has(id)) || ids[0];
      const extra = ids.filter((id) => id !== keep && !tracked.has(id));
      if (!extra.length) continue;
      await cancelJustBooked(base44, extra);
      secondPushes += extra.length;
      console.log(`🧹 [REFILL] Cancelled ${extra.length} second push(es) for "${task.title}" (${group[0].user_email}) at ${group[0].send_at}`);
    }
    if (secondPushes) console.log(`🧹 [REFILL] Second pushes cancelled: ${secondPushes}`);

    // A push still ahead for a task that is finished or gone. Completing a
    // task cancels the pushes it lists at that moment; a booking that lands
    // a moment later (a rename's re-booking, a date edit's) is written onto
    // the finished task and rings anyway. Nov 5 2026: a title corrected at
    // 7:17:34 PM re-booked the 10 PM reminder, Done was tapped at 7:17:36,
    // the new push landed at 7:17:38 and would have rung at 10 PM for a task
    // done three hours earlier. The web app now guards its own bookings
    // (notificationOwnership.commitNotificationIds, saveTaskTitle); this is
    // the net under it, hourly. Only task pushes (a scheduled text's ledger
    // row carries the text's id, not a task's), only when every active task
    // is in hand (never a one-account run), and the task is read again before
    // anything is cancelled: one made since this run started is active.
    if (!onlyEmail) {
      const TASK_PUSH_KINDS = new Set(['task_reminder', 'event_reminder', 'event_heads_up', 'task_checkin', 'birthday_reminder', 'birthday_text_reminder']);
      const activeIds = new Set(allTasks.map((t: any) => t.id));
      const byTask: Record<string, string[]> = {};
      for (const e of ahead || []) {
        if (!e?.task_id || !e?.notification_id || !TASK_PUSH_KINDS.has(String(e.kind || ''))) continue;
        if (activeIds.has(e.task_id)) continue;
        (byTask[e.task_id] ||= []).push(String(e.notification_id));
      }
      let ghostPushes = 0;
      for (const [taskId, ids] of Object.entries(byTask)) {
        // A read that fails for any reason but "no such task" is not a verdict:
        // the task is left alone until the next run.
        let fresh: any = null;
        let gone = false;
        try {
          fresh = await base44.asServiceRole.entities.Task.get(taskId);
          gone = !fresh;
        } catch (e) {
          const msg = String((e as any)?.message || e);
          if (!/not found|404|does not exist/i.test(msg)) { console.warn(`[REFILL] could not read task ${taskId} for the finished-task sweep: ${msg}`); continue; }
          gone = true;
        }
        if (!gone && fresh.status === 'active') continue;
        const unique = [...new Set(ids)];
        await cancelJustBooked(base44, unique);
        ghostPushes += unique.length;
        if (fresh && (fresh.onesignal_notification_ids || []).length) {
          await base44.asServiceRole.entities.Task.update(taskId, { onesignal_notification_ids: [] }).catch(() => {});
        }
        console.log(`🧹 [REFILL] Cancelled ${unique.length} push(es) still ahead for ${fresh ? `finished task "${fresh.title}"` : `deleted task ${taskId}`} (${fresh?.notification_recipient_email || fresh?.created_by || 'unknown'})`);
      }
      if (ghostPushes) console.log(`🧹 [REFILL] Pushes for finished or deleted tasks cancelled: ${ghostPushes}`);
    }
  } catch (e) {
    console.error('[REFILL] Second-push check failed:', e);
  }

  // The owner health check (see ownerHealthCheck below). Never fails the run.
  // Once an hour, on Base44's own hourly run (Anna, Dec 10 2026), not on
  // cron-job.org's every-15-minute runs: on slow daytime runs it took about
  // 11 seconds and pushed those runs past cron-job.org's 30-second limit.
  // The "Reminder Refill" workflow sends healthCheck: true. If no full check
  // has run for 70 minutes (that workflow missed an hour), the next run does
  // it anyway, so her alerts never stop.
  const lastHealthMs = Date.parse(String(allUsers.find((u: any) => u?.email === OWNER_ALERT_EMAIL)?.owner_alert_marks?.health_ran_at || ''));
  const healthDue = body?.healthCheck === true || !Number.isFinite(lastHealthMs) || now.getTime() - lastHealthMs > 70 * 60 * 1000;
  if (healthDue) {
    lap('health check start');
    try {
      await ownerHealthCheck(base44, { allUsers, allTasks, now });
    } catch (e) {
      console.error("[HEALTH] check failed:", e);
    }
  } else {
    console.log(`[HEALTH] not this run: last full check ${Math.round((now.getTime() - lastHealthMs) / 60000)} min ago (Base44's hourly run does it)`);
  }

  const result = { success: true, flightsRead: flights.read, flightsFound: flights.found, flightsReplanned: flights.replanned, totalRecurringTasks: recurringTasks.length, refilled, skipped, staleStopped, focusCheckins, focusEnded, birthdayScheduled, birthdayRolledOver, birthdayTextReminders, repeatsRolled, eventPlansMoved, headsUpsMoved, eventScheduled, scheduledTextReminders, at: now.toISOString() };
    console.log('✅ [REFILL] Complete:', result);
    return Response.json(result);
  } catch (err) {
    console.error('❌ [REFILL] Fatal:', err);
    return Response.json({ success: false, error: String(err) }, { status: 500 });
  }
}));

// ── FLIGHTS ALREADY IN THE APP (shared/flight.ts) ────────────────────────────
// Anna, Dec 3 2026: "Yes flights", to: for a flight the "in about an hour"
// reminder is swapped for one 3 hours before it leaves, that one rings even
// inside quiet hours, and flights already in the app get re-planned. A new
// event is read as its reminders are planned (generateReminderSchedule) and
// the answer is kept on it (Task.is_flight). This runs in the hourly job,
// right before the event pass, and does two things.
//  1. READS the events nobody has read yet: the ones made before, and any
//     made by a path that did not save an answer. One model call per person
//     per run, their unread events together (shared/flightJudge.ts); never
//     one person's events in another's call. An event that is not a flight
//     gets nothing written (each write to a task wakes onTaskUpdate):
//     User.flights_judged_through on the owner's phone account is how far the
//     reading has got, by when an event was made, so none is read twice. It
//     stops short of an event whose call got no answer at all, and of events
//     there was no room for this run: those are read next run.
//  2. PUTS RIGHT the heads-up of a flight (no model call, and no read unless
//     something is off):
//     - a flight just read: its hour-before or "leave now" still ahead
//       becomes "3 hours before", PLANNED and marked their_time. Once. It
//       can GAIN a heads-up only then, and only when quiet hours are why it
//       has none (an early flight): after that a list with no heads-up is
//       the person's choice, and an emptied list stays empty;
//     - a connection (another flight of theirs is not over 3 hours before it
//       leaves; shared/flight.ts), every run, so a leg added later is seen:
//       a 3-hours-before or a "leave now" still ahead becomes the hour
//       before. It is never turned back: the first leg dropping off the
//       list once it has flown must not move the reminder mid-trip.
//     The event pass right after books what this plans; the pushes of the
//     reminders it replaced are cancelled here. A reminder less than 20
//     minutes from going out is left alone.
//  { previewFlights: true, email } (Test Function, owner only) shows what
//  both would do for one account and changes nothing.
//  { runFlights: true, email } (owner only) does it for real for that one
//  account, now, without moving the mark (how it was first run, on Anna's own
//  account, before FLIGHTS_PASS_LIVE was switched on for everyone).
// On for everyone since Dec 3 2026, 8:16 AM CST: the first run, on Anna's own
// account, read her 8 timed events right (4 flights, 4 not), re-planned the one
// flight with an hour-before to 3 hours before, and left her connection its
// hour before.
const FLIGHTS_PASS_LIVE: boolean = true;
const FLIGHT_READ_PEOPLE = 25;
const FLIGHT_READ_EACH = 40;
// A stored time in ms. The platform sometimes stores UTC with no zone letter.
function storedMs(v: any): number {
  const x = String(v || '');
  return x ? new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(x) ? x : `${x}Z`).getTime() : NaN;
}
// A timed event of theirs that could be a flight: still ahead, or started in
// the last FLIGHT_LOOK_BACK_MS (a first leg already in the air is what makes
// the next one a connection). One with a reminder instruction of their own is
// left out: its reminders are that instruction.
const FLIGHT_LOOK_BACK_MS = 12 * 60 * 60 * 1000;
function couldBeFlight(t: any, nowMs: number): boolean {
  return !!t && t.status === 'active' && !t.silenced && !t.parent_task_id && !t.birthday_person && !t.is_own_birthday
    && t.classification === 'event' && !!t.event_time && !t.day_only_task && !t.reminder_wish
    && !!t.notification_recipient_email && storedMs(t.event_time) > nowMs - FLIGHT_LOOK_BACK_MS;
}
const flightAsk = (t: any) => ({ id: String(t.id), title: String(t.title || ''), location: String(t.location || '') });
// When each of these flights starts and ends (flightSpan), with the calendar's
// own length for the ones that carry none (one read, only when someone has
// two or more).
async function flightSpans(base44: any, flights: any[]): Promise<Record<string, any[]>> {
  const byPerson: Record<string, any[]> = {};
  for (const t of flights) (byPerson[t.notification_recipient_email] ||= []).push(t);
  const chained = Object.values(byPerson).filter((list) => list.length > 1).flat()
    .filter((t: any) => !t.end_time && !(Number(t.event_guess_minutes) >= 5));
  const lengths = chained.length ? await calendarLengths(base44, chained) : {};
  const spans: Record<string, any[]> = {};
  for (const [who, list] of Object.entries(byPerson)) spans[who] = list.map((t: any) => flightSpan(t, lengths[String(t.id)]));
  return spans;
}
// What a flight's reminder list should become. `others`: that person's other
// flights (flightSpan). `firstReading`: it was just read as a flight.
function flightPlanFor(task: any, owner: any, others: any[], nowMs: number, firstReading: boolean) {
  const startMs = storedMs(task.event_time || task.next_reminder);
  const q = resolveQuietHours(owner);
  const tz = userTimeZone(owner);
  const hourMs = startMs - 60 * 60 * 1000;
  const connection = isConnection(startMs, others.filter((o: any) => o.id !== task.id));
  if (connection) {
    const words = connectionWords(task.title);
    // The event's prep note stays on it (shared/prepNote.ts).
    words.body = withPrep(words.body, task.prep_note);
    // Placed like any reminder the app picks: out of their quiet hours, or
    // nowhere when that is too late.
    const at = task.quiet_hours_exempt === true ? hourMs : placeAppReminder(hourMs, startMs, q, tz);
    return { connection, ...connectionReplan(task, nowMs, words, at) };
  }
  // Not a connection: its 3 hours before, once, when it is first read.
  const list = Array.isArray(task.reminder_schedule) ? task.reminder_schedule : [];
  if (!firstReading) return { connection, changed: false, why: 'read before', schedule: list };
  const words = flightWords(task.title);
  words.body = withPrep(words.body, task.prep_note);
  // Quiet hours are why it has no heads-up: its hour-before would have landed
  // inside them (and was dropped there, being too late to move).
  const quietTookIt = task.quiet_hours_exempt !== true && q.enabled && Number.isFinite(hourMs)
    && isInQuietHours(new Date(hourMs), q.startMin, q.endMin, tz);
  return { connection, ...flightReplan(task, nowMs, words, { addIfMissing: quietTookIt }) };
}
// The pushes still booked for reminders a new list no longer has.
function droppedPushes(before: any[], after: any[]): string[] {
  const kept = new Set((after || []).map((e: any) => String(e?.notification_id || '')));
  return (Array.isArray(before) ? before : []).map((e: any) => String(e?.notification_id || ''))
    .filter((id: string) => isBookedId(id) && !kept.has(id));
}

async function replanFlights(base44: any, everyTask: any[], userMap: Record<string, any>, now: Date, only = ''): Promise<{ unread: number; read: number; found: number; replanned: number }> {
  const out = { unread: 0, read: 0, found: 0, replanned: 0 };
  const markOwner = userMap[OWNER_ALERT_EMAIL];
  if (!markOwner?.id) return out;
  // `only`: one account's events (runFlights); the mark stays where it is.
  const allTasks = only ? everyTask.filter((t: any) => t?.notification_recipient_email === only) : everyTask;
  const nowMs = now.getTime();
  const madeMs = (t: any) => { const n = storedMs(t?.created_date); return Number.isFinite(n) ? n : 0; };

  // 1. Read the events nobody has read yet. Oldest first, a person at a time.
  const throughMs = Date.parse(String(markOwner.flights_judged_through || '')) || 0;
  const unread = allTasks.filter((t: any) => couldBeFlight(t, nowMs) && typeof t.is_flight !== 'boolean' && madeMs(t) > throughMs)
    .sort((a: any, b: any) => madeMs(a) - madeMs(b));
  out.unread = unread.length;
  const firstReading = new Set<string>();
  if (unread.length) {
    const byPerson = new Map<string, any[]>();
    for (const t of unread) {
      const who = String(t.notification_recipient_email);
      if (!byPerson.has(who)) byPerson.set(who, []);
      byPerson.get(who)!.push(t);
    }
    const people = [...byPerson.entries()].slice(0, FLIGHT_READ_PEOPLE);
    const taken = new Set<string>();
    // The oldest event not read this run: the mark stops just short of it.
    let heldMs = Infinity;
    const hold = (list: any[]) => { for (const t of list) heldMs = Math.min(heldMs, madeMs(t)); };
    const answers = await Promise.all(people.map(async ([who, list]) => {
      const batch = list.slice(0, FLIGHT_READ_EACH);
      for (const t of batch) taken.add(t.id);
      const got = await judgeFlights(batch.map(flightAsk), who, 'cronRefillReminders', 15000);
      if (Object.keys(got).length === 0) hold(batch);
      return got;
    }));
    hold(unread.filter((t: any) => !taken.has(t.id)));
    out.read = taken.size;
    const isFlightById: Record<string, boolean> = Object.assign({}, ...answers);
    for (const t of unread) if (isFlightById[t.id] === true) firstReading.add(t.id);
    out.found = firstReading.size;
    const reachedMs = Math.min(nowMs, heldMs === Infinity ? nowMs : heldMs - 1);
    if (!only && reachedMs > throughMs) {
      const mark = new Date(reachedMs).toISOString();
      await base44.asServiceRole.entities.User.update(markOwner.id, { flights_judged_through: mark }).catch(() => {});
      markOwner.flights_judged_through = mark;
    }
  }

  // 2. Every flight of theirs, a person at a time: its heads-up put right.
  const flights = allTasks.filter((t: any) => couldBeFlight(t, nowMs) && (t.is_flight === true || firstReading.has(t.id)));
  if (!flights.length) return out;
  const spans = await flightSpans(base44, flights);
  for (const t of flights) {
    const first = firstReading.has(t.id);
    try {
      const owner = userMap[t.notification_recipient_email] || userMap[t.created_by];
      const others = spans[t.notification_recipient_email] || [];
      // A look at the copy in hand first: nothing off, nothing read or written.
      if (!first && !flightPlanFor(t, owner, others, nowMs, false).changed) continue;
      const fresh = await stillWantsReminders(base44, t.id);
      if (!fresh || fresh.is_flight === false || !couldBeFlight(fresh, nowMs)) continue;
      const re = flightPlanFor(fresh, owner, others, nowMs, first && fresh.is_flight !== true);
      if (!re.changed && fresh.is_flight === true) continue;
      const dropped = re.changed ? droppedPushes(fresh.reminder_schedule, re.schedule) : [];
      // One write (each write to a task wakes onTaskUpdate), tried twice.
      const save = () => base44.asServiceRole.entities.Task.update(fresh.id, {
        is_flight: true,
        ...(re.changed ? { reminder_schedule: re.schedule } : {}),
        ...(dropped.length ? { onesignal_notification_ids: (Array.isArray(fresh.onesignal_notification_ids) ? fresh.onesignal_notification_ids : []).filter((id: any) => !dropped.includes(String(id))) } : {}),
      });
      try { await save(); } catch (_) { await new Promise((r) => setTimeout(r, 1500)); await save(); }
      t.is_flight = true;
      if (re.changed) {
        // The pushes of the reminders it replaced, so neither goes out beside
        // the new one. Then the copy in hand, so the event pass books the new
        // one this run; and the phone's alarm list for this task follows now
        // (nothing else sends it for a change to the reminder list alone).
        if (dropped.length) await cancelJustBooked(base44, dropped);
        t.reminder_schedule = re.schedule;
        out.replanned++;
        await pushPhoneAlarms({ ...fresh, is_flight: true, reminder_schedule: re.schedule }, userMap[fresh.created_by] || owner,
          { before: fresh, changedAt: Date.now(), source: 'cronRefillReminders' }).catch(() => {});
      }
      console.log(`✈️ [REFILL] ${fresh.id} is a flight${re.connection ? ' (a connection)' : ''}: ${re.changed ? re.why : `left as it is (${re.why})`}`);
    } catch (e) {
      // A flight read for the first time that could not be saved is not held
      // for another reading: that would read everyone's events made after it
      // again every hour for as long as it kept failing. It keeps the
      // reminders it has.
      console.error(`[REFILL] Could not put the flight ${t.id} right (it keeps its reminders as they are):`, e);
    }
  }
  if (out.unread || out.replanned) console.log(`✈️ [REFILL] Flights: ${out.unread} event(s) not read yet, ${out.read} read, ${out.found} flight(s) found, ${out.replanned} re-planned`);
  return out;
}

// ── Owner health check ──────────────────────────────────────────────────────
// Runs at the end of every refill (hourly): a few cheap questions about
// whether the app is working for real people, and a push to the owner's phone
// when the answer is no. Anna, Oct 9 2026, after an OpenAI billing lapse took
// every AI call down for five hours with nobody told, and two first-time
// users' captures went wrong with nothing flagging it: "we can't just let bugs
// get created like this." Each alert repeats at most every ALERT_COOLDOWN_MS
// while the problem lasts. A daily note goes out in the owner's 8 o'clock
// hour, and only when something was off in the last 24 hours. Her own
// accounts (README) are never "real users" here.
const OWNER_ALERT_EMAIL = 's2kap2chick@gmail.com'; // the owner's phone account
const OWNER_TZ = 'America/Chicago';
const OWNER_ACCOUNTS = new Set([
  'annanoelwenballew@gmail.com', 'annanoelbusinessemail@gmail.com', 's2kap2chick@gmail.com',
  'mediocreatbestdev@outlook.com', 'annanoelwenballew@outlook.com',
]);
// People Anna never wants to hear about again in these alerts (Anna, Nov 1
// 2026: "Can we stop mentioning wickeddevildriver666? You and the push
// notifications I get about errors won't let her go."). Left out of every
// check and note here, like her own accounts.
const NEVER_MENTION = new Set([
  'wickeddevildriver666@gmail.com',
]);
const ALERT_COOLDOWN_MS = 6 * 60 * 60 * 1000;
// Check 5's alert. The daily note reads it back to leave out what it told.
const CAPTURE_ALERT_TITLE = '⚠️ ADHDone: a capture never finished';
// A capture typed at atMs was inside check 5's look (15 minutes to 2 hours
// old) for an alert sent at any of these times: she was told about it then.
function captureWasAlerted(atMs: number, alertTimes: number[]): boolean {
  return alertTimes.some((t) => t >= atMs + 15 * 60 * 1000 && t <= atMs + 2 * 60 * 60 * 1000);
}
const H_HOUR = 60 * 60 * 1000;
const H_DAY = 24 * H_HOUR;

// ── Tracker reminders (Parking Lot entries they log to) ─────────────────────
const TRACKER_BOOK_AHEAD_MS = 26 * 60 * 60 * 1000;

function trackerMs(v: any): number {
  if (!v) return NaN;
  const s = String(v);
  return Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
}

// Their timezone's offset from UTC, in minutes, at an instant.
function trackerOffsetMin(ms: number, timeZone: string): number {
  const [y, mo, d] = localDateKey(new Date(ms), timeZone).split('-').map(Number);
  const local = Date.UTC(y, mo - 1, d) + localMinutesOfDay(new Date(ms), timeZone) * 60000;
  return Math.round((local - Math.floor(ms / 60000) * 60000) / 60000);
}

// The next reminder after `afterMs`, on their own clock. Weekly: `day` is 0
// (Sunday) to 6. Monthly: 1 to 31; a short month uses its last day. Same rule
// as nextTrackerAt in ParkingLot.jsx.
function trackerNextAt(remind: string, hhmm: string, day: any, afterMs: number, timeZone: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
  if (!m || !['daily', 'weekly', 'monthly'].includes(remind)) return null;
  const minutes = Number(m[1]) * 60 + Number(m[2]);
  const [y0, mo0, d0] = localDateKey(new Date(afterMs), timeZone).split('-').map(Number);
  for (let i = 0; i < 400; i++) {
    const date = new Date(Date.UTC(y0, mo0 - 1, d0 + i));
    const y = date.getUTCFullYear();
    const mo = date.getUTCMonth();
    const d = date.getUTCDate();
    if (remind === 'weekly' && date.getUTCDay() !== (Number(day) || 0)) continue;
    if (remind === 'monthly') {
      const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
      if (d !== Math.min(Math.max(1, Number(day) || 1), last)) continue;
    }
    // That wall-clock time in their timezone, as an instant.
    const asUtc = Date.UTC(y, mo, d, 0, minutes);
    let at = asUtc - trackerOffsetMin(asUtc, timeZone) * 60000;
    at = asUtc - trackerOffsetMin(at, timeZone) * 60000;
    if (at > afterMs) return at;
  }
  return null;
}

function localHourIn(tz: string, d: Date): number {
  try {
    return Number(new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(d));
  } catch (_) {
    return d.getUTCHours();
  }
}

// The reminder plan for one dated event, built the way the far-out pass builds
// it: generateReminderSchedule's reminders (drive-time "leave now", prep note,
// what they asked for), placed by buildEventReminderPlan around quiet hours.
// Entries come back PLANNED; the promotion loop books them. Throws on failure.
// Shared by the far-out pass and the owner-only { planEvent } repair (Nov 10 2026).
async function buildPlanFor(base44: any, task: any, owner: any): Promise<any[]> {
  const timeZone = owner && owner.timezone ? owner.timezone : null;
  // An all-day entry that came from their calendar: what it is decides
  // whether it speaks up at all (shared/calendarEntry.ts, Nov 12 2026). A day
  // off, a holiday, a payday or a private health-tracking entry gets no
  // reminder; their work hours for the day get the night-before heads-up
  // only. Anything they typed into the app, or gave a reminder instruction
  // for, is planned as before.
  const allDayImport = task.classification === 'event' && !task.event_time && !!task.google_event_id && !task.reminder_wish;
  // (asPerson: this owner's AI call, Claude or OpenAI by shared/claudeAi.ts.)
  const dayKind = allDayImport ? await asPerson(owner?.email || task.created_by, () => dayEntryKind(String(task.title || ''), String(task.notes || ''), 'cronRefillReminders')) : 'attend';
  // Kept on the entry: a day label (work hours, a day off, a holiday) leaves
  // Today on its own once its day is over (todayTasks.isOverDayLabel in the app).
  if (allDayImport && task.day_entry_kind !== dayKind) {
    await base44.asServiceRole.entities.Task.update(task.id, { day_entry_kind: dayKind }).catch(() => {});
    task.day_entry_kind = dayKind;
  }
  if (dayKind === 'none' || dayKind === 'private') return [];
  const res = await base44.asServiceRole.functions.invoke('generateReminderSchedule', {
    title: task.title,
    scheduledDateISO: task.next_reminder,
    urgency: task.urgency,
    dayOnly: !!task.day_only_task,
    // No clock time: the day before and the morning of (Oct 12 2026).
    noClockTime: !task.event_time,
    classification: task.classification || 'event',
    deadlineStyle: task.deadline_style,
    timezone: timeZone || undefined,
    // Same inputs the calendar import and quick capture pass, so a far-out
    // task at a real place gets the same drive-time "leave now" reminder.
    location: task.location || '',
    homeOrigin: getHomeOrigin(owner),
    // Measured from where they'll be (shared/leaveOrigin.ts, Nov 4 2026).
    ownerEmail: task.notification_recipient_email,
    taskId: task.id,
    avoidTolls: owner?.commute_avoid_tolls === true,
    reminderWish: task.reminder_wish || null,
    canRecord: owner?.notes_can_record === true,
    // An appointment with something to get ready first: the night before
    // asks for a prep note, or every reminder carries it (shared/prepNote.ts).
    prepWorthy: task.prep_worthy === true,
    prepNote: task.prep_note || '',
    prepThings: Array.isArray(task.prep_things) ? task.prep_things : [],
    // What the task says about being a flight (shared/flight.ts): null =
    // not read yet, and the planner reads it now.
    isFlight: typeof task.is_flight === 'boolean' ? task.is_flight : null,
  });
  const data = res?.data || res || {};
  // Whether it is a flight, as the planner read it (shared/flight.ts): the
  // caller saves it with the plan, so it is read once.
  if (typeof data.is_flight === 'boolean') task.is_flight = data.is_flight;
  const plan = buildEventReminderPlan({
    taskId: task.id,
    rawReminders: data.reminders || [],
    eventStartISO: task.next_reminder,
    title: task.title,
    // A calendar import with no event_time is an all-day item (9 AM anchor).
    isAllDay: !!task.day_only_task || (!task.event_time && task.classification === 'event'),
    isEvent: task.classification === 'event',
    timeZone,
    // Nothing the app picked lands in their quiet hours; the start itself,
    // when it's a time they set, may (RULES.md §9 Q4).
    quiet: task.quiet_hours_exempt === true ? undefined : resolveQuietHours(owner),
    startIsTheirs: isTimeTheySet(task, new Date(task.next_reminder).getTime(), userTimeZone(owner)),
  });
  return dayKind === 'shift' ? plan.filter((e: any) => /night before/i.test(String(e?.label || ''))) : plan;
}

// Captures that were typed but never became a task: a 'captureClaimed' whose
// last part was never made (see below) within 15 minutes, and not claimed
// again since (a resume shows up as a later claim of the same text).
async function stalledCaptures(base44: any, sinceMs: number, nowMs: number): Promise<{ email: string; text: string; atMs: number }[]> {
  const rows = await filterAll(base44.asServiceRole.entities.CaptureTrace, { created_date: { $gte: new Date(sinceMs).toISOString() } });
  const sorted = rows.slice().sort((a: any, b: any) => String(a.created_date).localeCompare(String(b.created_date)));
  const out: { email: string; text: string; atMs: number }[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const r = sorted[i];
    if (r.step !== 'captureClaimed') continue;
    let detail: any = {};
    try { detail = JSON.parse(r.detail || '{}'); } catch (_) { /* plain text */ }
    const text = String(detail.text || '');
    const atMs = Date.parse(String(r.created_date).endsWith('Z') ? r.created_date : `${r.created_date}Z`) || 0;
    if (!atMs || nowMs - atMs < 15 * 60 * 1000) continue; // still in progress
    const later = sorted.slice(i + 1).filter((x: any) => x.user_email === r.user_email);
    const soonAfter = (x: any) => (Date.parse(String(x.created_date).endsWith('Z') ? x.created_date : `${x.created_date}Z`) || 0) - atMs < 15 * 60 * 1000;
    // How many parts the capture was split into (one when it never said).
    let partCount = 1;
    const split = later.find((x: any) => x.step === 'splitResult' && soonAfter(x));
    try { partCount = Math.max(1, Number(JSON.parse(split?.detail || '{}').count) || 1); } catch (_) { /* one */ }
    const finishedStep = later.some((x: any) => soonAfter(x) && (x.step === 'mainCreate' || x.step === 'captureAlreadyCreated' || x.step === 'captureServerDone'));
    const claimedAgain = later.some((x: any) => x.step === 'captureClaimed' && String(x.detail || '').includes(text.slice(0, 40)));
    if (claimedAgain) continue;
    // One part: any "made" step is the whole capture made. Several parts:
    // the first part being made says nothing about the last (Oct 14 2026:
    // four appointments, two made, two left) — that is settled below.
    if (finishedStep && partCount === 1) continue;
    // Made under the app's id — by the app (a part made through a question
    // never logs a step), or by the server when the app went off screen
    // (TaskCaptureProcessor, since Oct 13 2026; the app may never have said
    // so). Since Oct 14 2026 each part carries its own id, <capture>#<part>:
    // the last part made means the capture finished.
    const captureId = String(detail.id || '');
    if (captureId) {
      // Several parts: the last part's own id, or the whole capture under the
      // app's id (handed over before it was split; the server split it).
      const ids = partCount > 1 ? [`${captureId}#${partCount - 1}`, captureId] : [captureId, `${captureId}#0`];
      let made = false;
      for (const id of ids) {
        const [tasks, ideas] = await Promise.all([
          base44.asServiceRole.entities.Task.filter({ capture_id: id }).catch(() => []),
          base44.asServiceRole.entities.ParkingLotIdea.filter({ capture_id: id }).catch(() => []),
        ]);
        if ((tasks || []).length || (ideas || []).length) { made = true; break; }
      }
      if (made) continue;
    } else if (finishedStep) {
      continue; // an older app with no capture id: the step is all there is
    }
    out.push({ email: r.user_email, text, atMs });
  }
  return out;
}

// THE FACTS ABOUT A DEPARTURE (Anna, Nov 16 2026: "We really need to figure
// out the reasons people leave. We cant keep making bad guesses", and yes to
// "facts in the phone stopped alert"). The alert said "this reads as an
// uninstall" and nothing about the person's last days, so every departure
// started a round of guessing. This is a second alert beside it, told once
// per departure, made only of things on record: how long they used the app
// and how much, their last time in it screen by screen (the popups that came
// up are there once the web app's popup log is published), what had gone out
// in the 24 hours before, and the first push that bounced afterwards, read
// from OneSignal's own list (a silent push bounces too, and those are not in
// the send ledger). A bounce within 10 minutes of an app open is said to be
// what the known push sign-up fault looks like as well (PushHealthWorker's
// notes: a sign-up that died as the app opened from a reminder), because it
// is NOT proof of an uninstall: Anna, of one that bounced a minute after the
// app was closed, "seems suspicious". No AI call. No task titles.
async function departureFacts(base44: any, u: any, lastMs: number, nowMs: number): Promise<string> {
  const email = String(u?.email || '').toLowerCase();
  if (!email || !Number.isFinite(lastMs)) return '';
  const tz = userTimeZone(u);
  const clock = (t: number) => {
    try { return new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(t)); } catch (_) { return new Date(t).toISOString(); }
  };
  const at = (v: any) => { if (!v) return NaN; const x = String(v); return Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(x) ? x : `${x}Z`); };
  const DAY = 24 * 60 * 60 * 1000;
  const parts: string[] = [];
  let dayBefore = '';
  // How long, and how much.
  try {
    const joined = at(u.signed_up_at || u.created_date);
    const tasks = await base44.asServiceRole.entities.Task.filter({ created_by: u.email }, '-created_date', 500).catch(() => []);
    const mine = (tasks || []).filter((t: any) => !t.parent_task_id);
    const done = mine.filter((t: any) => t.status === 'completed').length;
    const opens = await base44.asServiceRole.entities.AppEvent.filter({ user_email: email, event: 'session_start' }, '-created_date', 500).catch(() => []);
    const days = Number.isFinite(joined) ? Math.max(1, Math.ceil((lastMs - joined) / DAY)) : 0;
    const n = (opens || []).length;
    parts.push(`${days ? `Used it over ${days} day${days === 1 ? '' : 's'}` : 'Used it'}, ${n}${n >= 500 ? '+' : ''} open${n === 1 ? '' : 's'}, finished ${done} of ${mine.length} task${mine.length === 1 ? '' : 's'}`);
  } catch (_) { /* a fact that can't be read is left out */ }
  // Their last time in the app, screen by screen.
  try {
    const rows = await base44.asServiceRole.entities.AppEvent.filter({ user_email: email, created_date: { $gte: new Date(lastMs - 40 * 60 * 1000).toISOString() } }, 'created_date', 300).catch(() => []);
    const evs = (rows || []).map((r: any) => ({ e: String(r?.event || ''), t: at(r?.created_date), page: String(r?.page || ''), seconds: Number(r?.seconds) || 0, name: String(r?.props?.name || '') }))
      .filter((r: any) => Number.isFinite(r.t) && r.t <= lastMs + 10 * 60 * 1000).sort((a: any, b: any) => a.t - b.t);
    let startAt = NaN;
    for (const r of evs) if (r.e === 'session_start') startAt = r.t;
    const ses = Number.isFinite(startAt) ? evs.filter((r: any) => r.t >= startAt - 2000) : evs;
    const pages: string[] = [];
    for (const r of ses) {
      if (r.e !== 'page_view' || !r.page) continue;
      const pg = r.page.replace(/^\//, '').toLowerCase() || 'home';
      const nice = pg === 'tasknotification' ? 'reminder page' : pg;
      if (pages[pages.length - 1] !== nice) pages.push(nice);
    }
    const secs = ses.filter((r: any) => r.e === 'session_end').reduce((n: number, r: any) => n + r.seconds, 0);
    const popups = ses.filter((r: any) => r.e === 'popup_shown' && r.name).map((r: any) => r.name);
    const ads = ses.filter((r: any) => r.e === 'ad_shown').length;
    const errs = ses.filter((r: any) => r.e === 'app_error').length;
    parts.push(`Last in the app ${clock(lastMs)}${secs ? ` for ${secs < 90 ? `${secs} sec` : `${Math.round(secs / 60)} min`}` : ''}${pages.length ? ` (${pages.slice(0, 6).join(' > ')})` : ''}${popups.length ? `, popups: ${popups.slice(0, 3).join(', ')}` : ''}${ads ? `, ${ads} ad${ads === 1 ? '' : 's'}` : ''}${errs ? `, ${errs} error${errs === 1 ? '' : 's'}` : ''}`);
  } catch (_) { /* left out */ }
  // The first push that bounced after it, and what had gone out in the 24
  // hours before it, both from OneSignal's own list (newest first; stops a
  // day before their last open, 20 pages at most). Not from the send ledger:
  // it keeps 3 days and has no silent pushes, and its count for someone whose
  // last open was 3 days back came out short (2 where OneSignal had 5).
  try {
    const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
    const key = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
    if (appId && key) {
      const rows: { t: number; ok: boolean; type: string }[] = [];
      let offset = 0;
      let reached = false;
      for (let pageNo = 0; pageNo < 20; pageNo++) {
        const res = await fetch(`https://onesignal.com/api/v1/notifications?app_id=${appId}&limit=50&offset=${offset}`, { headers: { Authorization: `Basic ${key}` } });
        if (!res.ok) break;
        const json: any = await res.json();
        const batch = json?.notifications || [];
        let oldest = Infinity;
        for (const n of batch) {
          const t = Number(n?.send_after || n?.queued_at || 0) * 1000;
          if (t && t < oldest) oldest = t;
          if (!t || t < lastMs - DAY || n?.canceled || !n?.completed_at) continue;
          const targets = [...(n?.include_external_user_ids || []), ...(n?.include_aliases?.external_id || [])].map((x: any) => String(x).toLowerCase());
          if (targets.includes(email)) rows.push({ t, ok: Number(n?.successful) > 0, type: String(n?.data?.type || (n?.headings?.en ? 'visible' : 'silent')) });
        }
        offset += 50;
        if (!batch.length || oldest < lastMs - DAY) { reached = true; break; }
        await new Promise((r) => setTimeout(r, 300));
      }
      rows.sort((a, b) => a.t - b.t);
      if (reached) {
        const before = rows.filter((r) => r.ok && r.type !== 'silent' && r.t <= lastMs + 60 * 1000);
        const smart = before.filter((r) => r.type === 'smart_nudge').length;
        dayBefore = `${before.length} push${before.length === 1 ? '' : 'es'} reached them in the 24 hours before, ${smart} from Smart Reminders`;
      }
      const firstBad = rows.find((r) => !r.ok && r.t >= lastMs - 60 * 1000);
      if (firstBad) {
        const between = rows.filter((r) => r.ok && r.t > lastMs + 2 * 60 * 1000 && r.t < firstBad.t).length;
        const gap = Math.max(0, Math.round((firstBad.t - lastMs) / 60000));
        const span = gap < 90 ? `${gap} min` : `${Math.round(gap / 6) / 10} hours`;
        parts.push(`First bounce ${clock(firstBad.t)}, ${span} after that open${between ? `, ${between} delivered in between` : ', nothing delivered in between'}`);
        if (gap <= 10) parts.push('A bounce that close to an open is also how the known push sign-up fault looks, so this is not proof of an uninstall');
      }
    }
  } catch (_) { /* left out */ }
  if (dayBefore) parts.push(dayBefore);
  const seen = at(u.phone_seen_at);
  if (Number.isFinite(seen) && nowMs - seen >= 12 * 60 * 60 * 1000) {
    parts.push(`Phone check-ins missed since ${clock(seen)}: ${Math.floor((nowMs - seen) / (12 * 60 * 60 * 1000))}`);
  }
  return parts.length ? `${parts.join('. ')}. (their time) ${u.email}` : '';
}

async function sentToOwner(base44: any, kind: string, title: string | null, sinceMs: number): Promise<boolean> {
  const rows = await filterAll(base44.asServiceRole.entities.NotificationLedger, {
    user_email: OWNER_ALERT_EMAIL, kind, send_at: { $gte: new Date(sinceMs).toISOString() },
  });
  return rows.some((r: any) => title === null || r.title === title);
}

async function pushOwner(base44: any, kind: string, title: string, body: string): Promise<void> {
  const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
  const key = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
  if (!appId || !key) return;
  const res = await fetch('https://onesignal.com/api/v1/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8', Authorization: `Basic ${key}` },
    body: JSON.stringify({
      app_id: appId,
      include_external_user_ids: [OWNER_ALERT_EMAIL],
      channel_for_external_user_ids: 'push',
      headings: { en: title },
      contents: { en: body },
      priority: 10,
      data: { screen: '/Home', type: kind },
    }),
  });
  const j: any = await res.json().catch(() => ({}));
  if (res.ok && !j.errors) {
    await ledgerRecord(base44, { email: OWNER_ALERT_EMAIL, kind, source: 'cronRefillReminders', notificationId: j.id, title });
  } else {
    console.error('[HEALTH] owner push failed:', JSON.stringify(j).slice(0, 200));
  }
}

// Does any phone signed in to this account still take pushes? OneSignal's
// user record by external id (the email every sender targets): true when a
// push subscription is on, false when every one is off (notification_types
// -10: uninstalled, or notifications turned off on the phone), null when
// OneSignal can't say (never heard of them, or the lookup failed). The same
// lookup the owner's myPushStatus makes.
async function phoneTakesPushes(email: string): Promise<boolean | null> {
  const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
  const key = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
  if (!appId || !key || !email) return null;
  try {
    const res = await fetch(`https://api.onesignal.com/apps/${appId}/users/by/external_id/${encodeURIComponent(email)}`, {
      headers: { Authorization: `Basic ${key}` },
    });
    if (!res.ok) return null;
    const body: any = await res.json().catch(() => null);
    const subs = Array.isArray(body?.subscriptions) ? body.subscriptions : [];
    const push = subs.filter((s: any) => typeof s?.type === 'string' && s.type.endsWith('Push'));
    if (!push.length) return null;
    return push.some((s: any) => s.enabled === true);
  } catch (e) {
    console.error(`[HEALTH] OneSignal lookup failed for ${email}:`, (e as any)?.message || e);
    return null;
  }
}

// Did this OneSignal push actually go out? A booking that was cancelled (many
// cancel paths leave the ledger row) or that OneSignal can't find never did.
// null when OneSignal can't say: the caller then says nothing.
async function pushWentOut(notificationId: any): Promise<boolean | null> {
  const id = String(notificationId || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
  const key = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
  if (!appId || !key) return null;
  try {
    const res = await fetch(`https://onesignal.com/api/v1/notifications/${id}?app_id=${appId}`, {
      headers: { Authorization: `Basic ${key}` },
    });
    if (res.status === 404) return false;
    if (!res.ok) return null;
    const j: any = await res.json().catch(() => null);
    if (!j) return null;
    if (j.canceled === true) return false;
    return true;
  } catch (_) {
    return null;
  }
}

async function ownerHealthCheck(base44: any, ctx: { allUsers: any[]; allTasks: any[]; now: Date; dryRun?: boolean; mistakeHours?: number }): Promise<any> {
  const { allUsers, allTasks, now } = ctx;
  const nowMs = now.getTime();
  // sinceMs: told once since then (checks 9-11, about one person), instead of
  // again every ALERT_COOLDOWN_MS.
  // mark: written to owner_alert_marks once this alert has gone out.
  const problems: { title: string; body: string; sinceMs?: number; mark?: { key: string; value: string } }[] = [];
  const realUser = (email: string) => !!email && !OWNER_ACCOUNTS.has(email) && !NEVER_MENTION.has(String(email).toLowerCase());
  const msOf = (v: any) => {
    const s = String(v || '');
    return s ? Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`) : NaN;
  };
  // Someone whose phone stopped taking pushes after their last open has
  // uninstalled (or shut the app's notifications off). They're told about
  // ONCE, in check 11, and left out of everything else here: their alarms
  // can't ring, their plans can't be stuck and their quiet hours don't matter
  // until they're back (Anna, Oct 27 2026: "if we know someone uninstalled, I
  // don't want to keep getting reminders about it").
  //
  // The Android app's own background check (PushHealthWorker, builds after 47)
  // reports in after every Play Store update, every restart and every 12 hours
  // (User.phone_seen_at, phone_push_state), with the app unopened. So:
  // - pushFixed: that check signed the phone up again and OneSignal's server
  //   said "subscribed" after the "not subscribed" answer: not gone any more.
  // - stillInstalled: a check-in AFTER OneSignal said no, or a check-in since
  //   their last open in which the phone itself saw its sign-up off, proves
  //   the app is on the phone with its pushes broken: not an uninstall (Anna,
  //   Nov 6 2026: "So how many of these people just have broken
  //   notifications? Because that in itself is not okay.").
  //   HOW IT WENT WRONG (Nov 12 2026): until then any check-in in the last 36
  //   hours counted, whichever came first. Jordan's phone checked in at 1:52
  //   PM with its pushes working, the 4:00 PM reminder was accepted and the
  //   6:09 PM nudge was turned away: OneSignal's own picture of an uninstall
  //   in between (it only learns of one from the pushes sent after it: the
  //   first is accepted, a later one refused; documentation.onesignal.com
  //   /docs/en/subscriptions). The alert said "pushes are broken (app still
  //   installed)" on the strength of the 1:52 check-in, and
  //   suspected_uninstall stayed false for 36 hours. A check-in from BEFORE
  //   the pushes died says nothing about now. So: no check-in since = reads
  //   as an uninstall (Anna: "treat it as an uninstall"), told with when the
  //   phone last checked in; if the app is still there, its next 12-hour
  //   check-in signs up again (pushFixed) and she is told the pushes are back.
  const pushFixed = (u: any) => {
    const ps = u?.phone_push_state;
    return ps?.server_enabled === true && msOf(ps?.at) > msOf(u?.push_unreachable_at);
  };
  // When the first notification sent to this person after sinceMs (their
  // last refused one) actually went through, or NaN while none has: OneSignal
  // counted it successful and none failed. One sent before the phone signed
  // up again is never sent at all (no one subscribed), so it is passed over;
  // one that failed ends the look ("pushes are back", check 11, Nov 27 2026).
  // Read-only: a lookup at OneSignal per notification, at most 6.
  const wentThroughSince = async (u: any, sinceMs: number): Promise<number> => {
    try {
      const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
      const key = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
      if (!appId || !key || !Number.isFinite(sinceMs)) return NaN;
      const rows = (await filterAll(base44.asServiceRole.entities.NotificationLedger, {
        user_email: String(u.email),
        send_at: { $gt: new Date(sinceMs).toISOString(), $lte: new Date(nowMs - 10 * 60 * 1000).toISOString() },
      })).filter((r: any) => r.notification_id && !String(r.kind || '').startsWith('owner_'))
        .sort((a: any, b: any) => msOf(a.send_at) - msOf(b.send_at)).slice(0, 6);
      for (const r of rows) {
        const res = await fetch(`https://onesignal.com/api/v1/notifications/${r.notification_id}?app_id=${appId}`, { headers: { Authorization: `Basic ${key}` } });
        const n: any = await res.json().catch(() => ({}));
        if (!res.ok || n.canceled) continue;
        if ((n.failed || 0) > 0 || (n.errored || 0) > 0) return NaN;
        if ((n.successful || 0) > 0) return msOf(r.send_at);
      }
    } catch (e) {
      console.error('[HEALTH] could not check whether a push went through:', e);
    }
    return NaN;
  };
  const gone = (u: any) => {
    const lastMs = msOf(u?.last_active_at);
    const goneMs = msOf(u?.push_unreachable_at);
    return Number.isFinite(goneMs) && (!Number.isFinite(lastMs) || goneMs > lastMs) && !pushFixed(u);
  };
  // stillInstalled (the rule above). Either proof only stands while the
  // check-ins keep coming: 36 hours with none (three in a row missed) and the
  // app is no longer known to be there.
  const stillInstalled = (u: any) => {
    const seenMs = msOf(u?.phone_seen_at);
    if (!Number.isFinite(seenMs) || nowMs - seenMs >= 36 * H_HOUR) return false;
    if (seenMs > msOf(u?.push_unreachable_at)) return true;
    // The phone's own look, since they were last in the app, found its
    // sign-up off: the app was there, broken, when it looked.
    const ps = u?.phone_push_state;
    const lookMs = msOf(ps?.at);
    const lastMs = msOf(u?.last_active_at);
    return ps?.server_enabled === false && Number.isFinite(lookMs) && (!Number.isFinite(lastMs) || lookMs > lastMs);
  };
  const activeLately = (u: any) => !gone(u) && nowMs - (Date.parse(u?.last_active_at || '') || 0) < 7 * H_DAY;
  // SMART REMINDERS DONE FOR TODAY BY RULE: someone with no sign of them in
  // 3 days who has had today's 6 Smart Reminders (A DAILY CEILING AFTER THREE
  // DAYS AWAY, shared/awayCeiling.ts; Anna, Nov 25 2026: "Fix"), someone not
  // seen since the day they joined who has had today's one (ONE A DAY FOR
  // SOMEONE NOT BACK SINCE THEIR FIRST DAY, same file and day: "uh well fix
  // that"), or someone on one a day whose one has gone out. cronSmartTaskNudge
  // plans and sends nothing more for them until their next day, by design. So
  // a task it held back is not reported as missed (checks 8 and 8b), and a
  // plan left out of date meanwhile is not "the planner failing" (check 2).
  // Signs of them are read the way the week-away pause reads them, erring
  // toward "around" (any non-active task of theirs changed in the last 3 days
  // counts as one), so a real miss for someone who is around is still
  // reported. A failed read reports as before.
  const smartDoneCache = new Map<string, boolean>();
  const smartDoneForToday = async (u: any): Promise<boolean> => {
    const email = u?.email;
    if (!email) return false;
    if (smartDoneCache.has(email)) return smartDoneCache.get(email) === true;
    let done = false;
    try {
      const tz = userTimeZone(u);
      const dayOf = (ms: number) => theirDayKeyFor(u, new Date(ms), tz);
      const sent = smartSentOn(u.smart_nudge_sent_log, dayOf, dayOf(nowMs));
      const joinedMs = msOf(u.signed_up_at || u.created_date);
      if (u.smart_nudge_one_a_day === true) {
        done = sent >= 1;
      } else if (sent >= 1) {
        let fromMs = msOf(u.last_active_at || u.signed_up_at || u.created_date);
        const sign = (ms: number) => {
          if (Number.isFinite(ms) && ms <= nowMs + H_HOUR && !(fromMs >= ms)) fromMs = ms;
        };
        for (const t of ctx.allTasks || []) {
          if (t?.created_by !== email) continue;
          const c = t.last_alarm_choice;
          if (c && c.choice !== 'ignored') sign(msOf(c.at));
          if (t.capture_id) sign(msOf(t.created_date));
        }
        const capNow = awayCeilingFor(fromMs, nowMs, joinedMs, dayOf);
        if (capNow !== null && sent >= capNow) {
          const since = new Date(Math.min(nowMs - AWAY_CEILING_AFTER_MS, Number.isFinite(joinedMs) ? joinedMs : Infinity)).toISOString();
          const [changed, ideas] = await Promise.all([
            base44.asServiceRole.entities.Task.filter({ created_by: email, status: { $ne: 'active' }, updated_date: { $gte: since } }, '-updated_date', 1),
            base44.asServiceRole.entities.ParkingLotIdea.filter({ created_by: email, created_date: { $gte: since } }, '-created_date', 20),
          ]);
          for (const t of changed || []) sign(msOf(t?.updated_date));
          for (const i of ideas || []) if (i?.capture_id) sign(msOf(i.created_date));
          const cap = awayCeilingFor(fromMs, nowMs, joinedMs, dayOf);
          done = cap !== null && sent >= cap;
        }
      }
    } catch (e) {
      console.error(`[HEALTH] Could not tell whether Smart Reminders is done for today for ${email}:`, e);
      done = false;
    }
    smartDoneCache.set(email, done);
    return done;
  };
  const userByEmail: Record<string, any> = {};
  for (const u of allUsers) if (u?.email) userByEmail[u.email] = u;
  // What Anna has already been told about one person, kept on her own owner
  // record (User.owner_alert_marks) rather than worked out from the send
  // ledger: ledger rows are pruned after a few days, which is how Michelle's
  // uninstall (alerted Sat Oct 25) came again Wed Oct 28 at noon, and why
  // Chad's alarms came Mon, Tue twice and Wed (Anna, Oct 28 2026: "I don't
  // know what to pay attention to since you're constantly sending me these").
  //   gone:<email>   = the last_active_at the uninstall alert was sent for
  //   alarms:<email> = when the unanswered-alarms alert last went out (7 days)
  const ownerRec = userByEmail[OWNER_ALERT_EMAIL];
  const marks: Record<string, string> = { ...((ownerRec?.owner_alert_marks && typeof ownerRec.owner_alert_marks === 'object') ? ownerRec.owner_alert_marks : {}) };
  const ALARM_ALERT_REST_MS = 7 * H_DAY;
  // Check 8's "come back to it tonight" waits (due8wait:<email>:<taskId> =
  // "<their date>|<promised time>"), saved with the other marks.
  let marksDirty = false;
  // When the full check last ran: the hourly gate before the call reads it.
  if (!ctx.dryRun) { marks.health_ran_at = new Date(nowMs).toISOString(); marksDirty = true; }

  // 1. Can the app reach OpenAI? One tiny completion. A 429 here is the "no
  //    credits" that silently broke every AI feature on Oct 8 2026.
  //    Nov 20 2026, two changes after Nov 19: at 9:45 AM one answer of "500,
  //    the server had an error" (a hiccup on OpenAI's side; everything worked
  //    a moment later) sent "AI calls are failing", and since every alert
  //    rests 6 hours by its TITLE, the same title was held back when the
  //    credits really ran out at about 1:10 PM: Anna was not told until
  //    4:00 PM. So (a) an answer that isn't about the account gets a second
  //    try a few seconds later, and only two failures in a row are told;
  //    (b) "out of credits" has a title of its own, so no other alert can
  //    rest it.
  {
    const ping = async (): Promise<{ status: number; msg: string } | null> => {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}` },
          // gpt-6-luna, the cheaper model: this only proves the key and its credit
          // work, which is the same for every model (Anna, Oct 18 2026: "switch whatever wont be negatively affected to the cheaper one").
          // Room for its thinking: a cut-off answer is still a 200.
          body: JSON.stringify({ model: 'gpt-6-luna', reasoning_effort: 'low', max_completion_tokens: 200, messages: [{ role: 'user', content: 'ok' }] }),
        });
        if (res.ok) return null;
        const err: any = await res.json().catch(() => ({}));
        return { status: res.status, msg: String(err?.error?.message || res.statusText || '').slice(0, 140) };
      } catch (e) {
        return { status: 0, msg: String((e as any)?.message || e).slice(0, 120) };
      }
    };
    const noCredit = (b: { status: number; msg: string }) => b.status === 429 && /credit|quota|billing/i.test(b.msg);
    // The account itself is the problem (no credits, a key that is refused):
    // a second try would say the same thing.
    const aboutAccount = (b: { status: number; msg: string }) => noCredit(b) || b.status === 401 || b.status === 403;
    let bad = await ping();
    let tries = 1;
    if (bad && !aboutAccount(bad)) {
      await new Promise((r) => setTimeout(r, 5000));
      bad = await ping();
      tries = 2;
    }
    if (bad) {
      problems.push(noCredit(bad)
        ? { title: '🚨 ADHDone: OpenAI is out of credits', body: `OpenAI answered 429. ${bad.msg} Every AI feature is stopped for everyone until credits are added: Smart Reminders, task parsing and steps.` }
        : {
          title: '🚨 ADHDone: AI calls are failing',
          body: bad.status
            ? `OpenAI answered ${bad.status}${tries === 2 ? ' twice in a row' : ''}. ${bad.msg} Smart Reminders, task parsing and steps are down until this is fixed.`
            : `OpenAI could not be reached${tries === 2 ? ', twice in a row' : ''}: ${bad.msg}`,
        });
    }
  }

  lap('health: OpenAI check done');
  // 1b. Is Smart Reminders running at all? It runs every 10 minutes and marks
  //     the owner's editor account when it finishes (smart_nudge_cron_ran_at).
  //     Oct 16 2026: Base44 failed to start the 9:49 AM run and then started
  //     none until 12:09 PM, while the workflow read "active" with no failures
  //     and every other scheduled job kept going. The only alert was check 2
  //     naming the one person whose plan went stale first. No mark yet (before
  //     the first run that writes one): nothing to compare.
  let nudgeStopped = false;
  {
    const ranMs = Date.parse(userByEmail['annanoelwenballew@gmail.com']?.smart_nudge_cron_ran_at || '');
    if (Number.isFinite(ranMs) && nowMs - ranMs > 40 * 60 * 1000) {
      nudgeStopped = true;
      const when = new Intl.DateTimeFormat('en-US', { timeZone: OWNER_TZ, hour: 'numeric', minute: '2-digit' }).format(new Date(ranMs));
      problems.push({ title: '🚨 ADHDone: Smart Reminders stopped running', body: `Its last run finished at ${when} (${Math.round((nowMs - ranMs) / 60000)} minutes ago); it should run every 10 minutes. Nobody is getting Smart Reminders until it runs again.` });
    }
  }

  // 2. Smart Reminders plans marked out of date for over 90 minutes in the
  //    person's daytime: the planner is failing on them run after run, and
  //    nothing else notices (Anna's own plan sat like this for five hours).
  // Only people the planner actually visits: a real user with open tasks OF
  // THE KIND IT PLANS (cronSmartTaskNudge's isSmartNudgeTask: not a birthday,
  // not an event, not a rhythm the refill sends). The planner loops over
  // people with such tasks and nobody else, so a flag left on an account
  // whose only open item is an event is never cleared — and never a failure.
  // Nov 6 2026, 9:45 AM: Chad's morning medication was checked off at 8:08,
  // its flag set at 8:01 by the alarm ringing out, and his one other open
  // item is a December appointment; "the planner is failing on them every
  // run" went to Anna's phone when the planner had simply never looked.
  // The owner's editor account has sat "out of date" since September with no
  // tasks to plan — the first run alerted on it (Oct 9 2026, 12:21 PM).
  const openTasksOf: Record<string, number> = {};
  for (const t of allTasks) {
    if (t.status !== 'active' || t.parent_task_id || t.silenced) continue;
    if (t.classification === 'birthday' || t.classification === 'event' || t.birthday_person) continue;
    if (t.reminder_interval && t.reminder_interval !== 'once' && intervalMsMap[t.reminder_interval as keyof typeof intervalMsMap]) continue;
    const e = t.notification_recipient_email || t.created_by;
    if (e) openTasksOf[e] = (openTasksOf[e] || 0) + 1;
  }
  const stuckPlans: string[] = [];
  for (const u of allUsers) {
    if (!u?.email || !realUser(u.email) || !openTasksOf[u.email] || !activeLately(u)) continue;
    // Nor an account the planner skips by rule (cronSmartTaskNudge): the
    // phone doesn't allow ADHDone's notifications, or no phone has ever
    // opened it. Nothing is planned for them, so their flag is never cleared,
    // and nothing is failing. Nov 13 2026: Misty joined at 8:09 AM her time,
    // asked for a reminder "later today", and her phone never allowed
    // notifications; 90 minutes later Anna was told "the planner is failing on
    // them every run". Check 11 says what is really wrong with such an
    // account.
    if (u.alarm_permissions?.notifications === false || (!u.app_platform && !u.app_build)) continue;
    // Nor one whose Smart Reminders are paused by rule (cronSmartTaskNudge:
    // a week with no sign of them, or reminders that were not helping).
    // Nothing is planned while paused, so the flag stays up and nothing is
    // failing. Dec 7 2026: a calendar import on a paused account's phone
    // marked its plan out of date, and Anna was told it was not re-planning.
    if (u.smart_nudge_paused_at) continue;
    const h = localHourIn(u.timezone || OWNER_TZ, now);
    if (h < 9 || h >= 22) continue;
    const dirtyAt = Date.parse(u.smart_nudge_dirty_at || '') || 0;
    if (u.smart_nudge_schedule_dirty === true && dirtyAt && nowMs - dirtyAt > 90 * 60 * 1000 && !(await smartDoneForToday(u))) stuckPlans.push(u.email);
  }
  // When the whole run has stopped (1b), that is the reason; no second alert.
  if (stuckPlans.length && !nudgeStopped) {
    problems.push({ title: '⚠️ ADHDone: Smart Reminders not re-planning', body: `${stuckPlans.length} plan(s) have been out of date for over 90 minutes: ${stuckPlans.slice(0, 3).join(', ')}. The planner is failing on them every run.` });
  }

  // 3. Bookings the app never got to and the rescue pass above couldn't make
  //    either: the task still carries its booking marker, has no push, and
  //    its time is still ahead.
  //    NOT YET BOOKABLE (Nov 27 2026): OneSignal takes nothing more than ~30
  //    days ahead, so a task dated further out has nothing booked BY DESIGN:
  //    its reminders wait as planned entries (or for the far-out pass to
  //    write them), and the promotion loop books each one once it comes
  //    inside the window. A new user's Feb 14 2027 event, added at 8:57 PM
  //    with its three reminders planned, was reported at 9:32 PM as "never
  //    booked" (the app had also tried one lone booking for it, which
  //    OneSignal refused, so its booking marker stayed). Such a task is left
  //    out here; it is "never booked" only once it could have been.
  const notYetBookable = (t: any) => {
    const atMs = Date.parse(t.next_reminder || '');
    if (Number.isFinite(atMs) && atMs - nowMs > BOOKABLE_WINDOW_MS) return true;
    const plan = Array.isArray(t.reminder_schedule) ? t.reminder_schedule : [];
    return plan.length > 0 && plan.every((e: any) => !isBookedId(e?.notification_id) && !isBookableNow(e?.send_at, nowMs));
  };
  const stuckBookings = allTasks.filter((t: any) =>
    t.status === 'active' && !t.parent_task_id && t.reminder_scheduling_since &&
    nowMs - (Date.parse(t.reminder_scheduling_since) || nowMs) > 20 * 60 * 1000 &&
    !(t.onesignal_notification_ids || []).length &&
    t.next_reminder && Date.parse(t.next_reminder) > nowMs &&
    !notYetBookable(t) &&
    realUser(t.notification_recipient_email || t.created_by));
  if (stuckBookings.length) {
    const names = stuckBookings.slice(0, 3).map((t: any) => `"${String(t.title || '').slice(0, 30)}" (${t.notification_recipient_email || t.created_by})`).join(', ');
    problems.push({ title: '⚠️ ADHDone: reminders never booked', body: `${stuckBookings.length} task(s) have a time coming up and no reminder booked: ${names}.` });
  }

  lap('health: checks 1b-3 done');
  // 4. Pushes in the last hour that OneSignal couldn't deliver, to people who
  //    were in the app this week (an uninstalled phone fails forever and is
  //    not news). Up to 12 looked up.
  //    A failed push is the first sign of an uninstall (Liz, Nov 3 2026: her
  //    morning summary failed the day after she joined; OneSignal had every
  //    push subscription on her account off). So each one is followed by a
  //    look at the person's subscriptions (phoneTakesPushes), and when none
  //    is on, the account is marked: push_unreachable_at (so check 11 says
  //    "stopped taking notifications" and the rest of the app rests them) and
  //    suspected_uninstall. That one isn't repeated in the "not reaching"
  //    alert; check 11 covers it.
  const undelivered: string[] = [];
  try {
    const rows = await filterAll(base44.asServiceRole.entities.NotificationLedger, {
      send_at: { $gte: new Date(nowMs - H_HOUR).toISOString(), $lte: now.toISOString() },
    });
    const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
    const key = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
    const candidates = rows.filter((r: any) => r.notification_id && realUser(r.user_email) && activeLately(userByEmail[r.user_email]) && !String(r.kind || '').startsWith('owner_')).slice(0, 12);
    const looked = new Set<string>();
    for (const r of candidates) {
      const res = await fetch(`https://onesignal.com/api/v1/notifications/${r.notification_id}?app_id=${appId}`, { headers: { Authorization: `Basic ${key}` } });
      const n: any = await res.json().catch(() => ({}));
      if (!res.ok || n.canceled) continue;
      if (!((n.failed || 0) > 0 || (n.errored || 0) > 0)) continue;
      const u = userByEmail[r.user_email];
      let goneNow = false;
      if (u?.id && !looked.has(r.user_email)) {
        looked.add(r.user_email);
        const takes = ctx.dryRun ? null : await phoneTakesPushes(r.user_email);
        if (takes === false) {
          goneNow = true;
          const stamp = new Date(nowMs).toISOString();
          // A phone that has checked in SINCE its pushes died is still
          // installed: broken, not gone (judged with this stamp in place).
          u.push_unreachable_at = stamp;
          const uninstalled = !stillInstalled(u);
          u.suspected_uninstall = uninstalled;
          if (uninstalled) u.suspected_uninstall_at = stamp;
          try {
            await base44.asServiceRole.entities.User.update(u.id, { push_unreachable_at: stamp, suspected_uninstall: uninstalled, ...(uninstalled ? { suspected_uninstall_at: stamp } : {}) });
          } catch (e) {
            console.error(`[HEALTH] could not mark ${r.user_email} unreachable:`, e);
          }
        }
      } else if (u && gone(u)) {
        goneNow = true;
      }
      if (!goneNow) undelivered.push(`${r.user_email}: ${String(r.title || r.kind).slice(0, 36)}`);
    }
  } catch (e) {
    console.error('[HEALTH] delivery check failed:', e);
  }
  if (undelivered.length) {
    problems.push({ title: '⚠️ ADHDone: pushes not reaching phones', body: `${undelivered.length} push(es) in the last hour failed to deliver: ${undelivered.slice(0, 3).join('; ')}.` });
  }

  // 4b. suspected_uninstall kept in step with what's known (Anna, Nov 3 2026:
  //     "add a field to the user data that says suspected uninstall"): true
  //     while their phone stopped taking pushes after their last open (gone:
  //     set above, or by Smart Reminders when a nudge is refused), false again
  //     once they've opened the app since. One write per change, never on a
  //     preview.
  if (!ctx.dryRun) {
    for (const u of allUsers) {
      if (!u?.id || !u?.email) continue;
      const should = gone(u) && !stillInstalled(u);
      const is = u.suspected_uninstall === true;
      if (should === is) continue;
      try {
        await base44.asServiceRole.entities.User.update(u.id, should
          ? { suspected_uninstall: true, suspected_uninstall_at: u.push_unreachable_at || new Date(nowMs).toISOString() }
          : { suspected_uninstall: false });
        u.suspected_uninstall = should;
      } catch (e) {
        console.error(`[HEALTH] could not update suspected_uninstall for ${u.email}:`, e);
      }
    }
  }

  lap('health: checks 4-4b done');
  // 5. Captures typed in the last 2 hours that never became a task (the app
  //    closed before the capture finished). It resumes on their next open,
  //    but the person typed something and nothing happened.
  let stalled: { email: string; text: string; atMs: number }[] = [];
  try {
    stalled = (await stalledCaptures(base44, nowMs - 2 * H_HOUR, nowMs)).filter((s) => realUser(s.email));
  } catch (e) {
    console.error('[HEALTH] capture check failed:', e);
  }
  if (stalled.length) {
    problems.push({ title: CAPTURE_ALERT_TITLE, body: `${stalled.length} task(s) typed in the last 2 hours never got made: ${stalled.slice(0, 2).map((s) => `${s.email} "${s.text.slice(0, 40)}"`).join('; ')}.` });
  }

  // 6. Two pushes to one person inside the same minute (Anna, Oct 10 2026:
  //    a snooze return and a planned nudge rang together at 12:09). A
  //    phone-side snooze is invisible here, so this only catches the
  //    server's own collisions — still worth knowing about.
  // 7. A Smart Reminders nudge about a business that was closed when it went
  //    out (the hours are on the task; the planner should have read them).
  const sameMinute: string[] = [];
  const closedNudges: string[] = [];
  try {
    const hourRows = await filterAll(base44.asServiceRole.entities.NotificationLedger, {
      send_at: { $gte: new Date(nowMs - H_HOUR).toISOString(), $lte: now.toISOString() },
    });
    const byMinute: Record<string, any[]> = {};
    const taskById: Record<string, any> = {};
    for (const t of allTasks) taskById[t.id] = t;
    for (const r of hourRows) {
      if (!realUser(r.user_email) || String(r.kind || '').startsWith('owner_')) continue;
      const ms = Date.parse(r.send_at || '');
      if (!Number.isFinite(ms)) continue;
      const k = `${r.user_email}|${Math.floor(ms / 60000)}`;
      (byMinute[k] ||= []).push(r);
      const task = r.task_id ? taskById[r.task_id] : null;
      if (r.kind === 'smart_nudge' && task?.business_hours) {
        const line = businessHoursLine(task.business_hours, ms);
        // Where the matched place is (city, state), so a far-away match shows
        // at a glance, and today's hours whole (Oct 30 2026: cut at 70
        // characters, "7:00 PM" read "7:00 .").
        const where = String(task.business_hours.address || '').split(',').slice(-3, -1).map((s: string) => s.trim()).join(', ');
        const shortLine = line.split('; tomorrow')[0].replace(/^([^:]+):/, where ? `$1 (${where}):` : '$1:');
        if (/CLOSED right now/.test(line)) closedNudges.push(`${r.user_email}: "${String(r.title || '').slice(0, 30)}" — ${shortLine}`);
      }
    }
    // Nov 10 2026: a user set two tasks for 4 PM, and both went out at 4:00
    // as asked.
    // That's two times they set, not the server colliding with itself, so a
    // minute where every push is a different task's time they set isn't
    // counted (the same task twice in a minute still is).
    const theirTimeRow = (r: any, ms: number) => {
      const t = r.task_id ? taskById[r.task_id] : null;
      if (!t) return false;
      const tz = userTimeZone(userByEmail[r.user_email]);
      return isTimeTheySet(t, ms, tz)
        || (Array.isArray(t.reminder_schedule) && t.reminder_schedule.some((e: any) => e?.their_time === true
          && (e.notification_id === r.notification_id || Math.abs(msOf(e.send_at) - ms) < 60 * 1000)));
    };
    const pairs = Object.values(byMinute).filter((list) => list.length >= 2);
    const missingIds = [...new Set(pairs.flat().map((r: any) => r.task_id).filter((id: any) => id && !taskById[id]))] as string[];
    for (let i = 0; i < missingIds.length; i += 50) {
      const got = await base44.asServiceRole.entities.Task.filter({ id: { $in: missingIds.slice(i, i + 50) } }).catch(() => []);
      for (const t of got || []) if (t?.id) taskById[t.id] = t;
    }
    for (const [k, list] of Object.entries(byMinute)) {
      if (list.length < 2) continue;
      const taskIds = list.map((r: any) => r.task_id);
      const allDifferent = taskIds.every((id: any) => id) && new Set(taskIds).size === list.length;
      // Nov 13 2026: an event's own reminders tied to its start (the hour
      // before, leave now, at the time: ledger kind 'event_reminder'; its
      // night-before and morning-of are 'task_checkin' and are spaced) count
      // the same way. Julianna's phone calendar has two entries that both
      // run 9:00 to 10:00 AM on Nov 13, so each one's "in about an hour"
      // went out at 8:00: the send ledger never moves a reminder tied to an
      // event's start (shared/sendLedger.ts), so that is the plan as built,
      // not the server colliding with itself, and Anna was alerted about it.
      const eventsOwnRow = (r: any) => r.kind === 'event_reminder' && (r.task_id ? taskById[r.task_id] : null)?.classification === 'event';
      if (allDifferent && list.every((r: any) => theirTimeRow(r, Date.parse(r.send_at || '')) || eventsOwnRow(r))) continue;
      // Whole titles, cut only past 40 characters and then marked (Nov 27
      // 2026: cut at 24, "🎂 X's birthday is tomorrow" read "birthday is .").
      const titleOf = (r: any) => { const t = String(r.title || r.kind || '').trim(); return t.length > 40 ? `${t.slice(0, 39)}…` : t; };
      sameMinute.push(`${k.split('|')[0]}: ${list.map(titleOf).join(' + ')}`);
    }
  } catch (e) {
    console.error('[HEALTH] collision / closed-business check failed:', e);
  }
  if (sameMinute.length) {
    problems.push({ title: '⚠️ ADHDone: two pushes in the same minute', body: `${sameMinute.length} collision(s) in the last hour: ${sameMinute.slice(0, 3).join('; ')}.` });
  }
  if (closedNudges.length) {
    problems.push({ title: '⚠️ ADHDone: nudged a closed business', body: `${closedNudges.length} nudge(s) in the last hour went out while the place was closed: ${closedNudges.slice(0, 2).join('; ')}.` });
  }

  // 8. In each person's 7 PM hour: a task due today that nothing — planner,
  //    fixed reminder, rhythm — mentioned all day (Anna, Oct 10 2026: "skipped
  //    tasks are worse than too many reminders"). Looks back 19 hours, which
  //    is local midnight at 7 PM.
  //    A reminder still AHEAD counts as covered (Nov 5 2026: a task added at
  //    6:56 PM for 10 PM, its push booked at 6:56:48, was reported at 7 PM as
  //    "no reminder from anything" because only pushes already sent were
  //    counted). So: a ledger row for the task from local midnight on, sent
  //    or still queued (a cancelled booking leaves the ledger), or a task
  //    whose own next_reminder is still to come, is not a miss.
  //    Two things are not a miss at all (Nov 13 2026, the 6 PM alert that
  //    named two tasks, neither one a failure; Anna: "The amount of things
  //    that aren't working as we gain users is very worrying"):
  //    - An account nothing can be sent to: the phone doesn't allow
  //      ADHDone's notifications, or no phone has ever opened it (check 2's
  //      rule, same words). Check 11 has already told Anna about that person
  //      by name; one more alert every evening for each task they have says
  //      nothing new and reads as the planner failing. That day: a new
  //      account whose phone never allowed notifications, told at 9:23 AM,
  //      came again at 6 PM as "got no reminder from anything".
  //    - A day label: an all-day calendar entry judged their work hours, a
  //      day off or holiday, or private tracking (day_entry_kind; the same
  //      test as isOverDayLabel in todayTasks.jsx). It has nothing to do and
  //      nothing to check off. By plan a shift gets one heads-up the evening
  //      BEFORE, which is before the midnight this check counts from, and
  //      the other two get nothing. That day: a work-shift entry whose
  //      heads-up had gone out at 8 PM the evening before. A private entry's
  //      name must never be printed in this alert either.
  const DAY_LABELS = new Set(['shift', 'none', 'private']);
  const dayLabel = (t: any) => DAY_LABELS.has(t?.day_entry_kind) && t?.classification === 'event' && !t?.event_time;
  const unreminded: string[] = [];
  // 8b. In the same 7 PM hour: a high-priority or urgent task with NO date
  //     (or one already late) that nothing mentioned today or yesterday
  //     (Anna, Nov 16 2026, with Smart Reminders' PLANNER V2: "Our goal is
  //     for it to not leave things out that should have happened"; she was
  //     promised a free daily note of any task due today or high priority
  //     that got nothing). Two days, not one: an undated task is not owed a
  //     mention every single day, and a note that fires daily for every such
  //     task would stop being read. Not counted: one added in the last 3
  //     hours, one on a Later break that runs past today, a subtask, an event
  //     or birthday, and (as for 8) a reminder of its own still to come.
  //     Smart Reminders' own latest reason for holding the task back
  //     (User.smart_nudge_passed) is printed with it, so the note says why
  //     and not only that. No AI call.
  const pressingQuiet: string[] = [];
  // Check 8's tasks that Smart Reminders promised to come back to tonight and
  // didn't (see SMART REMINDERS' OWN PROMISE FOR TONIGHT below).
  const promiseBroken: string[] = [];
  try {
    for (const u of allUsers) {
      if (!u?.email || !realUser(u.email) || !activeLately(u)) continue;
      if (u.alarm_permissions?.notifications === false || (!u.app_platform && !u.app_build)) continue;
      const tz = userTimeZone(u);
      const hourNow = localHourIn(tz, now);
      const today = localDateKey(now, tz);
      // Tasks left at 7 PM for Smart Reminders' own promised time tonight
      // (see below): looked at again later in the evening.
      const waitPrefix = `due8wait:${u.email}:`;
      const waiting = Object.keys(marks).filter((k) => k.startsWith(waitPrefix));
      if (hourNow !== 19 && !waiting.length) continue;
      // Minutes left in their waking day: to their quiet hours or to
      // midnight, whichever comes first (0 inside quiet hours).
      const nowMin = localMinutesOfDay(now, tz);
      const qh = resolveQuietHours(u);
      const quietOn = qh.enabled && qh.startMin !== qh.endMin;
      const leftMin = quietOn && isInQuietHours(now, qh.startMin, qh.endMin, tz)
        ? 0
        : Math.min(quietOn ? ((qh.startMin - nowMin + 1440) % 1440 || 1440) : 1440, 1440 - nowMin);
      const dueToday = allTasks.filter((t: any) => t.status === 'active' && !t.silenced && !t.parent_task_id
        && (t.notification_recipient_email || t.created_by) === u.email && !dayLabel(t)
        && t.due_date && localDateKey(new Date(t.due_date), tz) === today);
      const pressing = hourNow !== 19 ? [] : allTasks.filter((t: any) => t.status === 'active' && !t.silenced && !t.parent_task_id
        && (t.notification_recipient_email || t.created_by) === u.email && !dayLabel(t)
        && (t.urgency === 'high' || t.urgency === 'urgent')
        && t.classification !== 'event' && t.classification !== 'birthday' && !t.birthday_person
        && (!t.due_date || localDateKey(new Date(t.due_date), tz) < today)
        && !(msOf(t.created_date) > nowMs - 3 * H_HOUR)
        && !(msOf(t.later_until) > nowMs && localDateKey(new Date(msOf(t.later_until)), tz) > today));
      if (!dueToday.length && !pressing.length) {
        for (const k of waiting) { delete marks[k]; marksDirty = true; }
        continue;
      }
      // Smart Reminders is done for today by rule (SMART REMINDERS DONE FOR
      // TODAY BY RULE, above): nothing it held back is a miss.
      const doneByRule = await smartDoneForToday(u);
      // Since local midnight for "today"; the 24 hours before that too, for
      // the every-other-day plan below. (Was "19 hours ago", which is
      // midnight only in the 7 PM hour; the evening look below runs later.)
      const sinceToday = nowMs - nowMin * 60 * 1000 - (nowMs % 60000);
      const rows = await filterAll(base44.asServiceRole.entities.NotificationLedger, {
        user_email: u.email, send_at: { $gte: new Date(sinceToday - 24 * H_HOUR).toISOString() },
      });
      const atMs = (r: any) => Date.parse(r?.send_at || '');
      const mentioned = new Set(rows.filter((r: any) => atMs(r) >= sinceToday).map((r: any) => r.task_id).filter(Boolean));
      const mentionedYesterday = new Set(rows.filter((r: any) => atMs(r) < sinceToday).map((r: any) => r.task_id).filter(Boolean));
      const stillAhead = (t: any) => {
        const next = Date.parse(t.next_reminder || '');
        return Number.isFinite(next) && next > nowMs;
      };
      // A task on the lowest eased plan (shared/easeOff.ts: a low-stakes
      // repeating task put off on 3 different days) gets one mention every
      // other day, by design (Anna, Nov 11 2026: "once every other day"; it
      // was "morning summary only" until the summary went away that day, and
      // "Sounds good on the owner alert"). So the day after a mention is its
      // planned day off, not a miss. Two days running with nothing is a miss.
      const dayOff = (t: any) => easeNow(t)?.gapDays === 2 && mentionedYesterday.has(t.id);
      // SMART REMINDERS' OWN PROMISE FOR TONIGHT (Nov 24 2026; Anna, on this
      // alert naming a daily "Take a shower": "How many times do we have to
      // fix this ...."). Smart Reminders books nothing ahead: it decides at
      // each 10-minute look and writes down when it will come back to a task
      // (User.smart_nudge_passed, `back_at`). This check only counted what
      // was already in the send queue, so a task it had set aside for the
      // evening (that shower, for 9:15 PM after an 11-to-8:30 shift, as on
      // the six nights before) read at 7 PM as "no reminder from anything".
      // Now: when its latest note on the task, written today, promises a
      // come-back time still ahead and before their day ends (quiet hours or
      // midnight), and over an hour of the day is left, the task is not
      // reported at 7 PM. It is looked at again in their last hour: still
      // nothing by then (and at least 10 minutes past the promised time)
      // is a broken promise and gets its own alert. A task with no such
      // promise is reported at 7 PM exactly as before.
      const passes = Array.isArray(u.smart_nudge_passed) ? u.smart_nudge_passed : [];
      const promisedAt = (t: any): number => {
        if (leftMin <= 60) return NaN;
        const last = passes.filter((p: any) => p?.task_id === t.id).sort((a: any, b: any) => msOf(b.at) - msOf(a.at))[0];
        const back = msOf(last?.back_at);
        return last && msOf(last.at) >= sinceToday && back > nowMs && back < nowMs + leftMin * 60 * 1000 ? back : NaN;
      };
      const clockIn = (ms: number) => {
        try { return new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(new Date(ms)); } catch (_) { return new Date(ms).toISOString(); }
      };
      for (const t of dueToday) {
        if (hourNow !== 19 || mentioned.has(t.id) || stillAhead(t) || dayOff(t) || doneByRule) continue;
        const back = promisedAt(t);
        if (Number.isFinite(back)) {
          marks[`${waitPrefix}${t.id}`] = `${today}|${new Date(back).toISOString()}`;
          marksDirty = true;
          continue;
        }
        unreminded.push(`${u.email}: "${String(t.title || '').slice(0, 30)}"`);
      }
      // The same evening, later: each task left for that promise.
      for (const k of waiting) {
        const [day, backIso] = String(marks[k] || '').split('|');
        const t = dueToday.find((x: any) => x.id === k.slice(waitPrefix.length));
        if (day !== today || !t || mentioned.has(t.id) || stillAhead(t) || doneByRule) { delete marks[k]; marksDirty = true; continue; }
        const back = msOf(backIso);
        if (leftMin > 60 || (Number.isFinite(back) && nowMs < back + 10 * 60 * 1000)) continue;
        promiseBroken.push(`${u.email}: "${String(t.title || '').slice(0, 30)}" (Smart Reminders said it would come back at ${Number.isFinite(back) ? clockIn(back) : 'a time tonight'})`);
        delete marks[k];
        marksDirty = true;
      }
      // 8b: nothing today and nothing yesterday.
      for (const t of pressing) {
        if (mentioned.has(t.id) || mentionedYesterday.has(t.id) || stillAhead(t) || doneByRule) continue;
        const last = passes.filter((p: any) => p?.task_id === t.id && p?.why).sort((a: any, b: any) => msOf(b.at) - msOf(a.at))[0];
        pressingQuiet.push(`${u.email}: "${String(t.title || '').slice(0, 30)}"${last ? ` (Smart Reminders: ${String(last.why).slice(0, 90)})` : ''}`);
      }
    }
  } catch (e) {
    console.error('[HEALTH] due-today check failed:', e);
  }
  if (unreminded.length) {
    problems.push({ title: '⚠️ ADHDone: due today, never reminded', body: `${unreminded.length} task(s) due today got no reminder from anything by 7 PM: ${unreminded.slice(0, 3).join('; ')}.` });
  }
  if (promiseBroken.length) {
    problems.push({ title: '⚠️ ADHDone: promised tonight, never sent', body: `${promiseBroken.length} task(s) due today that Smart Reminders set aside for this evening still got nothing, with under an hour of their day left: ${promiseBroken.slice(0, 3).join('; ')}.`, sinceMs: nowMs - 50 * 60 * 1000 });
  }
  // Waits from days ago (an account that went quiet before its evening look).
  {
    const staleBefore = new Date(nowMs - 2 * H_DAY).toISOString().slice(0, 10);
    for (const k of Object.keys(marks)) {
      if (k.startsWith('due8wait:') && String(marks[k]).slice(0, 10) < staleBefore) { delete marks[k]; marksDirty = true; }
    }
  }
  if (pressingQuiet.length) {
    problems.push({ title: '⚠️ ADHDone: high priority, nothing in two days', body: `${pressingQuiet.length} high-priority task(s) with no date got nothing today or yesterday: ${pressingQuiet.slice(0, 3).join('; ')}.` });
  }

  // 9-11. The app failing one person, told to Anna by name (Anna, Oct 19
  //    2026, after Michelle uninstalled: "very sad we lost michelle and that
  //    the app was not working well for her the whole time. this should have
  //    been flagged"). Michelle wrote "i work night shift" and kept the
  //    starting 10 PM to 8 AM quiet hours, so her alarms rang in the day while
  //    she most likely slept; three rang out unanswered Oct 14-15, and on Oct
  //    19 OneSignal said her phone no longer takes pushes. Nothing told Anna.
  //    Each is told once per happening (sinceMs), not every 6 hours. Left out
  //    with her own accounts: family who only installed it to try it.
  const notReal = new Set([...OWNER_ACCOUNTS, ...NEVER_MENTION, 'antonio.baird1996@gmail.com', 'aleck.baird@gmail.com']);
  // Checks 9 and 10 skip anyone known to be gone (see `gone` above).
  const people = allUsers.filter((u: any) => u?.email && !notReal.has(u.email) && !gone(u));
  const nameOf = (u: any) => String(u?.preferred_name || u?.full_name || u?.email || 'Someone').trim();
  const clock12 = (hhmm: any) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
    if (!m) return String(hhmm || '');
    const h = Number(m[1]);
    return `${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
  };
  const theirClock = (u: any, ms: number) => {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: userTimeZone(u), weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
    } catch (_) {
      return new Date(ms).toISOString();
    }
  };
  const quietOf = (u: any) => (u?.quiet_hours_enabled === false
    ? 'turned off'
    : `${clock12(u?.quiet_hours_start || '22:00')} to ${clock12(u?.quiet_hours_end || '08:00')}`);
  const theirWords = (u: any) => {
    const s = String(u?.about_me || '').trim().replace(/\s+/g, ' ');
    return s ? ` They wrote: "${s.slice(0, 110)}${s.length > 110 ? '...' : ''}"` : '';
  };

  lap('health: checks 5-8b done');
  // 9. Quiet hours and what they told the app (checkQuietHoursFit): moved for
  //    them, about to be asked to change them, or the model unsure (then they
  //    are not asked on a guess, and Anna looks instead).
  for (const u of people) {
    const f = u.quiet_hours_fit;
    if (!f || typeof f !== 'object') continue;
    const appliedMs = msOf(f.applied?.at);
    const atMs = msOf(f.at);
    const why = f.why ? ` Why: ${String(f.why).slice(0, 140)}` : '';
    if (Number.isFinite(appliedMs) && nowMs - appliedMs < 3 * H_DAY) {
      problems.push({
        title: `🌙 ADHDone: moved ${nameOf(u)}'s quiet hours`,
        body: `From 10 PM to 8 AM to ${clock12(f.applied.start)} to ${clock12(f.applied.end)}, going by what they told the app. ${f.applied.told ? 'They have seen the change.' : 'The app tells them the next time they open it.'}${theirWords(u)} ${u.email}`,
        sinceMs: appliedMs,
      });
    } else if (Number.isFinite(atMs) && nowMs - atMs < 3 * H_DAY && f.answered_key !== f.key && f.fits === false) {
      problems.push({
        title: `🌙 ADHDone: ${nameOf(u)}'s quiet hours may miss their sleep`,
        body: `Their quiet hours are ${quietOf(u)}. The app asks them to set ones that fit when they open it${f.start && f.end ? ` (it suggests ${clock12(f.start)} to ${clock12(f.end)})` : ''}.${why}${theirWords(u)} ${u.email}`,
        sinceMs: atMs,
      });
    } else if (Number.isFinite(atMs) && nowMs - atMs < 3 * H_DAY && f.unsure === true) {
      problems.push({
        title: `🌙 ADHDone: not sure ${nameOf(u)}'s quiet hours fit`,
        body: `Their quiet hours are ${quietOf(u)}. The model thinks they may not fit when they sleep but couldn't say when that is, so they weren't asked.${why}${theirWords(u)} ${u.email}`,
        sinceMs: atMs,
      });
    }
  }

  // 10. Alarms that rang out with no answer, or were left with Home or Back:
  //     2 or more in 2 days. Counted from every report the phone sends (the
  //     AppEvent 'alarm_choice' log, cancelTaskNotifications), not only each
  //     task's last choice, which keeps one ring per task and loses it when
  //     the task is deleted or its day rolls over (Anna, Oct 19 2026: "make
  //     it so that we can't undercount missed alarms"). The tasks' last
  //     choices are read too, for rings reported before the log existed; a
  //     ring in both is counted once. Two is enough to look: Chad's 6:30 AM
  //     medication alarm, a time the app picked, rang out on Oct 18 and again
  //     on Oct 19.
  let alarmLogRows: number | null = null;
  // A ring followed by the task getting done within a day is answered: the
  // reminder did its job (Anna, Nov 1 2026: "cjkelso and brianna are both
  // good examples of people who let things ring out or dismiss them, but the
  // reminders are still helping them"). Chad's 8 AM alarm rang out three times
  // on Oct 28 and he finished it at 3:19 PM; the alert had already gone at
  // 1:55 PM. It was 3 hours. A ring with the task still open isn't judged
  // until a day has passed.
  const ANSWERED_MS = 24 * 3600e3;
  try {
    const sinceIso = new Date(nowMs - 2 * H_DAY).toISOString();
    const [recent, logged] = await Promise.all([
      filterAll(base44.asServiceRole.entities.Task, { updated_date: { $gte: sinceIso } }),
      filterAll(base44.asServiceRole.entities.AppEvent, { event: 'alarm_choice', created_date: { $gte: sinceIso } }),
    ]);
    const taskById: Record<string, any> = {};
    for (const t of [...allTasks, ...recent]) if (t?.id) taskById[t.id] = t;
    const userByLower: Record<string, any> = {};
    for (const u of people) if (u?.email) userByLower[String(u.email).toLowerCase()] = u;
    const seenRing = new Set<string>();
    const missedBy: Record<string, { taskId: string; ms: number; how: string }[]> = {};
    const addRing = (email: any, taskId: string, choice: any, ms: number, reportId?: string) => {
      // Only alarms that rang out with nobody touching them. Home or Back on
      // a ringing alarm means they saw it and put it away (Sally's "Clean Out
      // Oil Room", Oct 20 and 21 2026): that's their "not now", still counted
      // on the task for Smart Reminders, not an alarm that isn't reaching
      // them. Anna, Oct 21 2026: "Should we even be flagging this?"
      if (choice !== 'ignored') return;
      if (!taskId || !Number.isFinite(ms) || ms > nowMs || nowMs - ms > 2 * H_DAY) return;
      const e = String(email || '').toLowerCase();
      if (!e || notReal.has(e) || !userByLower[e]) return;
      // A ring the person acted on soon after is answered, just not on the
      // alarm screen: Chad lets his 8:00 AM medication alarm ring out and
      // checks the task off from the notification 40 minutes later, every
      // day (Oct 24-27 2026), and the alert called that "going unanswered"
      // (Anna, Oct 27 2026: "Did we lose someone"). A ring younger than the
      // same window with the task still open is too soon to tell.
      const rt = taskById[taskId];
      const rtDone = rt?.status === 'completed' ? msOf(rt.completed_at) : NaN;
      if (Number.isFinite(rtDone) && rtDone >= ms - 60e3 && rtDone - ms <= ANSWERED_MS) return;
      if (!Number.isFinite(rtDone) && nowMs - ms < ANSWERED_MS) return;
      // The same ring, from the log and from the task (or sent twice).
      const key = `${taskId}|${Math.round(ms / 1000)}`;
      if (seenRing.has(key) || (reportId && seenRing.has(`r|${reportId}`))) return;
      seenRing.add(key);
      if (reportId) seenRing.add(`r|${reportId}`);
      (missedBy[e] ||= []).push({ taskId, ms, how: String(choice) });
    };
    alarmLogRows = logged.length;
    for (const r of logged) {
      const p = r?.props || {};
      addRing(r.user_email, String(p.task_id || ''), p.choice, msOf(p.at), p.report_id ? String(p.report_id) : undefined);
    }
    for (const t of Object.values(taskById)) {
      const c = t.last_alarm_choice;
      if (c) addRing(t.notification_recipient_email || t.created_by, t.id, c.choice, msOf(c.at));
    }
    for (const [e, list] of Object.entries(missedBy)) {
      if (list.length < 2) continue;
      const u = userByLower[e];
      // Told about this person's alarms within the last 7 days: enough. Chad
      // lets his medication alarm ring out most mornings and does it later;
      // one alert a week about that is information, one a day is noise.
      const lastTold = msOf(marks[`alarms:${e}`]);
      if (Number.isFinite(lastTold) && nowMs - lastTold < ALARM_ALERT_REST_MS) continue;
      list.sort((a, b) => a.ms - b.ms);
      const shown = list.slice(-4);
      for (const x of shown) {
        if (!taskById[x.taskId]) taskById[x.taskId] = (await base44.asServiceRole.entities.Task.get(x.taskId).catch(() => null)) || { title: null };
      }
      const rings = shown.map((x) => {
        const title = taskById[x.taskId]?.title;
        // Finished later all the same: said, so a missed ring that was
        // followed by the task getting done reads as that (Oct 21 2026).
        const t = taskById[x.taskId];
        const doneMs = t?.status === 'completed' ? msOf(t.completed_at) : NaN;
        const done = Number.isFinite(doneMs) && doneMs > x.ms ? `, done ${theirClock(u, doneMs)}` : '';
        return `${title ? `"${String(title).slice(0, 28)}"` : 'a deleted task'} ${theirClock(u, x.ms)}${x.how === 'closed' ? ' (left with Home or Back)' : ''}${done}`;
      }).join('; ');
      problems.push({
        title: `⚠️ ADHDone: ${nameOf(u)}'s alarms are going unanswered`,
        body: `${list.length} alarms in 2 days rang out with no answer${list.length > shown.length ? `, the last ${shown.length}` : ''}: ${rings} (their time). Quiet hours ${quietOf(u)}. ${u.email}`,
        // Told again for every ring the last alert didn't have. It used to be
        // once per 2 days, so Chad's Tuesday misses (8:21 and 9:10 AM) were
        // held back by Sunday's alert and only came Wednesday at 11:30 AM.
        // (And since Oct 28 2026 at most once a week per person: the mark.)
        sinceMs: list[list.length - 1].ms,
        mark: { key: `alarms:${e}`, value: new Date(nowMs).toISOString() },
      });
    }
  } catch (e) {
    console.error('[HEALTH] unanswered-alarm check failed:', e);
  }

  lap('health: checks 9-10 done');
  // 11. Their phone stopped taking ADHDone's notifications: OneSignal answered
  //     "not subscribed" after their last open (push_unreachable_at: the app
  //     was uninstalled, or its notifications turned off), or the app saw its
  //     notifications off when they opened it (alarm_permissions). Only people
  //     in the app in the last 14 days: an account long gone quiet is not news.
  //     Told once per departure: once since their last open, however many
  //     times OneSignal repeats the answer afterwards (push_unreachable_at
  //     moves with every nudge it turns away).
  for (const u of allUsers) {
    if (!u?.email || notReal.has(u.email)) continue;
    const lastMs = msOf(u.last_active_at);
    if (!Number.isFinite(lastMs) || nowMs - lastMs > 14 * H_DAY) continue;
    const goneMs = msOf(u.push_unreachable_at);
    if (gone(u)) {
      // Once per departure, remembered on the owner record (the ledger forgets).
      // A phone whose app has checked in since (stillInstalled) is told about
      // separately, once too: pushes broken with the app still installed is
      // its own news, even after a "stopped taking" alert for the same
      // departure. A phone that last checked in BEFORE its pushes died is
      // told as stopped, with when that check-in was.
      const installed = stillInstalled(u);
      const seenBeforeMs = installed ? NaN : msOf(u.phone_seen_at);
      const markKey = `${installed ? 'broken' : 'gone'}:${String(u.email).toLowerCase()}`;
      const toldFor = String(marks[markKey] || '');
      const alreadyTold = toldFor && msOf(toldFor) === lastMs;
      const ps = u.phone_push_state || {};
      const yn = (v: any) => (v === true ? 'yes' : v === false ? 'no' : '?');
      if (!alreadyTold && Number.isFinite(goneMs) && nowMs - goneMs < 2 * H_DAY) problems.push(installed ? {
        title: `📵 ADHDone: ${nameOf(u)}'s pushes are broken (app still installed)`,
        body: `OneSignal said ${theirClock(u, goneMs)} (their time) that their phone no longer takes ADHDone's pushes, but the app on that phone checked in from the background ${theirClock(u, msOf(u.phone_seen_at))}, so it is still installed. The phone's own check (build ${ps.build || '?'}): notifications allowed ${yn(ps.allowed)}, signed up again ${yn(ps.nudged)}, push token ${yn(ps.has_token_after)}, OneSignal then said ${ps.server_enabled === true ? 'subscribed' : ps.server_enabled === false ? 'not subscribed' : '?'}. Last in the app ${theirClock(u, lastMs)}. ${u.email}`,
        sinceMs: lastMs,
        mark: { key: markKey, value: new Date(lastMs).toISOString() },
      } : Number.isFinite(seenBeforeMs) ? {
        title: `📵 ADHDone: ${nameOf(u)}'s phone stopped taking notifications`,
        body: seenBeforeMs > goneMs
          // It did check in after its pushes died, and has gone quiet since.
          ? `OneSignal said ${theirClock(u, goneMs)} (their time) that their phone no longer takes ADHDone's pushes. The app last checked in from that phone ${theirClock(u, seenBeforeMs)} and has missed its check-ins since (it checks in every 12 hours): this reads as an uninstall. Last in the app ${theirClock(u, lastMs)}. ${u.email}`
          : `OneSignal said ${theirClock(u, goneMs)} (their time) that their phone no longer takes ADHDone's pushes. The app last checked in from that phone ${theirClock(u, seenBeforeMs)}, before that${ps.server_enabled === true ? ', with its pushes working' : ''}, and not since: this reads as an uninstall. It checks in every 12 hours; if it is still on the phone, the next check-in signs the pushes up again and you'll be told they're back. Last in the app ${theirClock(u, lastMs)}. ${u.email}`,
        sinceMs: lastMs,
        mark: { key: markKey, value: new Date(lastMs).toISOString() },
      } : {
        title: `📵 ADHDone: ${nameOf(u)}'s phone stopped taking notifications`,
        // No check-in from this phone on record at all. Said from what is
        // known about THIS phone, not one stock line: Anna, Nov 15 2026, about
        // someone who had installed build 48 that same morning, "Did this
        // person never update to 48?" (the line used to end "(only Android
        // builds after 47 check in)" for everyone). A new install's first
        // background check-in comes about 12 hours after its first open: the
        // check that runs at first open has no account to report to yet
        // (PushHealthWorker / Base44Api.phoneReport), and the next is 12
        // hours on.
        body: `OneSignal said ${theirClock(u, goneMs)} (their time) that their phone no longer takes ADHDone's pushes. ${(() => {
          const buildNo = Number(u.app_build) || 0;
          const joinedMs = msOf(u.created_date);
          if (u.app_platform === 'android' && buildNo >= 48) {
            return Number.isFinite(joinedMs) && goneMs - joinedMs < 13 * H_HOUR
              ? `They are on build ${buildNo} and joined ${theirClock(u, joinedMs)}: a new install's first background check-in comes about 12 hours after its first open, so none was due yet. No check-in by ${theirClock(u, joinedMs + 13 * H_HOUR)} reads as an uninstall`
              : `They are on build ${buildNo}, which checks in every 12 hours, and that phone never has: this reads as an uninstall`;
          }
          return u.app_platform === 'android' && buildNo
            ? `Their build (${buildNo}) doesn't check in from the background, so there is nothing from the phone to go by: this reads as an uninstall`
            : 'That phone has never checked in from the background, so there is nothing from it to go by: this reads as an uninstall';
        })()}. Last in the app ${theirClock(u, lastMs)}. ${u.email}`,
        sinceMs: lastMs,
        mark: { key: markKey, value: new Date(lastMs).toISOString() },
      });
      // THE FACTS ABOUT A DEPARTURE (departureFacts, above): a second alert,
      // once per departure, with its own mark.
      {
        const factsKey = `facts:${String(u.email).toLowerCase()}`;
        if (Number.isFinite(goneMs) && nowMs - goneMs < 2 * H_DAY && msOf(String(marks[factsKey] || '')) !== lastMs) {
          const facts = await departureFacts(base44, u, lastMs, nowMs).catch(() => '');
          if (facts) problems.push({
            title: `📋 ADHDone: ${nameOf(u)}'s last days`,
            body: facts,
            sinceMs: lastMs,
            mark: { key: factsKey, value: new Date(lastMs).toISOString() },
          });
        }
      }
      continue;
    }
    // Told their phone stopped (or its pushes broke), and the phone has since
    // checked in from the background and signed up again (pushFixed), with
    // the app still unopened: the pushes are back, and it was never an
    // uninstall. Said once, so the last thing Anna heard about this person
    // isn't a departure that didn't happen (Nov 12 2026).
    // ONLY ONCE A NOTIFICATION HAS GONE THROUGH (Nov 27 2026). Bri: Google's
    // push service turned away a notification to her phone at 1:09 PM on
    // Nov 26; at 11:30 PM the phone's 12-hour check signed up again and
    // OneSignal said subscribed, so Anna was told her pushes were back; the
    // next one, at 9:39 AM on Nov 27, was turned away the same way. A
    // sign-up again is the phone saying so, not proof: it can hand OneSignal
    // the same push address that was just refused. Anna: "the notification
    // made it seem like Bri's onesignal thing broke and then was fixed. But
    // that was not the issue". So "back" is said only once a notification
    // sent after the last refusal has actually gone through (OneSignal:
    // successful, none failed); while none has, nothing is said, and the
    // last thing she heard stands.
    {
      const e = String(u.email).toLowerCase();
      const lastIso = new Date(lastMs).toISOString();
      const wasTold = [marks[`gone:${e}`], marks[`broken:${e}`]].some((v) => v && msOf(v) === lastMs);
      const backTold = marks[`back:${e}`] && msOf(marks[`back:${e}`]) === lastMs;
      const ps = u.phone_push_state || {};
      if (wasTold && !backTold && Number.isFinite(goneMs) && goneMs > lastMs && pushFixed(u) && nowMs - msOf(ps.at) < 2 * H_DAY) {
        const throughMs = await wentThroughSince(u, goneMs);
        if (Number.isFinite(throughMs) && nowMs - throughMs < 2 * H_DAY) problems.push({
          title: `✅ ADHDone: ${nameOf(u)}'s pushes are back`,
          body: `The app is still on their phone and a notification has gone through again: it checked in from the background ${theirClock(u, msOf(ps.at))} (their time) and signed up for pushes again, and the next notification, ${theirClock(u, throughMs)}, went through. They had been off since ${theirClock(u, goneMs)}. Last in the app ${theirClock(u, lastMs)}. ${u.email}`,
          sinceMs: lastMs,
          mark: { key: `back:${e}`, value: lastIso },
        });
      }
    }
    const perm = u.alarm_permissions;
    const permMs = msOf(perm?.checked_at);
    // A brand-new account is still in the welcome steps, which ask for
    // notifications a few screens in, so its first open always reads "off".
    // Bri signed up Oct 29 2026 at 6:57 AM, was reported at 7:00 AM as
    // having notifications off, and had them on by 7:05. A day's grace; if
    // they are still off after that, it's real.
    // The grace ends early for someone who has ANSWERED the welcome steps'
    // notification question: the app re-reads the phone's answer within
    // seconds of Android's own dialog (WidgetTaskSync), so an hour after
    // joining, asked and still off is real, and worth knowing the same day
    // (Nov 13 2026: Misty, whose first task asked for a reminder later that
    // day).
    const createdMs = msOf(u.created_date);
    const askedAlready = Array.isArray(u.onboarding_flags) && u.onboarding_flags.includes('onboarding_permissions_done_v2');
    const newToday = Number.isFinite(createdMs) && nowMs - createdMs < H_DAY;
    const settingUp = newToday && !(askedAlready && nowMs - createdMs > H_HOUR);
    // Told within the last 7 days: enough (the ledger forgets after 3 days,
    // so this is remembered with the other marks).
    const offKey = `notifoff:${String(u.email).toLowerCase()}`;
    const offTold = msOf(marks[offKey]);
    const offRested = !(Number.isFinite(offTold) && nowMs - offTold < ALARM_ALERT_REST_MS);
    if (perm?.notifications === false && !settingUp && offRested && Number.isFinite(permMs) && nowMs - permMs < 2 * H_DAY) {
      // Someone who left during the welcome chat was never asked: the chat
      // asks for notifications after the first task. Said as that, not as
      // "has notifications off", which reads like a choice they made (Anna,
      // Nov 12 2026, about an account that left 14 seconds in: "does she have
      // the popup on screen telling her to turn notifications on?").
      const wasAsked = Array.isArray(u.onboarding_flags) && u.onboarding_flags.includes('onboarding_permissions_done_v2');
      problems.push({
        title: wasAsked ? `📵 ADHDone: ${nameOf(u)} has notifications off` : `📵 ADHDone: ${nameOf(u)} left before the notification question`,
        body: wasAsked
          ? (newToday
            ? `They joined ${theirClock(u, createdMs)} (their time) and were asked about notifications in the welcome steps. ADHDone still isn't allowed to send any on their phone, so no reminder or alarm can reach them. The app asks once more the next time they open it. ${u.email}`
            : `When they opened the app ${theirClock(u, permMs)} (their time), ADHDone's notifications were off on their phone, so no reminder or alarm can reach them. ${u.email}`)
          : `They opened the app ${theirClock(u, permMs)} (their time) and left during the welcome chat, before it asked about notifications. The app was never allowed to send any, so nothing can reach them, and nothing is on their screen about it. ${u.email}`,
        sinceMs: nowMs - 7 * H_DAY,
        mark: { key: offKey, value: new Date(nowMs).toISOString() },
      });
    }
  }

  lap('health: check 11 done');
  // 12. Someone asked, inside the app, to delete their account (Settings >
  //     My Account > Delete Account; User.account_deletion_requested_at).
  //     Apple doesn't allow making people send an email for this (App
  //     Review 5.1.1(v)), so the request is made in the app and Anna does
  //     the deletion herself within 30 days, as the page promises. Told once
  //     per request, whoever it is.
  for (const u of allUsers) {
    const askedMs = msOf(u?.account_deletion_requested_at);
    if (!u?.email || !Number.isFinite(askedMs)) continue;
    const delKey = `deletion:${String(u.email).toLowerCase()}`;
    if (msOf(marks[delKey]) === askedMs) continue;
    problems.push({
      title: `🗑️ ADHDone: ${nameOf(u)} asked to delete their account`,
      body: `Requested in the app ${theirClock(u, askedMs)} (their time). The page told them it will be done within 30 days and that they'll get an email when it is. ${u.email}`,
      sinceMs: askedMs,
      mark: { key: delKey, value: new Date(askedMs).toISOString() },
    });
  }

  // 13. Someone recorded notes for the first time (User.notes_seconds_used,
  //     counted by transcribeAudioNew). Anna, Nov 3 2026: "flag whenever
  //     someone starts using the recording thing so we can set up minute
  //     packs. theres no need right now" — the packs exist in neither store
  //     yet. Told once per person (mark recorded:<email>), real users only.
  for (const u of allUsers) {
    if (!u?.email || !realUser(u.email)) continue;
    const used = Number(u?.notes_seconds_used) || 0;
    if (used <= 0) continue;
    const recKey = `recorded:${String(u.email).toLowerCase()}`;
    if (marks[recKey]) continue;
    const mins = Math.max(1, Math.round(used / 60));
    const others = allUsers.filter((o: any) => o?.email && realUser(o.email) && o.email !== u.email && marks[`recorded:${String(o.email).toLowerCase()}`]).length;
    problems.push({
      title: `🎙️ ADHDone: ${nameOf(u)} started recording notes`,
      body: `${mins} minute${mins === 1 ? '' : 's'} of Record Notes so far this month. ${others ? `${others} other${others === 1 ? '' : 's'} before them. ` : 'First person to use it. '}Minute packs aren't set up in either store yet; this is the signal to set them up. ${u.email}`,
      sinceMs: nowMs - 7 * H_DAY,
      mark: { key: recKey, value: new Date(nowMs).toISOString() },
    });
  }

  // 14. A repeating task checked off whose next copy never got made. Only
  //     the app makes the copy, as the person (RULES §8: a server-made task
  //     is one their app never shows), and it makes it right after the
  //     completion — so when that request dies (the app closed, a passing
  //     failure), the chain simply ends, and for someone who only ever opens
  //     the app from that task's alarm nothing ever brings it back. Nov 6
  //     2026, 8:08 AM: an 8 AM daily medication checked off from its alarm
  //     got no copy for the next day. The app now tries again and repairs
  //     this on its next open (taskRecurrence.repairMissingRepeats); this
  //     tells Anna when a person's chain is broken, so she knows the app
  //     missed. Never a reason to contact them (Anna, Nov 6 2026: "we NEVER
  //     reach out to users to ask them to do something like that. That is a
  //     breach of privacy"). Told once per task (mark nocopy:<id>);
  //     repeats finished in the last 26 hours; not birthdays.
  try {
    const recentDone = await filterAll(base44.asServiceRole.entities.Task, {
      status: 'completed', updated_date: { $gte: new Date(nowMs - 26 * H_HOUR).toISOString() },
    });
    for (const t of recentDone || []) {
      if (!t?.id || t.parent_task_id || !t.recurrence_pattern || t.recurrence_pattern === 'none') continue;
      if (t.classification === 'birthday' || t.birthday_person || t.next_occurrence_id) continue;
      const email = String(t.created_by || '').toLowerCase();
      if (!email || !realUser(email)) continue;
      const doneMs = msOf(t.completed_at) || msOf(t.updated_date);
      // Given a few minutes: the copy follows the completion by a second or two.
      if (!Number.isFinite(doneMs) || nowMs - doneMs < 10 * 60 * 1000) continue;
      // A copy made without the record (older app builds): same person,
      // same title and repeat, still open, for a later moment.
      const laterCopy = allTasks.some((o: any) => o.id !== t.id && o.status === 'active' && !o.parent_task_id
        && String(o.created_by || '').toLowerCase() === email && o.title === t.title && o.recurrence_pattern === t.recurrence_pattern
        && (msOf(o.next_reminder) > doneMs || msOf(o.due_date) > doneMs));
      if (laterCopy) continue;
      const key = `nocopy:${t.id}`;
      if (marks[key]) continue;
      const u = userByEmail[t.created_by] || userByEmail[email];
      // What happens next, said as it is (Nov 14 2026: this alert said
      // "Nothing will ring for it until they next open the app" about a daily
      // 7 PM task on an Android phone that checks in every 12 hours and makes
      // the copy then, hours before the task was next due; Anna: "Why does
      // this keep happening"). A phone on Android build 48 or later reports in
      // from the background every 12 hours (PushHealthWorker ->
      // cancelTaskNotifications, mode push_state) and that request, the
      // person's own, makes the missing copy with its reminder
      // (shared/nextCopy.ts). So for such a phone that has reported in the
      // last 12 hours: when the next report is due at the latest (12 hours
      // after the last one), and whether the task is next due before or after
      // it. Anyone else (an iPhone, a browser, an older build, a phone that
      // has stopped reporting) keeps the plain sentence: only their next open
      // makes it.
      let whatNext = 'Nothing will ring for it until they next open the app, which makes the copy on its own; nothing on the server can make it for them (RULES §8.5)';
      try {
        const ps = u?.phone_push_state;
        const reportMs = Date.parse(String(ps?.at || '')) || 0;
        if (u && ps?.platform === 'android' && Number(ps?.build) >= 48 && reportMs > 0 && nowMs - reportMs < 12 * H_HOUR) {
          const checkMs = reportMs + 12 * H_HOUR;
          const dueMs = planNextCopy(t, u, email, nowMs, t.completed_at).nextDate;
          if (Number.isFinite(dueMs) && dueMs > nowMs) {
            // With its date: a weekly task's next day can be a week off.
            const due = new Intl.DateTimeFormat('en-US', { timeZone: userTimeZone(u), weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(dueMs));
            whatNext = dueMs > checkMs
              ? `Their phone makes the copy by itself when it next checks in, by about ${theirClock(u, checkMs)} (their time; it checks in every 12 hours), or sooner if they open the app. The task is next due ${due}, after that, so nothing should be missed`
              : `The task is next due ${due} (their time), BEFORE their phone next checks in (by about ${theirClock(u, checkMs)}) and makes the copy by itself: unless they open the app first, that one will not ring`;
          }
        }
      } catch (_) { /* the plain sentence stands */ }
      // The person's name in the title: the "told already?" check goes by
      // title, so one generic title would hide a second person's case.
      problems.push({
        title: `⚠️ ADHDone: ${u ? nameOf(u) : email}'s repeating task has no next copy`,
        body: `${u ? nameOf(u) : email}'s "${String(t.title || '').slice(0, 40)}" (repeats ${String(t.recurrence_pattern).replace(/_/g, ' ')}) was checked off ${u ? theirClock(u, doneMs) + ' (their time)' : new Date(doneMs).toISOString()} and the app didn't make the next one. ${whatNext}. We never contact a person about it. ${email}`,
        sinceMs: doneMs,
        mark: { key, value: new Date(doneMs).toISOString() },
      });
    }
  } catch (e) {
    console.error('[HEALTH] missing-next-copy check failed:', e);
  }

  // 15-17. The app doing the wrong thing in a way that looks normal, so no
  //     error shows (Anna, Nov 9 2026, after the evening push sent come-back
  //     lines to people using the app every day: "I was hoping we had
  //     something that caught other errors immediately"; she said "Ok" to
  //     these three). Pushes that went out in the last hour, to real people
  //     who aren't known to be gone; a booking OneSignal shows as cancelled,
  //     or can't find, never went out and is left out (pushWentOut), and so
  //     is one OneSignal can't say about. One alert per check, naming up to 3,
  //     told once per happening (sinceMs: the newest case).
  //  15. A push inside someone's quiet hours at a time they didn't set. RULES
  //      §9: only a time they set goes out in quiet hours (isTimeTheySet, a
  //      reminder they added at a picked time: their_time), plus a task they
  //      said may run through the night (quiet_hours_exempt), the first
  //      "this is what a reminder looks like" sample, and things whose time
  //      they picked themselves: a scheduled text, a tracker's reminder, the
  //      end of a focus sprint they started.
  //  16. A reminder about a task that was already checked off when it went
  //      out (more than 2 minutes after). Nothing is exempt: the "next
  //      step" follow-up that was let through here was removed on Nov 14
  //      2026 (Anna: "I would NEVER ask for a follow up notification on
  //      something someone pressed done on"), so a push of that kind now
  //      counts like any other.
  //  17. A come-back-style push (a come-back, or the evening brain dump:
  //      ledger source 'comeback' / 'evening_dump') to someone who actually
  //      used the app that day before it went out (shared/usedApp.ts).
  const mistakeLook: any = { rows: 0, notSent: 0, unknown: 0 };
  try {
    const lookMs = Math.max(1, Math.min(168, Number(ctx.mistakeHours) || 1)) * H_HOUR;
    const peopleByEmail: Record<string, any> = {};
    for (const u of people) peopleByEmail[u.email] = u;
    const rows = (await filterAll(base44.asServiceRole.entities.NotificationLedger, {
      send_at: { $gte: new Date(nowMs - lookMs).toISOString(), $lte: now.toISOString() },
    })).filter((r: any) => peopleByEmail[r.user_email] && !String(r.kind || '').startsWith('owner_') && Number.isFinite(msOf(r.send_at)));
    mistakeLook.rows = rows.length;
    // Every task these pushes were about, finished ones too (allTasks is
    // only the open ones).
    const taskById: Record<string, any> = {};
    for (const t of allTasks) if (t?.id) taskById[t.id] = t;
    const missing = [...new Set(rows.map((r: any) => r.task_id).filter((id: any) => id && !taskById[id]))] as string[];
    for (let i = 0; i < missing.length; i += 50) {
      const got = await base44.asServiceRole.entities.Task.filter({ id: { $in: missing.slice(i, i + 50) } }).catch(() => []);
      for (const t of got || []) if (t?.id) taskById[t.id] = t;
    }
    const QUIET_OK_KINDS = new Set(['first_win_demo', 'scheduled_text', 'tracker_reminder', 'sprint_end']);
    const quietCases: { ms: number; line: string; id: any }[] = [];
    const doneCases: { ms: number; line: string; id: any }[] = [];
    const comebackCases: { ms: number; line: string; id: any }[] = [];
    const pushName = (r: any, t: any) => `"${String(r.title || t?.title || r.kind || 'a push').slice(0, 34)}"`;
    for (const r of rows) {
      const u = peopleByEmail[r.user_email];
      const ms = msOf(r.send_at);
      const tz = userTimeZone(u);
      const t = r.task_id ? taskById[r.task_id] : null;

      // 15
      const q = resolveQuietHours(u);
      if (q.enabled && !QUIET_OK_KINDS.has(r.kind) && isInQuietHours(new Date(ms), q.startMin, q.endMin, tz)) {
        const theirs = !!t && (t.quiet_hours_exempt === true || isTimeTheySet(t, ms, tz)
          || (Array.isArray(t.reminder_schedule) && t.reminder_schedule.some((e: any) => e?.their_time === true
            && (e.notification_id === r.notification_id || Math.abs(msOf(e.send_at) - ms) < 60 * 1000))));
        if (!theirs) quietCases.push({ ms, id: r.notification_id, line: `${nameOf(u)}: ${pushName(r, t)} at ${theirClock(u, ms)} (quiet hours ${quietOf(u)}) ${u.email}` });
      }

      // 16
      if (t && t.status === 'completed') {
        const doneMs = Number.isFinite(msOf(t.finished_at)) ? msOf(t.finished_at) : msOf(t.completed_at);
        if (Number.isFinite(doneMs) && ms - doneMs > 2 * 60 * 1000) {
          doneCases.push({ ms, id: r.notification_id, line: `${nameOf(u)}: ${pushName(r, t)} at ${theirClock(u, ms)}, checked off ${theirClock(u, doneMs)} ${u.email}` });
        }
      }

      // 17
      if (r.source === 'comeback' || r.source === 'evening_dump') {
        const dayStart = ms - (localMinutesOfDay(new Date(ms), tz) + 1) * 60 * 1000;
        // A lookup that can't run counts as not used: no alert on a guess.
        if (await usedAppBetween(base44, r.user_email, new Date(dayStart).toISOString(), new Date(ms).toISOString(), false)) {
          comebackCases.push({ ms, id: r.notification_id, line: `${nameOf(u)}: ${pushName(r, t)} at ${theirClock(u, ms)} ${u.email}` });
        }
      }
    }
    // Only what really went out.
    const sentOnly = async (list: { ms: number; line: string; id: any }[]) => {
      const out: { ms: number; line: string }[] = [];
      for (const c of list) {
        const went = await pushWentOut(c.id);
        if (went === true) out.push(c);
        else if (went === false) mistakeLook.notSent += 1;
        else mistakeLook.unknown += 1;
      }
      return out.sort((a, b) => a.ms - b.ms);
    };
    const when = lookMs > H_HOUR ? `in the last ${Math.round(lookMs / H_HOUR)} hours` : 'in the last hour';
    const quiet = await sentOnly(quietCases);
    const done = await sentOnly(doneCases);
    const comeback = await sentOnly(comebackCases);
    mistakeLook.quiet = quiet.length;
    mistakeLook.afterDone = done.length;
    mistakeLook.comeback = comeback.length;
    if (quiet.length) {
      problems.push({
        title: '🌙 ADHDone: a push went out in quiet hours',
        body: `${quiet.length} push${quiet.length === 1 ? '' : 'es'} ${when} landed inside someone's quiet hours at a time they didn't set (their time): ${quiet.slice(-3).map((c) => c.line).join('; ')}.`,
        sinceMs: quiet[quiet.length - 1].ms,
      });
    }
    if (done.length) {
      problems.push({
        title: '⚠️ ADHDone: reminded about a finished task',
        body: `${done.length} reminder${done.length === 1 ? '' : 's'} ${when} went out after the task was already checked off (their time): ${done.slice(-3).map((c) => c.line).join('; ')}.`,
        sinceMs: done[done.length - 1].ms,
      });
    }
    if (comeback.length) {
      problems.push({
        title: '⚠️ ADHDone: come-back push to someone using the app',
        body: `${comeback.length} come-back-style push${comeback.length === 1 ? '' : 'es'} ${when} went to someone who had used the app that day (their time): ${comeback.slice(-3).map((c) => c.line).join('; ')}.`,
        sinceMs: comeback[comeback.length - 1].ms,
      });
    }
  } catch (e) {
    console.error('[HEALTH] quiet-hours / finished-task / come-back check failed:', e);
  }

  // A look at what would go out, sending nothing ({ previewHealth: true }).
  if (ctx.dryRun) {
    const out: any[] = [];
    for (const p of problems) {
      const told = await sentToOwner(base44, 'owner_alert', p.title, p.sinceMs ?? nowMs - ALERT_COOLDOWN_MS).catch(() => null);
      out.push({ ...p, sinceMs: p.sinceMs ? new Date(p.sinceMs).toISOString() : null, alreadyTold: told });
    }
    // alarmLogRows: alarm reports read for check 10 (null: that read failed).
    // mistakeLook: what checks 15-17 read (rows), how many cases they found,
    // and how many were left out as never sent or unknown to OneSignal.
    return { problems: out, alarmLogRows, mistakeLook } as any;
  }

  // Send what's new. Each title repeats at most every ALERT_COOLDOWN_MS, or
  // is told once since its sinceMs; a per-person alert also leaves its mark.
  let marksChanged = false;
  for (const p of problems) {
    try {
      if (await sentToOwner(base44, 'owner_alert', p.title, p.sinceMs ?? nowMs - ALERT_COOLDOWN_MS)) continue;
      await pushOwner(base44, 'owner_alert', p.title, p.body);
      if (p.mark) { marks[p.mark.key] = p.mark.value; marksChanged = true; }
      console.log(`[HEALTH] alerted the owner: ${p.title}`);
    } catch (e) {
      console.error('[HEALTH] alert failed:', e);
    }
  }
  if ((marksChanged || marksDirty) && ownerRec?.id) {
    try { await base44.asServiceRole.entities.User.update(ownerRec.id, { owner_alert_marks: marks }); } catch (e) { console.error('[HEALTH] could not save alert marks:', e); }
  }
  if (!problems.length) console.log('[HEALTH] all clear');

  // The daily note: once a day, only when the last 24 hours had anything to
  // say, after her first hour awake (that hour belonged to her morning
  // summary: Anna, Oct 12 2026, in her 8 o'clock hour it held the summary
  // back; the summary is gone since Nov 11 2026, the timing stays), and
  // between 8 AM and 8 PM.
  const owner = userByEmail[OWNER_ALERT_EMAIL];
  const ownerTz = userTimeZone(owner) || OWNER_TZ;
  const ownerUp = owner ? wakeStartMs(owner, now, ownerTz) : null;
  const ownerHour = localHourIn(ownerTz, now);
  if (ownerUp != null && nowMs >= ownerUp + H_HOUR && ownerHour >= 8 && ownerHour < 20
    && !(await sentToOwner(base44, 'owner_daily', null, nowMs - 20 * H_HOUR))) {
    try {
      // Alerts she already got as their own push are NOT repeated here: the
      // note said "Chad's alarms are going unanswered (1x)" minutes after
      // the alert did (Anna, Oct 28 2026). The note carries only what had no
      // push of its own: captures that never finished, and new signups.
      // A capture whose own alert already went out is left out too (Nov 13
      // 2026: the 1:00 PM alert about one capture and this note about the
      // same capture landed a second apart, and read as two failures).
      let captureAlertTimes: number[] = [];
      try {
        const told = await filterAll(base44.asServiceRole.entities.NotificationLedger, {
          user_email: OWNER_ALERT_EMAIL, kind: 'owner_alert', send_at: { $gte: new Date(nowMs - H_DAY - 3 * H_HOUR).toISOString() },
        });
        captureAlertTimes = told.filter((r: any) => r.title === CAPTURE_ALERT_TITLE).map((r: any) => msOf(r.send_at)).filter((t: number) => Number.isFinite(t));
      } catch (e) {
        console.error('[HEALTH] could not read the capture alerts:', e);
      }
      const dayStalled = (await stalledCaptures(base44, nowMs - H_DAY, nowMs)).filter((s) => realUser(s.email) && !captureWasAlerted(s.atMs, captureAlertTimes));
      const newPeople = allUsers.filter((u: any) => realUser(u?.email) && nowMs - (Date.parse(u.created_date || '') || 0) < H_DAY).map((u: any) => u.email);
      // "Are your reminders helping?" as an alarm (Anna, Nov 1 2026: "keep
      // tabs on how many times the 'are your reminders helping' alarms
      // happen"): how many rang since the last note that counted them, who,
      // and how many in all (AppEvent reminders_helping_sent, written by
      // cronSmartTaskNudge when one goes out). Not a problem, so its own
      // line, and a day with nothing else to say gets a note only for it.
      // Counted up to owner_alert_marks.helping_counted_to, so a day the note
      // didn't go out isn't lost.
      let helpingLine = '';
      let helpingCountedTo = '';
      try {
        const sent = await filterAll(base44.asServiceRole.entities.AppEvent, { event: 'reminders_helping_sent' });
        const atMs = (r: any) => msOf(r?.props?.at || r?.created_date);
        const alarms = sent.filter((r: any) => r?.props?.as === 'alarm' && atMs(r) <= nowMs);
        const fromMs = msOf(marks.helping_counted_to);
        const since = Number.isFinite(fromMs) ? fromMs : nowMs - H_DAY;
        const fresh = alarms.filter((r: any) => atMs(r) > since);
        if (fresh.length) {
          const who = [...new Set(fresh.map((r: any) => String(r.user_email || '')))].filter(Boolean);
          helpingLine = `"Are your reminders helping?" rang as an alarm ${fresh.length}x (${who.slice(0, 3).join(', ')}${who.length > 3 ? ', …' : ''}). ${alarms.length} in all so far.`;
          helpingCountedTo = new Date(nowMs).toISOString();
        }
      } catch (e) {
        console.error('[HEALTH] could not count the helping alarms:', e);
      }
      if (dayStalled.length || helpingLine) {
        const parts: string[] = [];
        if (dayStalled.length) parts.push(`${dayStalled.length} capture(s) never finished: ${dayStalled.slice(0, 2).map((s) => s.email).join(', ')}`);
        // New signups are not a problem: their own labelled line, after the problems.
        let body = parts.length ? `Problems: ${parts.join(' · ')}` : '';
        if (helpingLine) body += `${body ? '\n' : ''}${helpingLine}`;
        if (newPeople.length) body += `\nNew signups (not a problem): ${newPeople.join(', ')}`;
        const title = parts.length ? '🩺 ADHDone yesterday: something was off' : '📊 ADHDone yesterday';
        await pushOwner(base44, 'owner_daily', title, body.slice(0, 480));
        if (helpingCountedTo && ownerRec?.id) {
          marks.helping_counted_to = helpingCountedTo;
          try { await base44.asServiceRole.entities.User.update(ownerRec.id, { owner_alert_marks: marks }); } catch (e) { console.error('[HEALTH] could not save the helping count mark:', e); }
        }
      }
    } catch (e) {
      console.error('[HEALTH] daily note failed:', e);
    }
  }
}

// ── Repeating tasks whose day is over (Anna, Oct 17 2026) ───────────────────
// "once a recurring task passes the point of being due, just erase it and
// reschedule it for the next day". See REPEATING TASKS WHOSE DAY IS OVER in
// the handler for why. A day ends at 4 AM on their clock, the same line the
// app's own repeat code draws (taskRecurrence.jsx): until then it's still
// "last night", and the copy can still be checked off for that day.
const REPEAT_DAY_ENDS_MS = 4 * 60 * 60 * 1000;
const REPEAT_DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const REPEAT_KEY_DAY_MS = 24 * 60 * 60 * 1000;

// What a fresh copy starts with: the day's own history goes with the day.
// The words, notes, pictures and settings stay.
const REPEAT_FRESH_DAY = {
  reminder_count: 0,
  snooze_count: 0,
  consecutive_snoozes: 0,
  dismissed_count: 0,
  ignored_count: 0,
  closed_count: 0,
  later_count: 0,
  later_until: null,
  last_alarm_choice: null,
  snoozed_until: null,
  due_date_pushes: 0,
  last_scheduled_until: null,
  reminder_retry_after: null,
  reminder_scheduling_since: null,
  follow_up_notification_id: null,
};

function repeatKeyMs(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function repeatAddDays(key: string, n: number): string {
  return new Date(repeatKeyMs(key) + n * REPEAT_KEY_DAY_MS).toISOString().slice(0, 10);
}

// A wall-clock time on a day, on their clock, as an instant (the same two-pass
// offset fix as trackerNextAt, so a DST change between is handled).
function repeatWallMs(key: string, minutes: number, timeZone: string): number {
  const asUtc = repeatKeyMs(key) + minutes * 60000;
  let at = asUtc - trackerOffsetMin(asUtc, timeZone) * 60000;
  at = asUtc - trackerOffsetMin(at, timeZone) * 60000;
  return at;
}

function repeatValueKey(v: any, timeZone: string): string | null {
  if (!v) return null;
  const s = String(v);
  if (REPEAT_DATE_ONLY.test(s)) return s;
  const ms = trackerMs(s);
  return Number.isFinite(ms) ? localDateKey(new Date(ms), timeZone) : null;
}

// The day a copy of a repeating task is for, on their clock (the same pick as
// baseOf in taskRecurrence.jsx: an event's time, an all-day task's date,
// otherwise its reminder time).
function repeatDayKey(task: any, timeZone: string): string | null {
  const v = task.classification === 'event' ? (task.event_time || task.next_reminder || task.due_date)
    : task.day_only_task ? (task.due_date || task.next_reminder)
    : (task.next_reminder || task.due_date || task.event_time || task.start_date);
  return repeatValueKey(v, timeZone);
}

// The next day the repeat lands on after `key`. Same steps as the app's own
// (nextDate in taskRecurrence.jsx). `monthDay` is the day of the month a
// monthly task on a date belongs on (monthDayWanted), carried through every
// step so the 31st stays the 31st after a shorter month.
function repeatStep(key: string, task: any, monthDay = 0): string | null {
  const dt = new Date(repeatKeyMs(key));
  const days = Array.isArray(task.recurrence_days)
    ? task.recurrence_days.filter((n: any) => Number.isInteger(n) && n >= 0 && n <= 6) : [];
  switch (task.recurrence_pattern) {
    case 'daily': dt.setUTCDate(dt.getUTCDate() + 1); break;
    case 'every_other_day': dt.setUTCDate(dt.getUTCDate() + 2); break;
    case 'weekdays':
      do { dt.setUTCDate(dt.getUTCDate() + 1); } while (dt.getUTCDay() === 0 || dt.getUTCDay() === 6);
      break;
    case 'weekly':
      if (days.length > 0) {
        let i = 0;
        do { dt.setUTCDate(dt.getUTCDate() + 1); } while (!days.includes(dt.getUTCDay()) && ++i < 7);
      } else {
        dt.setUTCDate(dt.getUTCDate() + 7);
      }
      break;
    case 'every_other_week': dt.setUTCDate(dt.getUTCDate() + 14); break;
    case 'monthly': {
      // A weekday of the month ("the second Tuesday", shared/nthWeekday.ts):
      // that weekday of the next month. Otherwise the same date next month.
      const nth = nthOfTask(task);
      const onNth = nth ? nextMonthNthWeekdayKey(key, nth) : null;
      if (onNth) return onNth;
      // The same DAY next month, or that month's last day when it is shorter
      // (Anna, Nov 14 2026: "they actually mean that same day each month").
      // Adding a month to the date spilled over: Jan 31 became Mar 3.
      const sameDay = nextMonthSameDayKey(key, monthDay || dt.getUTCDate());
      if (sameDay) return sameDay;
      dt.setUTCMonth(dt.getUTCMonth() + 1);
      break;
    }
    case 'yearly': dt.setUTCFullYear(dt.getUTCFullYear() + 1); break;
    default: return null;
  }
  return dt.toISOString().slice(0, 10);
}

// A date on the task moved by whole days on their clock, keeping its time of
// day (or `hhmm` when given). A date-only value stays date-only.
function repeatShift(v: any, days: number, timeZone: string, hhmm: string | null = null): string | null {
  if (!v) return null;
  const s = String(v);
  if (REPEAT_DATE_ONLY.test(s)) return repeatAddDays(s, days);
  const ms = trackerMs(s);
  if (!Number.isFinite(ms)) return null;
  const key = repeatAddDays(localDateKey(new Date(ms), timeZone), days);
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
  const minutes = m ? Number(m[1]) * 60 + Number(m[2]) : localMinutesOfDay(new Date(ms), timeZone);
  return new Date(repeatWallMs(key, minutes, timeZone)).toISOString();
}

// Null while the copy's day isn't over yet, or when it stays where it is.
// Otherwise the day it moves on to, and how many days that is: for an event,
// the first day it happens again from today on; for a task, the day right
// after, as long as the repeat runs on day after day (see below).
function repeatRollFor(task: any, timeZone: string, nowMs: number): { fromKey: string; toKey: string; days: number; monthDay: number | null } | null {
  const fromKey = repeatDayKey(task, timeZone);
  if (!fromKey) return null;
  // A stated multi-day range (a trip Dec 3–7) is over after its last day. An
  // event that runs past midnight is still one night (end_date stays empty).
  let lastKey = fromKey;
  const endKey = repeatValueKey(task.end_date, timeZone);
  if (endKey && endKey > lastKey) lastKey = endKey;
  const todayKey = localDateKey(new Date(nowMs - REPEAT_DAY_ENDS_MS), timeZone);
  if (lastKey >= todayKey) return null;
  let toKey = fromKey;
  // A monthly one on a date: the day of the month it belongs on.
  const wantDay = task.recurrence_pattern === 'monthly' && !nthOfTask(task) ? monthDayWanted(task, fromKey) : 0;
  if (task.classification === 'event') {
    // An event is over once it has happened (there is nothing to check off):
    // on to the next time it happens.
    for (let i = 0; i < 1000 && toKey < todayKey; i++) {
      const next = repeatStep(toKey, task, wantDay);
      if (!next || next <= toKey) return null;
      toKey = next;
    }
    if (toKey < todayKey) return null;
  } else {
    // A task moves on only while its repeat runs from one day straight into
    // the next: every day, Monday to Friday, a Saturday-and-Sunday chore. That
    // next day still rings (Anna, Oct 18 2026: "Anything recurring that has
    // two or more days in succession should be made to still ring the next
    // day"). Where the repeat has a gap (Friday to Monday, once a week, once a
    // month, every other day) the copy stays until it's checked off, and the
    // app makes the next one then, on the right day (Anna, Oct 17 2026:
    // "weekly things and monthly things will easily get lost ... It stays
    // until it's checked off"). A copy found a few days late walks the
    // day-after-day run as far as today, and stops on the last day before a
    // gap.
    for (let i = 0; i < 1000 && toKey < todayKey; i++) {
      const next = repeatStep(toKey, task, wantDay);
      if (!next || next !== repeatAddDays(toKey, 1)) break;
      toKey = next;
    }
    if (toKey === fromKey) return null;
  }
  return { fromKey, toKey, days: Math.round((repeatKeyMs(toKey) - repeatKeyMs(fromKey)) / REPEAT_KEY_DAY_MS), monthDay: monthDayToKeep(wantDay) };
}

// Every active repeating task or event whose day is over and that moves on
// (repeatRollFor), and any left alone because another copy of it already sits
// on that day or later.
function repeatRollPlan(tasks: any[], userMap: Record<string, any>, nowMs: number): { rolls: any[]; twins: any[] } {
  const rolls: any[] = [];
  const twins: any[] = [];
  for (const task of tasks) {
    if (!task || task.status !== 'active' || task.silenced || task.parent_task_id) continue;
    if (!task.recurrence_pattern || task.recurrence_pattern === 'none') continue;
    // Birthdays roll over to next year in the birthday pass.
    if (task.birthday_person || task.is_own_birthday || task.classification === 'birthday') continue;
    // Which ones move on and which stay until checked off: see repeatRollFor.
    // In Focus Mode: setFocusMode puts it back as it was when the session ends.
    if (task.focus_mode_original_interval) continue;
    const owner = userMap[task.created_by] || userMap[task.notification_recipient_email];
    if (!owner || owner.focus_mode_task_id === task.id) continue;
    const tz = userTimeZone(owner);
    const roll = repeatRollFor(task, tz, nowMs);
    if (!roll) continue;
    // Same name AND same time of day: "Take heart pill" at 10 AM and at 10 PM
    // are two tasks, not copies of one (Nov 6 2026: the 10 PM one from Nov 5
    // was never checked off and sat on Nov 5 all day, because the 10 AM one
    // already on Nov 6 was taken for its copy; Anna: "shouldnt it have
    // automatically changed it to today's recurrence"). The app's own copy
    // check (taskRecurrence.findNextCopy) already compares the time.
    const timeOfDay = (t: any) => {
      if (t?.day_only_task) return 'all-day';
      if (/^\d{1,2}:\d{2}$/.test(String(t?.anchor_time || ''))) return String(t.anchor_time).padStart(5, '0');
      const ms = trackerMs(String(t?.event_time || t?.next_reminder || t?.due_date || ''));
      if (!Number.isFinite(ms)) return '';
      const min = localMinutesOfDay(new Date(ms), tz);
      return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
    };
    const twin = tasks.find((o: any) => o && o.id !== task.id && o.status === 'active' && !o.parent_task_id
      && o.created_by === task.created_by && o.title === task.title && o.recurrence_pattern === task.recurrence_pattern
      && timeOfDay(o) === timeOfDay(task)
      && (repeatDayKey(o, tz) || '') >= roll.toKey);
    if (twin) { twins.push({ task, twin }); continue; }
    rolls.push({ task, owner, tz, roll });
  }
  return { rolls, twins };
}

// The change that moves a copy on to its new day, and the pushes of the old
// day still ahead that have to be cancelled.
function repeatMove(fresh: any, owner: any, timeZone: string, roll: { days: number; monthDay?: number | null }, nowMs: number): { moved: any; cancel: string[] } {
  const days = roll.days;
  const anchor = /^\d{1,2}:\d{2}$/.test(String(fresh.anchor_time || '')) ? String(fresh.anchor_time) : null;
  const rhythm = !!fresh.reminder_interval && fresh.reminder_interval !== 'once';
  const moved: any = { ...REPEAT_FRESH_DAY, prep_questions: [], onesignal_notification_ids: [] };
  // A monthly one on the 29th, 30th or 31st remembers that day, so a round a
  // shorter month put on its last day goes back to it (shared/nthWeekday.ts).
  if (roll.monthDay) moved.recurrence_month_day = roll.monthDay;
  for (const f of ['due_date', 'event_time', 'end_time', 'end_date', 'start_date']) {
    if (fresh[f]) moved[f] = repeatShift(fresh[f], days, timeZone);
  }
  // A rhythm ("every hour until it's done") starts again at the time they gave.
  if (fresh.next_reminder) moved.next_reminder = repeatShift(fresh.next_reminder, days, timeZone, rhythm ? anchor : null);
  // The day's reminders move with it: the same times on the new day, the same
  // words, not booked yet (the promotion pass books them). Ones already past
  // on the new day are dropped.
  const old = Array.isArray(fresh.reminder_schedule) ? fresh.reminder_schedule : [];
  const schedule: any[] = [];
  old.forEach((e: any, i: number) => {
    if (!e || !e.send_at) return;
    const at = repeatShift(e.send_at, days, timeZone);
    const atMs = at ? Date.parse(at) : NaN;
    if (!Number.isFinite(atMs) || atMs <= nowMs) return;
    const { book_error, scheduled, ...rest } = e;
    schedule.push({ ...rest, send_at: at, notification_id: `planned_${fresh.id}_r${i}_${atMs}` });
  });
  // Nothing carried over (an earlier day had its time already past): the one
  // reminder at the time they set, when they set one.
  if (schedule.length === 0 && anchor) {
    const own = atItsOwnTimeEntry({ ...fresh, ...moved }, owner);
    if (own && Date.parse(own.send_at) > nowMs) schedule.push(own);
  }
  moved.reminder_schedule = schedule;
  const cancel: string[] = old
    .filter((e: any) => isBookedId(e?.notification_id) && Date.parse(e?.send_at) > nowMs)
    .map((e: any) => String(e.notification_id));
  if (rhythm && fresh.last_scheduled_until && Date.parse(fresh.last_scheduled_until) > nowMs) {
    for (const id of fresh.onesignal_notification_ids || []) if (isBookedId(id)) cancel.push(String(id));
  }
  return { moved, cancel: [...new Set(cancel)] };
}

// ── A repeating event whose reminders are on another day than the event ─────
// See A REPEATING EVENT WHOSE REMINDERS STAYED BEHIND in the handler.
// Changed in the last couple of minutes: the app may be in the middle of
// saving the event's new date and then its new reminders. Looked at next run.
const EVENT_PLAN_SETTLE_MS = 2 * 60 * 1000;
const PLAN_AT_START = new Set(['at the time', 'right now', 'at scheduled time']);
const PLAN_DAY_OF = new Set(['morning of', 'day of']);

// The day an event's reminders were written for, on their clock, read from the
// one reminder that is tied to the event itself. A timed event: the reminder
// at its start ("at the time" rings a minute before the start, older ones on
// the minute), and only while it still rings at the event's own clock time. An
// all-day event: its morning-of reminder. Null when the plan has no such
// reminder, or two that disagree: nothing is known then and the plan is left
// alone (a plan the person rebuilt their own way, a series whose clock time
// changed too).
function eventPlanDayKey(task: any, timeZone: string): string | null {
  const plan = Array.isArray(task?.reminder_schedule) ? task.reminder_schedule : [];
  const startMs = trackerMs(task?.event_time);
  const timed = Number.isFinite(startMs) && !task.day_only_task;
  const startMin = timed ? localMinutesOfDay(new Date(startMs), timeZone) : -1;
  let key: string | null = null;
  for (const e of plan) {
    const ms = trackerMs(e?.send_at);
    if (!Number.isFinite(ms)) continue;
    const label = String(e?.label || '').split('·')[0].trim().toLowerCase();
    let k: string | null = null;
    if (timed && PLAN_AT_START.has(label)) {
      for (const lead of [60 * 1000, 0]) {
        const at = new Date(ms + lead);
        if (localMinutesOfDay(at, timeZone) === startMin) { k = localDateKey(at, timeZone); break; }
      }
    } else if (!timed && PLAN_DAY_OF.has(label)) {
      k = localDateKey(new Date(ms), timeZone);
    }
    if (!k) continue;
    if (key && key !== k) return null;
    key = k;
  }
  return key;
}

// Every active repeating event with its date ahead whose reminders are written
// for another day than the event's (eventPlanDayKey), and how many days apart.
function eventPlanMoves(tasks: any[], userMap: Record<string, any>, nowMs: number): any[] {
  const out: any[] = [];
  for (const task of tasks) {
    if (!task || task.status !== 'active' || task.silenced || task.parent_task_id) continue;
    if (task.classification !== 'event' || task.reminder_interval !== 'once') continue;
    if (!task.recurrence_pattern || task.recurrence_pattern === 'none') continue;
    if (task.birthday_person || task.is_own_birthday || task.focus_mode_original_interval) continue;
    // No reminders: nothing to move, and a plan the person emptied stays empty.
    if (!Array.isArray(task.reminder_schedule) || task.reminder_schedule.length === 0) continue;
    const owner = userMap[task.created_by] || userMap[task.notification_recipient_email];
    if (!owner || owner.focus_mode_task_id === task.id) continue;
    // Its day is here or over: the repeat pass moves it on, reminders and all.
    const whenMs = trackerMs(task.event_time || task.next_reminder || task.due_date);
    if (!Number.isFinite(whenMs) || whenMs <= nowMs) continue;
    if (isBeingScheduledElsewhere(task, nowMs)) continue;
    const changedMs = trackerMs(task.updated_date);
    if (Number.isFinite(changedMs) && nowMs - changedMs < EVENT_PLAN_SETTLE_MS) continue;
    const tz = userTimeZone(owner);
    const toKey = repeatDayKey(task, tz);
    const fromKey = eventPlanDayKey(task, tz);
    if (!toKey || !fromKey || toKey === fromKey) continue;
    const days = Math.round((repeatKeyMs(toKey) - repeatKeyMs(fromKey)) / REPEAT_KEY_DAY_MS);
    out.push({ task, owner, tz, fromKey, toKey, days });
  }
  return out;
}

// The change that puts an event's reminders on the event's day: each one the
// same number of days on, at the same time on their clock, not booked yet (the
// promotion pass books them); ones already past there are dropped. And the old
// day's pushes still on the books, to cancel. The same move repeatMove makes
// for the reminders; nothing else on the event changes.
function eventPlanMove(fresh: any, timeZone: string, days: number, nowMs: number): { moved: any; cancel: string[] } {
  const old = Array.isArray(fresh.reminder_schedule) ? fresh.reminder_schedule : [];
  const schedule: any[] = [];
  old.forEach((e: any, i: number) => {
    if (!e || !e.send_at) return;
    const at = repeatShift(e.send_at, days, timeZone);
    const atMs = at ? Date.parse(at) : NaN;
    if (!Number.isFinite(atMs) || atMs <= nowMs) return;
    const { book_error, scheduled, ...rest } = e;
    schedule.push({ ...rest, send_at: at, notification_id: `planned_${fresh.id}_m${i}_${atMs}` });
  });
  const cancel: string[] = old
    .filter((e: any) => isBookedId(e?.notification_id) && Date.parse(e?.send_at) > nowMs)
    .map((e: any) => String(e.notification_id));
  return { moved: { reminder_schedule: schedule, onesignal_notification_ids: [] }, cancel: [...new Set(cancel)] };
}

// ── A heads-up that something else has landed on ────────────────────────────
// See A HEADS-UP SOMETHING ELSE HAS LANDED ON in the handler.
const HEADS_UP_LOOK_AHEAD_MS = 26 * 60 * 60 * 1000;
const HEADS_UP_MIN_LEAD_MS = 10 * 60 * 1000;
const HEADS_UP_LABEL = /night before|morning of/i;

// Of the pushes booked ahead (send-ledger rows), every event heads-up (the
// night before, the morning of, the prep ask: a time the app picked, never one
// they picked) that shares its minute with another push to the same person.
// When every push in the minute is a heads-up, the one for the soonest event
// keeps the minute and the rest move.
// A BIRTHDAY'S HEADS-UPS too (Nov 27 2026: a birthday's "is tomorrow" and a
// payday reminder at a time the person set both went out at 9:00 AM, and Anna
// got "two pushes in the same minute"; the birthday's was booked first, so
// nothing moved it). Its "1 week before", "1 day before" and "Day of" go at
// the birthday's own time of day, which is the app's 9:00 AM unless the person
// changed it on the birthday's card. Only at 9:00 AM (where they are) is it
// taken as the app's pick and moved; any other time is theirs and never moves.
// (A person who picked 9:00 AM themselves can't be told apart from the default;
// theirs would move on a day it shares a minute with another push.) The
// "Write a text" reminders on the day keep their every-3-hours times.
// The next morning's case: two birthdays the same day, one's "Day of" and the
// other's first "Write a text" both at 9:00 AM.
const BIRTHDAY_HEADS_UP_LABEL = /^(1 (week|day) before|day of)$/i;
function isBirthdayTask(task: any): boolean {
  return task?.classification === 'birthday' || !!task?.birthday_person;
}
function localHHMM(ms: number, tz: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms));
  } catch (_) {
    return '';
  }
}
function stackedHeadsUpsIn(rows: any[], tasks: any[], tzOf: (email: string) => string = () => 'America/Chicago'): { row: any; task: any; index: number }[] {
  const taskById: Record<string, any> = {};
  for (const t of tasks) if (t?.id) taskById[t.id] = t;
  const byMinute: Record<string, any[]> = {};
  for (const r of rows) {
    const ms = Date.parse(r?.send_at || '');
    if (!r?.user_email || !r.notification_id || !Number.isFinite(ms) || String(r.kind || '').startsWith('owner_')) continue;
    (byMinute[`${r.user_email}|${Math.floor(ms / 60000)}`] ||= []).push(r);
  }
  const out: { row: any; task: any; index: number }[] = [];
  for (const list of Object.values(byMinute)) {
    if (list.length < 2) continue;
    const movable = list.map((row: any) => {
      const task = row.task_id ? taskById[row.task_id] : null;
      if (!task || task.status !== 'active' || task.silenced) return null;
      const birthday = isBirthdayTask(task);
      if (task.classification !== 'event' && !birthday) return null;
      const plan = Array.isArray(task.reminder_schedule) ? task.reminder_schedule : [];
      const index = plan.findIndex((e: any) => String(e?.notification_id || '') === String(row.notification_id));
      const entry = index >= 0 ? plan[index] : null;
      if (!entry || entry.their_time === true) return null;
      if (birthday) {
        if (!BIRTHDAY_HEADS_UP_LABEL.test(String(entry.label || ''))) return null;
        if (localHHMM(Date.parse(row.send_at), tzOf(String(row.user_email))) !== '09:00') return null;
      } else if (!HEADS_UP_LABEL.test(String(entry.label || ''))) return null;
      return { row, task, index };
    }).filter(Boolean) as { row: any; task: any; index: number }[];
    if (!movable.length) continue;
    const startOf = (m: { task: any }) => trackerMs(m.task.event_time || m.task.next_reminder);
    const moving = movable.length === list.length ? [...movable].sort((a, b) => startOf(a) - startOf(b)).slice(1) : movable;
    for (const m of moving) out.push(m);
  }
  return out;
}

async function stackedHeadsUps(base44: any, tasks: any[], nowMs: number, tzOf?: (email: string) => string): Promise<{ row: any; task: any; index: number }[]> {
  const rows = await filterAll(base44.asServiceRole.entities.NotificationLedger, {
    send_at: { $gte: new Date(nowMs + HEADS_UP_MIN_LEAD_MS).toISOString(), $lte: new Date(nowMs + HEADS_UP_LOOK_AHEAD_MS).toISOString() },
  });
  return stackedHeadsUpsIn(rows, tasks, tzOf);
}

// The first free minute near a heads-up for it to move to: later first,
// earlier if it must, never in their quiet hours, never within half an hour of
// the event itself, never in the next few minutes. The same steps schedulePush
// takes when a heads-up is the one booked second. Null when there is none.
async function freeMinuteFor(base44: any, row: any, task: any, owner: any, nowMs: number): Promise<string | null> {
  const tz = userTimeZone(owner);
  const quiet = resolveQuietHours(owner);
  // A birthday has no start to keep clear of: its reminders ARE the day's.
  const startMs = isBirthdayTask(task) ? NaN : trackerMs(task.event_time || task.next_reminder);
  const wantMs = Date.parse(row.send_at);
  for (const shiftMin of [25, 50, 75, -25, -50]) {
    const t = wantMs + shiftMin * 60 * 1000;
    if (t <= nowMs + 5 * 60 * 1000) continue;
    if (Number.isFinite(startMs) && t >= startMs - 30 * 60 * 1000) continue;
    if (quiet.enabled && isInQuietHours(new Date(t), quiet.startMin, quiet.endMin, tz)) continue;
    const gate = await ledgerCheck(base44, { email: String(row.user_email), taskId: String(task.id), kind: 'task_checkin', sendAt: new Date(t).toISOString() });
    if (gate.allowed) return new Date(t).toISOString();
  }
  return null;
}

// ── A task's own time ─────────────────────────────────────────────────────────
// A one-time task with a clock time of its own (not all day, not a "by"
// deadline): the one kind of ordinary task that gets a reminder booked ahead,
// at that time (Anna, Oct 12 2026). Same test as Smart Reminders' isAtTime.
function hasItsOwnTime(task: any): boolean {
  return task?.reminder_interval === 'once' && !task.day_only_task && task.deadline_style !== 'by';
}

// That one reminder, as a PLANNED entry the promotion loop books once it's
// inside OneSignal's window. Null when the task has no time of its own, or the
// app picked a time that falls in their quiet hours.
function atItsOwnTimeEntry(task: any, owner: any): any | null {
  if (!hasItsOwnTime(task) || !task.next_reminder) return null;
  const at = new Date(task.next_reminder);
  if (!Number.isFinite(at.getTime())) return null;
  const timeZone = userTimeZone(owner);
  const quiet = resolveQuietHours(owner);
  if (!isTimeTheySet(task, at.getTime(), timeZone) && quiet.enabled
      && isInQuietHours(at, quiet.startMin, quiet.endMin, timeZone)) return null;
  const full = (task.title || '').trim() || 'your task';
  const t = full.length > 40 ? `${full.slice(0, 37)}...` : full;
  return {
    notification_id: `planned_${task.id}_at_${at.getTime()}`,
    send_at: at.toISOString(),
    label: 'at the time',
    notification_title: `🔔 ${t}`,
    notification_body: `It's time — "${t}". You've got this! 💪`,
  };
}

// Redeployed Nov 4 2026: shared/reminderTitle.ts lets the iPhone app ring (phoneCanRing).
// Redeployed Nov 5 2026 (evening): shared/reminderTitle.ts tells the reminder-words model the task's corrected name beats the words it was first typed with.
