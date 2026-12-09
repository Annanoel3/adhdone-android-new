// ONE LIVE ALARM PER TASK: is an earlier ringing Smart Reminder about this
// task still up on their phone? cronSmartTaskNudge holds the next ringing one
// about that task while it is.
//
// WHY THE HOLD EXISTS (Oct 8 2026): a Smart Reminder that rings as an alarm
// stays on the phone until they deal with it. A second ringing one about the
// same task landed on top of the first ("Take Pills": two alarms a minute
// apart, again and again). So the next one waits for the first.
//
// Until Dec 8 2026 the first one counted as still up until one of three
// things happened: they opened the app, the phone reported what became of
// THAT alarm (Later, Done, Home or Back, a ring-out), or 24 hours went by.
//
// THE HOLE (Anna, Dec 8 2026: "Is adhdone focusing a lot on my vitamins
// recently and not on other stuff?"): an alarm whose own report never comes
// held every Smart Reminder about its task for a whole day. Her heart pill
// alarm of Dec 7, 10:59 PM went to a phone that had not been heard from in
// three days, and no answer to it ever came. On Dec 8 she was back and
// answering alarms all day (Later on six vitamins alarms). The planner
// picked the heart pill seven times, six of them were held by that one
// unanswered alarm until they went stale and were thrown away, and none went
// out: a high-priority daily pill got no Smart Reminder while vitamins got
// seven. The same thing on Dec 3: one heart pill alarm with no report, six
// more held. Her rule (Oct 10 2026): skipped reminders are worse than too
// many.
//
// THE RULE NOW: one more thing ends the hold. THEY, OR THEIR PHONE, HAVE BEEN
// HEARD FROM SINCE. Any of these, dated at least HEARD_AFTER_MS after that
// alarm went out:
//  - an answer or a ring-out their phone reported about ANY of their tasks;
//  - any other sign of them the away rules already count: a task finished,
//    something added from outside the app.
// A phone that is reporting what became of other alarms would have reported
// this one too if it were still up, so it rang out unreported or never
// arrived. The few minutes' margin is for two alarms up at nearly the same
// time: an answer to the other one says nothing yet about this one.
//
// WHAT DOES NOT CHANGE: a phone nobody has heard from (off, dead, left at
// home) still holds, so alarms do not pile up waiting for it to be switched
// back on (Dec 5 to 7 2026: 22 held that way, rightly). An alarm's own
// report, an app open and the 24 hours end the hold exactly as before. Only
// Smart Reminders that ring are held at all; reminders at times they set and
// regular notifications never were.
// Tests: docs/smart-reminders/liveAlarm.test.ts.

// An alarm older than this no longer holds anything.
export const LIVE_ALARM_WINDOW_MS = 24 * 60 * 60 * 1000;
// How long after an alarm went out a sign of them has to be dated to end its
// hold. An alarm rings for about a minute.
export const HEARD_AFTER_MS = 5 * 60 * 1000;

export type LiveAlarmAsk = {
  // When each ringing Smart Reminder about this task went out (ms).
  rangAts: number[];
  nowMs: number;
  // When they last opened the app (ms), or NaN.
  seenAt: number;
  // When their phone last reported anything about THIS task's alarm (ms), or NaN.
  choiceAt: number;
  // The latest times they or their phone were heard from about anything (ms);
  // entries that are not numbers are ignored.
  heardAts?: number[];
};

// The latest real time in a list, or NaN.
export function latestOf(list: any): number {
  let best = NaN;
  for (const v of Array.isArray(list) ? list : []) {
    if (typeof v === 'number' && Number.isFinite(v) && !(best >= v)) best = v;
  }
  return best;
}

// Is a ringing Smart Reminder about this task still up on their phone?
export function alarmStillUp(o: LiveAlarmAsk): boolean {
  if (!o || !Number.isFinite(o.nowMs)) return false;
  const heardAt = latestOf(o.heardAts);
  for (const at of Array.isArray(o.rangAts) ? o.rangAts : []) {
    if (typeof at !== 'number' || !Number.isFinite(at)) continue;
    // A day old: gone.
    if (!(at > o.nowMs - LIVE_ALARM_WINDOW_MS)) continue;
    // They opened the app since.
    if (Number.isFinite(o.seenAt) && at <= o.seenAt) continue;
    // The phone reported what became of it.
    if (Number.isFinite(o.choiceAt) && o.choiceAt >= at) continue;
    // They or their phone have been heard from since.
    if (Number.isFinite(heardAt) && heardAt >= at + HEARD_AFTER_MS) continue;
    return true;
  }
  return false;
}
