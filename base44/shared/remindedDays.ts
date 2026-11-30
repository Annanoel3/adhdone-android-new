// DAYS OF REMINDERS, STILL NOT DONE: ONE A DAY FROM DAY 3, A QUESTION ON DAY 7
// (Anna, Nov 29 2026: "Yes on the fix for a billion notifications. But id say
// it waits until like day 7 to ask if they still want it. So, on day 3, it
// becomes one reminder a day until day 7 when it asks if they still want it.
// Make sure this doesnt accidentally apply to something someone wanted to do
// long term. .. on day 7, it can ask to go to back burner."
// The same day: "Marked urgent makes sense. Id want someone to have something
// urgent in their face"; "High should be treated differently too. On day 3,
// high priority turns into 2 reminders a day and on day 7 they get asked if
// its still high priority. If they say yes, continue with 2 a day. If they
// say no, go down to 1 a day or ask them to put on back burner."; and "Idk
// if pressing later or snooze should bring things back on normal reminders.
// I actually think it should maybe always follow the rules we just set until
// the task is checked off or put on the back burner.. or deleted.")
//
// Under PLANNER V2 a task put off on 3 days is no longer held to one mention
// a day (the planner is told the fact and judges), and someone on regular
// notifications is read as "saw it, put it off, bring it back" every time.
// So one task could get several Smart Reminders a day, day after day, without
// ever getting done.
//
// THE RULE, per task, for Smart Reminders' own mentions only:
//  - A REMINDED DAY is one of the owner's days on which a Smart Reminder
//    about the task went out and the task was still not done when that day
//    ended. What they did with the reminder makes no difference: Later, a
//    snooze, Stop, Home/Back, letting it ring out or nothing at all. Pressing
//    Later is not doing it.
//  - Two reminded days behind it (REMINDED_CAP_AFTER): from its next reminded
//    day (day 3) at most ONE Smart Reminder about it goes out a day, or TWO
//    for a high-priority task (dailyCap). cronSmartTaskNudge enforces that
//    when it plans and again right before a send, and tells the planner,
//    which picks the moments. It still gets its one every day.
//  - Six behind it (REMINDED_ASK_AFTER): on day 7 one of that day's goes out
//    as a question instead. It reaches them the way their reminders do
//    (questionRings; Anna, Nov 29 2026: "Day 7 question should go out on
//    alarms if the user is on alarms and should go out on a notification if
//    the user is on notifications"): a full-screen alarm with the two answers
//    on it for someone on alarms, a regular notification with the two
//    answers as its buttons for anyone else. Asked ONCE per task, ever; with
//    no answer it stays as it is.
//      high priority: "Is this still high priority?" Yes / No. Yes: it stays
//        high and stays on two a day. No: it becomes medium priority and one
//        a day, and the app offers the Back Burner then and there.
//      anything else: "Still want to do this?" Keep reminding me / Back
//        Burner. Keep: it stays on the list, on one a day.
//    The stillWant function records the answer.
//  - It stays that way until the task is done, moved to the Back Burner or
//    deleted. Two things start the count over, because they are new
//    information: an EDIT (its wording, priority, date, their own words
//    about reminding it, its tag) and a STEP of it checked off. A trip to
//    the Back Burner starts it over too. Nothing they press on a reminder
//    does.
//  - A snooze they pick still rings again on the phone's own timer. That is
//    the same reminder coming back, not a new Smart Reminder, so it is never
//    counted and never held.
//
// NEVER COUNTED, NEVER HELD TO ONE A DAY, NEVER ASKED (leftAlone):
//  - a task marked urgent (her words above);
//  - anything that repeats, a goal's step, a task they gave their own words
//    about reminding ("keep reminding me until I finish"), since those are
//    what someone means to keep getting for a long time;
//  - events and birthdays (they have their own reminders).
// A task with a date: nothing counts and nothing is held back while that
// date is still ahead, or on the day itself (her rule: on the due day,
// remind hard). Counting starts the day after. REMINDED_BEFORE_DUE = true
// would count and hold the days before the date too (never the day itself);
// the question still waits until the date has passed.
// Reminders at a time they set, rhythms they chose and every other
// notification are not Smart Reminders and are never touched.
//
// HOW IT IS KEPT (Task.reminded_run): { days, print, through, at }. print is
// a snapshot of what an edit changes (editPrint), taken when the run was last
// written: if the task reads differently now, it was edited or a step was
// checked off since, and the run counts for nothing until the next day's
// judging starts it over. The first snapshot is taken when the task's first
// Smart Reminder goes out; each of the owner's days is judged once it is
// over (judgeRun).

export const REMINDED_CAP_AFTER = 2;
export const REMINDED_ASK_AFTER = 6;
export const REMINDED_BEFORE_DUE = false;
// How many Smart Reminders a day a held task gets.
export const REMINDED_DAILY = 1;
export const REMINDED_DAILY_HIGH = 2;
export function dailyCap(task: any): number {
  return task?.urgency === 'high' ? REMINDED_DAILY_HIGH : REMINDED_DAILY;
}
// Which day-7 question a task gets.
export type StillWantKind = 'still_high' | 'still_want';
export function questionFor(task: any): StillWantKind {
  return task?.urgency === 'high' ? 'still_high' : 'still_want';
}
// How the day-7 question reaches them: the way their reminders do (her words
// at the top). An alarm when this task rings as one for them: the task's own
// alarm switch first (Task.alert_style), otherwise their setting
// (User.alarm_mode). Only the Android app can ring a notification, and only
// from the build whose alarm screen shows the question's two answers
// (`fromBuild`); anyone else gets the regular notification. How that day's
// reminder would have come (the eased plan's quiet notice, a light mention)
// plays no part.
export function questionRings(task: any, user: any, fromBuild: number): boolean {
  const onAlarms = task?.alert_style === 'alarm' || (task?.alert_style !== 'notification' && user?.alarm_mode === 'alarm');
  return !!onAlarms && user?.app_platform === 'android' && Number(user?.app_build) >= fromBuild;
}

export type RemindedRun = { days: string[]; print: string; through: string; at: string };

const msOf = (v: any): number => {
  if (!v) return NaN;
  const s = String(v);
  return Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
};

// What an edit changes: its wording, priority, date, their own words about
// reminding it, its tag, and its steps (one checked off is progress).
const EDIT_FIELDS = ['title', 'urgency', 'original_input', 'description', 'notes', 'due_date', 'event_time', 'start_date', 'reminder_wish', 'tag'];
function hash(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
export function editPrint(task: any, steps: any[] = []): string {
  const fields = EDIT_FIELDS.map((f) => {
    const v = task?.[f];
    return v === undefined || v === null || v === '' ? null : v;
  });
  const list = (Array.isArray(steps) ? steps : []).map((x: any) => `${x?.id}:${x?.status}:${x?.title}`).sort();
  return hash(JSON.stringify([fields, list]));
}

// Why this task is never part of the rule, or '' when it is.
export function leftAlone(task: any): string {
  if (!task) return 'gone';
  if (task.classification === 'event' || task.classification === 'birthday' || task.birthday_person) return 'event';
  if (task.urgency === 'urgent') return 'urgent';
  if (task.recurrence_pattern && task.recurrence_pattern !== 'none') return 'repeats';
  if (task.goal_id || task.goal_step_id || String(task.goal_context || '').trim()) return 'goal';
  // "ASAP, no due date: start now" is the parser's stock phrase for a bare
  // "asap", not their own words about reminding.
  const wish = String(task.reminder_wish || '').trim();
  if (task.quiet_hours_exempt === true || (wish && !/^asap, no due date: start now$/i.test(wish))) return 'asked';
  return '';
}

export function readRun(task: any): RemindedRun | null {
  const r = task?.reminded_run;
  if (!r || typeof r !== 'object' || typeof r.print !== 'string' || typeof r.through !== 'string' || !r.through) return null;
  const days = Array.isArray(r.days) ? r.days.filter((d: any) => typeof d === 'string') : [];
  return { days: [...new Set<string>(days)].sort(), print: r.print, through: r.through, at: String(r.at || '') };
}

// Was the task edited, or a step of it checked off, since the run was last
// written? (Nothing pressed on a reminder counts: see the top.)
export function changedSince(task: any, steps: any[], run: RemindedRun): boolean {
  return run.print !== editPrint(task, steps);
}

// "No" to "Is this still high priority?" makes the task medium priority
// (the stillWant function). That is their answer to the app's question, not
// an edit that starts the count over, so the snapshot is moved along with
// it: the run to save next to the new priority, or null when there is none
// to keep (no snapshot, or the task had already been edited).
export function runAfterPriority(task: any, steps: any[], urgency: string): RemindedRun | null {
  const run = readRun(task);
  if (!run || changedSince(task, steps, run)) return null;
  return { ...run, print: editPrint({ ...task, urgency }, steps) };
}

// The reminded days that count right now ([] the moment it is edited).
export function remindedDays(task: any, steps: any[] = []): string[] {
  const run = readRun(task);
  if (!run || leftAlone(task) || changedSince(task, steps, run)) return [];
  return run.days;
}

// The day before one of the owner's dates (YYYY-MM-DD).
export function dayBefore(day: string): string {
  const ms = Date.parse(`${day}T00:00:00Z`);
  return Number.isFinite(ms) ? new Date(ms - 24 * 60 * 60 * 1000).toISOString().slice(0, 10) : day;
}

// The first snapshot, taken when a Smart Reminder about the task goes out and
// it has none. `earlierToday`: another one already went out about it today
// before there was a snapshot, so today can't be judged and doesn't count.
export function firstRun(task: any, steps: any[], todayStr: string, earlierToday: boolean, atIso: string): RemindedRun {
  return { days: [], print: editPrint(task, steps), through: earlierToday ? todayStr : dayBefore(todayStr), at: atIso };
}

// A date still ahead of `day`, or on it: that day is never a reminded day
// and nothing is held back on it.
function dateSpares(dateDay: string, day: string): boolean {
  if (!dateDay) return false;
  return dateDay === day || (dateDay > day && !REMINDED_BEFORE_DUE);
}

// Judging the days that are over. `sendDays`: the owner's days a Smart
// Reminder about the task went out on. `dateDay`: the day of the task's own
// date, '' when it has none. Returns the run to save, or null when there is
// no finished day left to judge (or no snapshot to judge it against).
export function judgeRun(task: any, steps: any[], sendDays: string[], todayStr: string, dateDay: string, atIso: string): RemindedRun | null {
  const run = readRun(task);
  if (!run) return null;
  const fresh = [...new Set((sendDays || []).filter((d) => typeof d === 'string' && d > run.through && d < todayStr))].sort();
  if (!fresh.length) return null;
  const over = !!leftAlone(task) || changedSince(task, steps, run);
  const days = over ? [] : [...run.days];
  if (!over) {
    for (const d of fresh) {
      if (dateSpares(dateDay, d)) continue;
      if (!days.includes(d)) days.push(d);
    }
  }
  return { days: days.sort().slice(-30), print: editPrint(task, steps), through: fresh[fresh.length - 1], at: atIso };
}

// Where the task stands today.
//  days: reminded days behind it that count right now.
//  capped / cap: held today, and to how many Smart Reminders (0 = not held).
//  askDue / ask: the next one today goes out as that question (never asked
//    before).
//  askedToday: the question went out today (it is one of today's).
//  why: the reason it is left alone, '' when it isn't.
export function remindedState(task: any, steps: any[], p: { todayStr: string; dayOf: (ms: number) => string; dateMs?: number }): { days: number; capped: boolean; cap: number; askDue: boolean; ask: StillWantKind | ''; askedToday: boolean; why: string } {
  const why = leftAlone(task);
  const days = why ? 0 : remindedDays(task, steps).length;
  const dateMs = Number(p.dateMs);
  const dateDay = Number.isFinite(dateMs) ? p.dayOf(dateMs) : '';
  const capped = days >= REMINDED_CAP_AFTER && !dateSpares(dateDay, p.todayStr);
  const asked = msOf(task?.still_want?.asked_at);
  const askedToday = Number.isFinite(asked) && p.dayOf(asked) === p.todayStr;
  const askDue = capped && days >= REMINDED_ASK_AFTER && !Number.isFinite(asked) && !(dateDay && dateDay >= p.todayStr);
  return { days, capped, cap: capped ? dailyCap(task) : 0, askDue, ask: askDue ? questionFor(task) : '', askedToday, why: why || (dateSpares(dateDay, p.todayStr) ? 'date' : '') };
}
