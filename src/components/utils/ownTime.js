// A TIME THEY SET IS THE TASK'S OWN TIME (Dec 8 2026).
//
// What happened: someone who joined on Dec 5 2026 typed her tasks with no
// time, then gave them times by hand, on the card and in Task Details. Two
// things went wrong, both in how those saves were filed.
//
// 1. NOT FILED AS A TIME OF ITS OWN. A task typed with a time is saved with
//    reminder_interval 'once'. A task typed with no time has none, and Task
//    Details and the card's date chip saved the new time without it (the
//    card's repeat pill always added it: commitRepeat). 'once' is what the
//    rest of the app looks for. Without it:
//     - the phone's alarm list had no alarm for that time (hasItsOwnTime in
//       widgetBridge.js and shared/reminderTitle.ts), so someone on alarms
//       got a plain notification at the time they set, while Smart Reminders
//       about the same task rang as full-screen alarms;
//     - Smart Reminders was shown "no date", or "due by <day>" with no time,
//       instead of "set for 3:00 PM, its reminder is already booked"
//       (isAtTime in cronSmartTaskNudge). A task she had moved to tomorrow
//       read "no date, priority high" and rang twice that day;
//     - the hourly job would not book its planned reminder
//       (hasItsOwnTime in cronRefillReminders), and a later save that changed
//       its date could have its booked reminder cancelled (onTaskUpdate only
//       leaves a 'once' task's reminders to the app).
//
// 2. A REPEAT'S TIME KEPT A HIDDEN "BY". Her first task came from the welcome
//    card's "Later today", which the parser reads as due BY today. She then
//    made it daily at 9 PM in Task Details. The confirmation said "One
//    reminder at 9:00 PM each time", but the task was still a "by" deadline,
//    and nothing is ever booked AT a "by" time, so nothing was booked. Day
//    one: no reminder at all. Day two: Smart Reminders rang it at 9:09.
//
// THE RULES, each one what the screen already tells the person:
//  - ownTimeStamp: a task with no rhythm of its own that is saved with a
//    clock time is filed 'once'. Not an all-day save, not a birthday, and not
//    a "by" deadline whose clock nobody picked (the card's date chip gives a
//    first date its 9 AM default; that 9 AM is not a deadline they named).
//  - routineStyle: for a repeating task, the clock time saved for it is the
//    time it rings each round, so a "by" becomes "on". A one-time "by"
//    deadline stays one (a date given to a task is a deadline: Anna, Oct 2
//    2026), and what the confirmation says about it is "you'll be reminded
//    until then", never "at".
// Tests: docs/smart-reminders/ownTime.test.ts.

const isBirthday = (task) => !!task && (task.classification === 'birthday' || !!task.birthday_person || !!task.is_own_birthday);

// Fields to save with a clock time. dayOnly: the save leaves it all-day.
// picked: the clock time was chosen in this save (a time field, not a default).
// styleAfter: its deadline style once this save lands.
export function ownTimeStamp(task, { dayOnly = false, picked = false, styleAfter } = {}) {
  if (!task || task.reminder_interval) return {};
  if (dayOnly || isBirthday(task)) return {};
  if ((styleAfter || task.deadline_style) === 'by' && !picked) return {};
  return { reminder_interval: 'once' };
}

// Fields to save when a repeating task is given, or already has, a clock
// time. repeating: it repeats once this save lands. rhythm: it has a rhythm
// they asked for ("every hour"), which keeps its own pace. dayOnly: no clock time.
export function routineStyle(task, { repeating = false, rhythm = false, dayOnly = false } = {}) {
  if (!task || !repeating || rhythm || dayOnly) return {};
  if (task.classification === 'event' || isBirthday(task)) return {};
  return task.deadline_style === 'by' ? { deadline_style: 'on' } : {};
}

// Is it a deadline once this save lands? (What the confirmation may say.)
export function staysDeadline(task, { styleFix = {}, routine = {} } = {}) {
  if (!task || task.classification === 'event') return false;
  if (routine.deadline_style) return routine.deadline_style === 'by';
  return (styleFix.deadline_style || task.deadline_style) === 'by';
}
