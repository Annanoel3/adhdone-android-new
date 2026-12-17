// LATER BREAKS DOUBLE (Anna, Dec 14 2026).
//
// Each "not now" on a task (Later, or a snooze) buys it a quiet stretch
// (cancelTaskNotifications, "Not now"). Its length is judged from what the
// task is (shared/notNowBreak.ts), with her Oct 20 table as the limit. Until
// now a second, third or fourth one the same day only had to be no SHORTER
// than the one before it.
//
// What was found, Dec 13 2026, on her own phone account: her daily vitamins
// (set for 11:00 AM, "keep reminding me until I finish") rang 6 times from
// 11:00 AM to 4:09 PM. She pressed Later 5 times and the judged stretches were
// 30, 45, 60, 60 and 60 minutes. The judge's own reasons said "a bit more
// room" on the fourth and fifth and gave the same hour. Her words on Oct 19
// 2026 about the same thing: "it becomes harassment once a user presses a
// later or time button".
//
// Her yes: "Yes, I want later breaks to be double the amount of time as the
// last one, but it still needs to be judged from what the task is." And what
// the judging means: a task they gave a clock time every day is reminded
// "quite often because they wanted it to be a certain time every day"; "if
// it's something without a time but for the day, it's kind of more relaxed,
// unless it sounds like something the user wanted to do immediately."
//
// THE RULE. The day's first quiet stretch on a task is judged, as before.
// Each one after it that day is at least DOUBLE the one before it: 30 minutes,
// 1 hour, 2 hours, 4 hours. The judge is still asked every time and may say
// longer; it can no longer say less. No answer from the judge: double, when
// the one before it is known (before this: the table's own length). Her table
// is still the limit, so a doubled stretch never runs past it.
//
// NOT part of it:
//  - a RIGHT THEN come-back (5 then 10 minutes, shared/rightThen.ts) is not
//    one of the day's stretches: never doubled, never doubled from;
//  - a snooze pressed again when it rings back is the same "not now" and keeps
//    its length (grow = false);
//  - a new day starts over;
//  - the time they set for the task today still rings through any stretch
//    (clipToTheirTime in cancelTaskNotifications), as before.
//
// THIS REMOVES rings on purpose (said to her first, RULES.md section 9): with
// her presses of Dec 13 the vitamins ring 4 times by 4 PM, not 6.
//
// WHAT A RING-OUT KEEPS (Dec 17 2026). The length of the day's last quiet
// stretch was read off the task's last alarm record, and that record is
// replaced whenever the alarm rings out, is closed or is stopped. Found on her
// own phone account, Dec 16 2026: daily pills, Later three times (20, 40 and
// 80 minutes, each double the one before), then the alarm rang out twice, and
// the fourth Later got 60 minutes: the 80 was no longer on the task, so the
// judge was asked as if it were the day's first. Now a record that is not a
// quiet stretch itself carries the day's last one along (carriedBreak), and
// the next "not now" doubles from it: 160 there, not 60.
//
// No imports: docs/smart-reminders/laterDouble.test.ts runs this file as is.

export const LATER_GROWTH = 2;

// A time as the platform stores it (it can come back with no zone letter; UTC).
function ms(v: any): number {
  if (!v) return NaN;
  const s = String(v);
  return Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
}

// How long the quiet stretch before this one was, in minutes, when the task
// had one today (`day`: their local date, the same key as Task.not_now_day).
// NaN when there was none, or its length can't be told.
export function lastBreakMinutes(task: any, day: string): number {
  if (!task || !day || task.not_now_day !== day) return NaN;
  const c = task.last_alarm_choice;
  if (!c || typeof c !== 'object') return NaN;
  // The day's last stretch, carried along by a record that is not one itself
  // (carriedBreak below). NaN when it carries none, or one from another day.
  const carried = Number(c.last_break_minutes);
  const older = c.last_break_day === day && Number.isFinite(carried) && carried > 0 ? Math.round(carried) : NaN;
  // A RIGHT THEN come-back is not one of the day's stretches.
  if (c.right_then) return older;
  const kept = Number(c.break_minutes);
  if (Number.isFinite(kept) && kept > 0) return Math.round(kept);
  // A Later whose length came from the table (no judged answer was kept):
  // what it actually got, from the press to the end of the stretch.
  if (c.choice === 'later') {
    const got = (ms(c.until) - ms(c.at)) / 60000;
    if (Number.isFinite(got) && got > 0 && got <= 24 * 60) return Math.round(got);
  }
  return older;
}

// What a record that is not a quiet stretch itself (the alarm rang out, was
// closed or stopped, or came back RIGHT THEN) keeps from the one it replaces:
// the day's last stretch and its day, so the next "not now" still doubles
// from it. {} when the task had no stretch on its not-now day.
export function carriedBreak(task: any): { last_break_minutes?: number; last_break_day?: string } {
  const day = String(task?.not_now_day || '');
  if (!day) return {};
  const n = lastBreakMinutes(task, day);
  return Number.isFinite(n) && n > 0 ? { last_break_minutes: n, last_break_day: day } : {};
}

// The least this stretch may be because of the one before it, in minutes:
// double it, or the limit when double is more than the limit. null when there
// was no stretch before it today.
export function doubledFloor(prev: number, limit: number): number | null {
  if (!Number.isFinite(prev) || prev <= 0 || !Number.isFinite(limit) || limit <= 0) return null;
  return Math.min(Math.round(limit), Math.round(prev * LATER_GROWTH));
}

// The length of this quiet stretch, in minutes.
//  judged: the model's answer (null = none came in time).
//  prev:   the stretch before it today (NaN = none, or not known).
//  limit:  her table's length for this press, the most it may be.
//  grow:   false for a snooze pressed again in the same run (the same "not
//          now"): then it is only never shorter than before, as it always was.
// null = nothing to go on, and the caller uses the table's own length.
export function grownMinutes(judged: number | null, prev: number, limit: number, grow = true): number | null {
  if (!Number.isFinite(limit) || limit <= 0) return null;
  const cap = Math.round(limit);
  const has = judged !== null && Number.isFinite(Number(judged)) && Number(judged) > 0;
  const j = has ? Math.round(Number(judged)) : 0;
  const known = Number.isFinite(prev) && prev > 0;
  if (!known) return has ? Math.min(cap, j) : null;
  if (!grow) return has ? Math.min(cap, Math.max(Math.round(prev), j)) : null;
  return Math.min(cap, Math.max(Math.round(prev * LATER_GROWTH), j));
}
