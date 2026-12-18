import { base44 } from '@/api/base44Client';
import { INTERVAL_MS } from './taskSchedule';
import { scheduleReminder, cancelScheduledReminder } from './reminderScheduler';
import { commitNotificationIds } from './notificationOwnership';
import { nthOfTask, nextMonthNthWeekday, monthDayWanted, nextMonthSameDay, monthDayToKeep } from './repeatTime';
import { serverMakesCopy, serverMadeCopy, withinMs, REPEAT_DONE_ANSWER_MS } from '@/lib/repeatDone';

const DAY_MS = 24 * 60 * 60 * 1000;
// Until this time a finish still counts toward the day before (see
// nextOccurrence): 4 AM, or later for someone whose sleep starts in the
// morning (quiet hours from 8 AM: their night runs until 8 AM, so last night's
// task done at 5:30 before bed is just late, Oct 12 2026).
function lateNightEndsMin() {
  let s = '22:00';
  try { s = localStorage.getItem('quiet_hours_start') || s; } catch (e) { /* no storage */ }
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(s));
  const start = m ? Number(m[1]) * 60 + Number(m[2]) : 22 * 60;
  return start > 4 * 60 && start <= 12 * 60 ? start : 4 * 60;
}

// Advance a date by one cycle of the pattern. 'weekdays' steps forward a day
// and then skips Saturday/Sunday, so a business-days habit never lands on the
// weekend. `nth` is a monthly task's weekday of the month ("the second
// Tuesday", nthOfTask): it moves to that weekday of the NEXT month, wherever
// this round was done; without one, monthly is the same DAY of the next month,
// or that month's last day when it is shorter. `monthDay` is the day the task
// belongs on (monthDayWanted), so Jan 31 -> Feb 28 -> Mar 31 (Anna, Nov 14
// 2026: "if someone makes something monthly, they actually mean that same day
// each month"; adding a month to the date turned Jan 31 into Mar 3 for good).
function advance(date, pattern, days, nth = null, monthDay = 0) {
  const d = new Date(date);
  const daySet = Array.isArray(days) ? days.filter((n) => Number.isInteger(n) && n >= 0 && n <= 6) : [];
  if (pattern === 'daily') {
    d.setDate(d.getDate() + 1);
  } else if (pattern === 'every_other_day') {
    d.setDate(d.getDate() + 2);
  } else if (pattern === 'weekdays') {
    d.setDate(d.getDate() + 1);
    while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  } else if (pattern === 'weekly' && daySet.length > 0) {
    // Specific weekdays ("Wednesdays and Thursdays"): the next listed day.
    d.setDate(d.getDate() + 1);
    let guard = 0;
    while (!daySet.includes(d.getDay()) && guard++ < 7) d.setDate(d.getDate() + 1);
  } else if (pattern === 'weekly') {
    d.setDate(d.getDate() + 7);
  } else if (pattern === 'every_other_week') {
    d.setDate(d.getDate() + 14);
  } else if (pattern === 'monthly' && nth) {
    return nextMonthNthWeekday(d, nth);
  } else if (pattern === 'monthly') {
    return nextMonthSameDay(d, monthDay || d.getDate());
  } else if (pattern === 'yearly') {
    d.setFullYear(d.getFullYear() + 1);
  }
  return d;
}

// Birthdays only (what "Done" on a birthday should do is still undecided).
// Everything else uses nextOccurrence below.
function getNextRecurrenceDate(task) {
  const baseDate = task.next_reminder ? new Date(task.next_reminder) : new Date();
  const now = new Date();
  let nextDate = advance(baseDate, task.recurrence_pattern, task.recurrence_days, nthOfTask(task));

  // If computed date is still in the past, calculate from now
  if (nextDate <= now) {
    nextDate = advance(now, task.recurrence_pattern, task.recurrence_days, nthOfTask(task));
  }

  return nextDate;
}

// The clock time the user named for the task ("pills at 10"), applied to the
// next occurrence. Without it, a task whose next_reminder had been bumped
// along by hourly reminders carried the bumped time into tomorrow.
function applyAnchorTime(date, task) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(task?.anchor_time || ''));
  if (!m) return date;
  const out = new Date(date);
  out.setHours(Number(m[1]), Number(m[2]), 0, 0);
  return out;
}

const validDate = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const isBirthday = (t) => !!t?.birthday_person || t?.classification === 'birthday' || !!t?.is_own_birthday;

const sameLocalDay = (a, b) => {
  const x = validDate(a);
  const y = validDate(b);
  return !!x && !!y && x.toDateString() === y.toDateString();
};

// Whole local calendar days from one moment to another. Rounded, so the hour
// a clock change adds or removes never counts as a day.
function dayDelta(from, to) {
  const a = new Date(from);
  a.setHours(0, 0, 0, 0);
  const b = new Date(to);
  b.setHours(0, 0, 0, 0);
  return Math.round((b.getTime() - a.getTime()) / DAY_MS);
}

// The same clock time, `days` calendar days later (setDate keeps the local
// time across a clock change).
function shiftDays(value, days) {
  const d = validDate(value);
  if (!d) return null;
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

// Focus Mode puts a repeating task on its hourly check-ins for the length of
// the session and remembers what it had. Finishing it in Focus Mode used to
// hand the next copy that temporary hourly rhythm; the copy gets what the task
// really had.
function ownInterval(task) {
  return task.focus_mode_original_interval || task.reminder_interval || null;
}
function ownNextReminder(task) {
  return task.focus_mode_original_interval ? (task.focus_mode_original_next_reminder || null) : (task.next_reminder || null);
}

// The moment the occurrence being finished was FOR — its own day, not
// wherever its reminders have got to. A rhythm task's next_reminder is moved
// along with every ping, so finishing it after an 11 PM ping (next_reminder
// already past midnight) made the next copy skip a day.
function occurrenceMoment(task, now) {
  // An appointment is on its own day; an all-day task is due at the end of its day.
  if (task.classification === 'event') {
    const at = validDate(task.event_time);
    if (at) return at;
  }
  if (task.day_only_task) {
    const due = validDate(task.due_date);
    if (due) return due;
  }
  const next = validDate(ownNextReminder(task));
  const ms = INTERVAL_MS[ownInterval(task)];
  if (ms && next) {
    // reminder_count goes up each time the pings move next_reminder on, so a
    // count means next_reminder is the NEXT ping, and the one that last went
    // out (an interval earlier) is where this occurrence stands. With no count
    // nothing has pinged yet and next_reminder is still the occurrence's own time.
    const cursor = (task.reminder_count || 0) > 0 && next.getTime() > now.getTime()
      ? new Date(next.getTime() - ms)
      : next;
    // Its day is the one the time the person named falls on — the day before,
    // when the pings have rolled overnight into a morning still before that
    // time (same reading as the details card's Due pill).
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(task.anchor_time || ''));
    if (!m) return cursor;
    const named = new Date(cursor);
    named.setHours(Number(m[1]), Number(m[2]), 0, 0);
    if (cursor.getTime() < named.getTime()) named.setDate(named.getDate() - 1);
    return named;
  }
  return next || validDate(task.due_date) || new Date(now);
}

// When the next occurrence is for: one cycle of the pattern after this one's
// own day, and the first such day still ahead — so a copy is never made for a
// time already gone by, and a weekly or monthly task stays on its own weekday
// or date instead of drifting to "a week from whenever it was ticked off".
export function nextOccurrence(task, now = new Date()) {
  const base = occurrenceMoment(task, now);
  // An appointment keeps its own clock time and an all-day task is open until
  // the end of its day; anything else starts at the time the person named.
  const keepOwnTime = task.classification === 'event' || !!task.day_only_task;
  const at = (d) => (keepOwnTime ? new Date(d) : applyAnchorTime(d, task));
  // A monthly task on a date: the day of the month it belongs on, carried
  // through every step (the 31st stays the 31st after a shorter month).
  const nth = nthOfTask(task);
  const wantDay = task.recurrence_pattern === 'monthly' && !nth ? monthDayWanted(task, base) : 0;
  const step = (d) => advance(d, task.recurrence_pattern, task.recurrence_days, nth, wantDay);
  let next = step(base);
  let guard = 0;
  while (at(next) <= now && guard++ < 1000) {
    next = step(next);
  }
  if (at(next) <= now) next = step(now);
  // A late finish covers the day it happened. Finishing an occurrence from an
  // earlier day (last night's 9 PM litter box, done at 8:45 the next morning)
  // counts as today's as well, so the next copy is the first one AFTER today.
  // It used to be tonight's, back on Today the moment it was checked off.
  // Finishing on time or early changes nothing here. The small hours still
  // belong to the night before: last night's litter box done at 12:30 AM is
  // just late, and tonight's copy stays.
  const finishDay = new Date(now);
  if (finishDay.getHours() * 60 + finishDay.getMinutes() < lateNightEndsMin()) finishDay.setDate(finishDay.getDate() - 1);
  if (dayDelta(base, finishDay) > 0) {
    let lateGuard = 0;
    while (sameLocalDay(at(next), finishDay) && lateGuard++ < 400) {
      next = step(next);
    }
  }
  return { base, nextDate: at(next), monthDay: monthDayToKeep(wantDay) };
}

// The one reminder a repeating task gets for each occurrence: AT its own time
// ("pills daily at 10" → 10:00), never moved for quiet hours, nothing extra — a
// repeating task carries no lead-time plan (the server's plan builder skips
// them too). Only for a task pinned to a clock time: a rhythm ("keep reminding
// me") is booked by the hourly refill, an all-day task and a "by 5 PM"
// deadline by smart nudges, a birthday by its own scheduler, and a step never
// reminds on its own. The words are the ones every at-the-time reminder uses
// (multiReminderScheduler's, and onTaskUpdate's when a task is un-checked):
// they name the task. getReminderCopy's "whenever you've got a minute" /
// "no need to tackle it tonight" are nudge words and would be wrong at the
// very time the task is set for.
export function atTimeReminderFor(task, now = new Date()) {
  if (!task || task.silenced || task.parent_task_id || isBirthday(task)) return null;
  if (task.reminder_interval !== 'once' || task.day_only_task) return null;
  const isEvent = task.classification === 'event';
  if (task.deadline_style === 'by' && !isEvent) return null;
  const at = validDate(isEvent ? (task.event_time || task.next_reminder) : task.next_reminder);
  if (!at || at.getTime() <= now.getTime() + 2 * 60 * 1000) return null;
  const full = (task.title || '').trim() || 'your task';
  const t = full.length > 40 ? `${full.slice(0, 37)}...` : full;
  return { at, title: `🔔 ${t}`, body: `It's time — "${t}". You've got this! 💪` };
}

// Books that one reminder and saves it on the task the way every other
// booking does (commitNotificationIds, plus a one-entry reminder_schedule so
// the details card, a rename and the phone's alarm all see it). If OneSignal
// refuses, the entry is still saved with no id: the hourly refill books any
// entry without one, so the reminder isn't lost.
export async function bookAtTimeReminder(task, email, now = new Date()) {
  const plan = atTimeReminderFor(task, now);
  if (!task?.id || !plan) return { ids: [], schedule: [] };
  const sendAtISO = plan.at.toISOString();
  let id = null;
  try {
    id = await scheduleReminder({
      email,
      title: plan.title,
      body: plan.body,
      // schedulePush rewrites the plain words in the brief's voice
      // (shared/reminderTitle.ts, atTimeWords); the ones that went out are the ones saved.
      onWords: (w) => { plan.title = w.title; plan.body = w.body; },
      sendAtISO,
      taskId: task.id,
      exact: true,
      data: { screen: '/TaskNotification', taskId: task.id, urgency: task.urgency || 'medium', type: 'task_reminder' },
      buttons: [
        { id: 'snooze_15', text: 'Snooze 15 min' },
        { id: 'snooze_60', text: 'Snooze 1 hour' },
        { id: 'complete', text: '✅ Done' },
      ],
    });
  } catch (e) {
    console.error('[taskRecurrence] Could not book the reminder at the task\'s time:', e);
  }
  const schedule = [{
    notification_id: id || null,
    send_at: sendAtISO,
    label: 'right now',
    notification_title: plan.title,
    notification_body: plan.body,
  }];
  const ids = id ? [id] : [];
  await commitNotificationIds(task.id, ids, { reminder_schedule: schedule }).catch((e) => {
    console.error('[taskRecurrence] Could not save the booked reminder:', e);
  });
  return { ids, schedule };
}

// Whether the SAVED task is already finished — the record, not the card on
// screen, which can be stale (finished from its notification or on another
// screen). Finishing it again made a second copy of a repeating task.
export async function isAlreadyCompleted(task) {
  if (!task?.id) return false;
  if (task.status === 'completed') return true;
  try {
    const fresh = await base44.entities.Task.get(task.id);
    return fresh?.status === 'completed';
  } catch (e) {
    return false;
  }
}

// The copy a completion of this task already made, if there is one. Exact
// when the task recorded it (next_occurrence_id; tasks finished before that
// field existed have none); otherwise a task with the same title, repeat and
// named time on the same day (the time keeps two same-named tasks apart —
// pills at 8 AM and pills at 8 PM).
async function findNextCopy(task, nextDate) {
  // The two reads go out together (Nov 14 2026): the task's own record, for a
  // copy it has written down, and that person's tasks with the same rhythm,
  // for one by the same name. One after the other, each was a full trip to
  // the server before the copy could be made (see prepareNextCopy).
  const [fresh, sameRhythm] = await Promise.all([
    base44.entities.Task.get(task.id).catch(() => null),
    base44.entities.Task.filter(
      { recurrence_pattern: task.recurrence_pattern },
      '-created_date',
      100
    ).catch(() => null),
  ]);
  const recordedId = fresh?.next_occurrence_id || task.next_occurrence_id || null;
  if (recordedId) {
    try {
      const copy = await base44.entities.Task.get(recordedId);
      if (copy?.id) return copy;
    } catch (e) { /* deleted: fall through to the lookup */ }
  }
  // The same thing under a slightly different name counts too ("Take Morning
  // Medication" / "take morning medication", added again by hand before the
  // app's own copy was made): names are compared without case or spacing,
  // among that person's repeating tasks with the same rhythm, whatever their
  // state (a copy already there and already finished still counts). Nov 6
  // 2026 (Anna: "Make sure whatever sent that isn't going to make a duplicate").
  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  return (sameRhythm || []).find((t) =>
    t.id !== task.id && !t.parent_task_id &&
    norm(t.title) === norm(task.title) &&
    (t.anchor_time || null) === (task.anchor_time || null) &&
    sameLocalDay((t.classification === 'event' && t.event_time) || (t.day_only_task && t.due_date) || t.next_reminder, nextDate)
  ) || null;
}

// The lookups a next copy needs before it can be made (is one already there?
// whose phone is it for?), started AHEAD of the finish. The reminder page's
// Done used it until Dec 10 2026 (it asks the server for the copy now, in the
// same instant as the Done: nextCopyAfterDone above). Kept for this reason:
// Done on a reminder or an alarm opens the app just to tick the task off, and
// the person puts the phone away again, often within a second. The copy used
// to need three trips to the server AFTER Done had saved (the task's record,
// the same-name lookup, then the copy itself); when the app was gone before
// the third, the repeat ended there (Nov 6 2026, a daily medication; Nov 14
// 2026, a daily 7 PM task: Done saved at 7:49:45 PM, nothing more came from
// the app after 7:49:47, no copy). With the lookups made while Done is still saving,
// the copy is the very next request once it has. Makes nothing and changes
// nothing by itself; null for a task that gets no copy this way.
export function prepareNextCopy(task, now = new Date()) {
  if (!task?.id || task.parent_task_id || isBirthday(task)
    || !task.recurrence_pattern || task.recurrence_pattern === 'none') return Promise.resolve(null);
  let nextDate = null;
  try { ({ nextDate } = nextOccurrence(task, now)); } catch (e) { return Promise.resolve(null); }
  const recipient = task.notification_recipient_email
    ? Promise.resolve(task.notification_recipient_email)
    : base44.auth.me().then((u) => u?.email || null).catch(() => null);
  return Promise.all([findNextCopy(task, nextDate), recipient])
    .then(([existing, email]) => ({ nextDate, existing, recipient: email }))
    .catch(() => null);
}

// A completion that is still making its copy, by task id. A second tap on the
// same task while the first is still working makes nothing (it used to make a
// second copy), and taking the completion back waits for that copy so the
// right one is removed.
const makingCopy = new Map();

// REPEAT DONE (Dec 10 2026; src/lib/repeatDone.js has the why). Done on the
// reminder page asks the SERVER for the next copy in the same instant as the
// Done itself, so the copy no longer depends on the app staying open.
// `serverAnswer` is that ask's answer (a promise; null when there was none).
// A plain yes from the server ends it here. Anything else and the copy is
// made on the phone the way it always was, looked up fresh first, so a copy
// that did land is found and not made twice. While either is under way the
// task counts as "making its copy": the once-per-open repair on Home makes
// no second one, and taking the Done back waits for it (removeNextRecurrence).
// `retry` is the page's own retry helper.
export function nextCopyAfterDone(task, serverAnswer, retry = (fn) => fn()) {
  if (!serverMakesCopy(task)) return retry(() => createNextRecurrence(task));
  if (makingCopy.has(task.id)) return makingCopy.get(task.id);
  const job = (async () => {
    let answer = null;
    try { answer = await withinMs(serverAnswer, REPEAT_DONE_ANSWER_MS); } catch (e) { answer = null; }
    if (serverMadeCopy(answer)) {
      // The phone's alarm list learns about it from the server; this is the
      // app's own look, as after a copy it made itself.
      import('./widgetBridge').then((m) => m.refreshAlarms()).catch(() => {});
      return { task: { id: answer.next_id }, nextDate: null, by: 'server' };
    }
    return retry(() => makeNextCopy(task, {}));
  })().finally(() => makingCopy.delete(task.id));
  makingCopy.set(task.id, job);
  return job;
}

// opts.finishedAt: when the task was really finished, for a copy made later
// than that (repairMissingRepeats): the next day is counted from then, so a
// repair the next morning doesn't skip that morning's dose as "finished today".
// opts.prepared: what prepareNextCopy(task) found a moment ago, used in place
// of looking again (the reminder page's Done; never pass it to a second try).
export function createNextRecurrence(task, opts = {}) {
  if (!task || !task.recurrence_pattern || task.recurrence_pattern === 'none') return Promise.resolve(null);
  if (!task.id) return isBirthday(task) ? createNextBirthday(task) : Promise.resolve(null);
  if (makingCopy.has(task.id)) return Promise.resolve(null);
  // Birthdays keep the copy they always made (next year's, same day and time),
  // but never twice: finishing the same birthday again (from the alarm, the
  // list, another screen) made a second and third copy of next year's.
  if (isBirthday(task)) {
    const bjob = makeNextBirthdayOnce(task).finally(() => makingCopy.delete(task.id));
    makingCopy.set(task.id, bjob);
    return bjob;
  }
  const job = makeNextCopy(task, opts).finally(() => makingCopy.delete(task.id));
  makingCopy.set(task.id, job);
  return job;
}

async function makeNextCopy(task, opts = {}) {
  // A step never repeats on its own — its parent does. A copy of one would be
  // a stray top-level task with reminders of its own.
  if (task.parent_task_id) return null;

  const now = new Date();
  // Counted from the real finish when the copy is made later than that; if
  // that occurrence has already gone by too, the first one still ahead.
  const finishedAt = validDate(opts.finishedAt);
  let { base, nextDate, monthDay } = nextOccurrence(task, finishedAt && finishedAt < now ? finishedAt : now);
  if (nextDate <= now) ({ base, nextDate, monthDay } = nextOccurrence(task, now));

  // Never twice: this occurrence's copy may already be there (a second tap,
  // or the task was un-checked and checked again). Looked up now, unless the
  // caller already did a moment ago for this same day (opts.prepared).
  let ahead = null;
  if (opts.prepared) {
    try { ahead = await opts.prepared; } catch (e) { ahead = null; }
    if (ahead && !sameLocalDay(ahead.nextDate, nextDate)) ahead = null;
  }
  if (ahead ? ahead.existing : await findNextCopy(task, nextDate)) return null;

  const days = dayDelta(base, nextDate);
  const interval = ownInterval(task);
  const dayOnly = !!task.day_only_task;
  const isEvent = task.classification === 'event';
  // An all-day task keeps the 9 AM anchor every all-day task has; an
  // appointment keeps its own reminder time, moved to the new day.
  const nextReminder = dayOnly
    ? new Date(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate(), 9, 0, 0, 0)
    : isEvent
      ? (validDate(shiftDays(ownNextReminder(task), days)) || nextDate)
      : nextDate;
  const endOfNewDay = new Date(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate(), 23, 59, 0, 0);

  let recipient = task.notification_recipient_email || ahead?.recipient || null;
  if (!recipient) {
    // Finishing a task clears its recipient on the server; the copy is the
    // signed-in user's either way.
    try { recipient = (await base44.auth.me())?.email || null; } catch (e) { recipient = null; }
  }

  const fields = {
    title: task.title,
    description: task.description || '',
    urgency: task.urgency || 'medium',
    energy_required: task.energy_required || 'medium',
    takes_time: task.takes_time === true,
    // The row's break-it-down offer: shown or hidden the same on every occurrence.
    worth_breaking_down: task.worth_breaking_down === true,
    breakdown_offer_dismissed: task.breakdown_offer_dismissed === true,
    // A repeating appointment keeps its prep ("bring the vaccine card") and
    // whether the row's prep line was hidden; the one-off "anything to prep?"
    // push (prep_asked_at) is per occurrence and starts over.
    prep_worthy: task.prep_worthy === true,
    prep_note: task.prep_note || null,
    prep_things: Array.isArray(task.prep_things) ? task.prep_things : [],
    prep_offer_dismissed: task.prep_offer_dismissed === true,
    reminder_interval: interval || 'once',
    // What makes this task itself, carried to every occurrence: where it
    // happens, what the user originally wrote, how they asked to be reminded,
    // the time they named, and the chore's follow-up step.
    original_input: task.original_input || null,
    location: task.location || null,
    classification: task.classification || 'task',
    life_area: task.life_area || 'personal',
    reminder_wish: task.reminder_wish || null,
    anchor_time: task.anchor_time || null,
    // Whether they set that time themselves (RULES.md §9 Q4) carries over too.
    time_stated: task.time_stated === true,
    // The kind of task it is and how long it takes (logTaskCompletion), so the
    // next one doesn't wait to be sorted again.
    task_family: task.task_family || null,
    typical_minutes: task.typical_minutes || null,
    // The model's reading of whether it has to happen at its time (RIGHT
    // THEN, shared/rightThen.ts): the same words every round, so the answer
    // goes with them and no round is read again.
    ...(task.right_then && typeof task.right_then === 'object' ? { right_then: task.right_then } : {}),
    // Part of what the event is, so every round keeps it: how long it runs
    // when it has no end time (shared/leaveOrigin.ts only, never shown) and
    // whether it means going somewhere (the row's "Add the address" line).
    event_guess_minutes: task.event_guess_minutes || null,
    ...(typeof task.goes_somewhere === 'boolean' ? { goes_somewhere: task.goes_somewhere } : {}),
    // A repeating text to someone keeps who it's to and their number, and
    // whether the row's line was hidden. The words are typed fresh each
    // round, and the next-open popup is not asked again.
    ...(task.texts_someone === true ? {
      texts_someone: true,
      text_person: task.text_person || null,
      text_phone: task.text_phone || null,
      text_offer_dismissed: task.text_offer_dismissed === true,
    } : {}),
    // A repeating phone call keeps who it's to and their number, and whether
    // the row's line was hidden.
    ...(task.calls_someone === true ? {
      calls_someone: true,
      call_person: task.call_person || null,
      call_phone: task.call_phone || null,
      call_offer_dismissed: task.call_offer_dismissed === true,
    } : {}),
    // Also part of what the task is: whether it is all-day, whether its date
    // is an "on" or a "by", how it arrives on the phone (alarm or push), and
    // its attachments. The copy used to drop these, so an all-day chore came
    // back as a timed one and a full-screen alarm came back as a plain push.
    day_only_task: dayOnly,
    deadline_style: task.deadline_style || null,
    alert_style: task.alert_style || null,
    pictures: task.pictures || [],
    notes: task.notes || '',
    // A goal's daily habit stays that goal's (components/goals/goalLogic.js).
    goal_id: task.goal_id || null,
    goal_step_id: task.goal_step_id || null,
    goal_context: task.goal_context || null,
    // Its dates move to the new day together.
    due_date: shiftDays(task.due_date, days) || (dayOnly ? endOfNewDay.toISOString() : null),
    event_time: shiftDays(task.event_time, days),
    end_time: shiftDays(task.end_time, days),
    end_date: shiftDays(task.end_date, days),
    status: 'active',
    next_reminder: nextReminder.toISOString(),
    recurrence_pattern: task.recurrence_pattern,
    recurrence_days: Array.isArray(task.recurrence_days) && task.recurrence_days.length ? task.recurrence_days : null,
    recurrence_nth_weekday: task.recurrence_nth_weekday || null,
    // A monthly task on the 29th, 30th or 31st remembers that day, so a round
    // a shorter month put on its last day goes back to it (repeatTime.js).
    recurrence_month_day: monthDay ?? null,
    notification_recipient_email: recipient,
    onesignal_notification_ids: [],
    reminder_count: 0,
  };

  // A timed occurrence gets its reminder booked right here — nothing else
  // would book it (the refill only books rhythms, smart nudges wait until the
  // time has gone by). Judged on the task's OWN interval: a task with none
  // (smart reminders) has no clock time, whatever its copy is saved with.
  const willBook = !!atTimeReminderFor({ ...fields, reminder_interval: interval }, now);
  // Tells the refill cron to stay out while the reminder is being booked.
  if (willBook) fields.reminder_scheduling_since = now.toISOString();

  const newTask = await base44.entities.Task.create(fields);

  // Remember which copy this completion made, so taking the completion back
  // removes exactly that one and checking it again doesn't make another.
  base44.entities.Task.update(task.id, { next_occurrence_id: newTask.id }).catch(() => {});

  if (willBook) {
    try {
      await bookAtTimeReminder({ ...newTask, reminder_interval: interval }, recipient, now);
    } catch (e) {
      console.error('Failed to book the next occurrence\'s reminder', e);
    }
  }

  // The phone's alarm list learns about the new occurrence now, not on the
  // next app open.
  import('./widgetBridge').then((m) => m.refreshAlarms()).catch(() => {});

  return { task: newTask, nextDate };
}

// A repeating task finished in the last 30 days (REPAIR_DAYS) whose next copy never got
// made (the app was closed or the request failed before it landed; the copy
// is made as the person: here, or on the server only when an Android phone on
// build 48+ checks in from the background with the person's own sign-in,
// base44/shared/nextCopy.ts, a port of nextOccurrence/makeNextCopy below; keep
// them in step): made now, once per app open, the same way a completion makes it. createNextRecurrence
// looks for an existing copy first, so this never doubles one. Nov 6 2026:
// an 8 AM daily medication checked off from its alarm at 8:08 ended there,
// and the person only ever opens the app from that alarm.
// How far back a broken repeat is still repaired (the server's REPAIR_DAYS,
// base44/shared/nextCopy.ts; keep them in step). 3 days until Nov 11 2026: a
// daily medication finished on Nov 6 whose next copy was never made was past
// repair by Nov 9. 30 days is safe because only the NEWEST copy of a repeat is
// ever repaired (carriesOn).
const REPAIR_DAYS = 30;

// Does this repeat already carry on without a new copy? Yes when another task
// of the same name, rhythm and named time is still open (whatever its day: an
// overdue one counts), or was made after this one (the chain moved on, or the
// person deleted the rest on purpose and this isn't its last link). Returns
// that task, or null when this finished task really is where the repeat stopped.
async function carriesOn(task, families) {
  const key = String(task.recurrence_pattern);
  if (!families.has(key)) {
    families.set(key, (await base44.entities.Task.filter({ recurrence_pattern: task.recurrence_pattern }, '-created_date', 200)) || []);
  }
  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const ms = (v) => { const n = new Date(v || 0).getTime(); return Number.isFinite(n) ? n : 0; };
  const same = (families.get(key) || []).filter((t) =>
    t?.id && t.id !== task.id && !t.parent_task_id &&
    norm(t.title) === norm(task.title) &&
    (t.anchor_time || null) === (task.anchor_time || null));
  const open = same.find((t) => t.status === 'active' || t.status === 'snoozed');
  if (open) return open;
  const later = same.filter((t) => ms(t.created_date) > ms(task.created_date))
    .sort((a, b) => ms(a.created_date) - ms(b.created_date));
  return later[0] || null;
}

let repairedThisOpen = false;
export async function repairMissingRepeats() {
  if (repairedThisOpen) return 0;
  repairedThisOpen = true;
  let rows = [];
  const DAY = 24 * 60 * 60 * 1000;
  try {
    // Repeating tasks only, so 30 days of them fit (a plain list of everything
    // finished would be cut off at its newest rows for someone busy).
    rows = await base44.entities.Task.filter(
      { status: 'completed', completed_at: { $gte: new Date(Date.now() - REPAIR_DAYS * DAY).toISOString() }, recurrence_pattern: { $ne: 'none' } },
      '-completed_at', 200);
  } catch (e) {
    // That list failed: the last 3 days, the way it was read before.
    try {
      rows = await base44.entities.Task.filter({ status: 'completed', completed_at: { $gte: new Date(Date.now() - 3 * DAY).toISOString() } }, '-completed_at', 50);
    } catch (e2) {
      return 0;
    }
  }
  let made = 0;
  const families = new Map();
  for (const t of rows || []) {
    if (!t?.id || t.parent_task_id || !t.recurrence_pattern || t.recurrence_pattern === 'none') continue;
    if (isBirthday(t) || t.next_occurrence_id) continue;
    try {
      // Only where the repeat really stopped: one that carries on (an open
      // copy, or a newer one) is linked to it and left alone.
      const onward = await carriesOn(t, families);
      if (onward?.id) {
        await base44.entities.Task.update(t.id, { next_occurrence_id: onward.id }).catch(() => {});
        continue;
      }
      const result = await createNextRecurrence(t, { finishedAt: t.completed_at });
      if (result?.task?.id) {
        made++;
        console.log(`[recurrence] made the missing next copy of "${t.title}"`);
      }
    } catch (e) {
      console.error('[recurrence] could not make the missing next copy:', e);
    }
  }
  if (made) window.dispatchEvent(new CustomEvent('tasks-changed'));
  return made;
}

// Taking a completion back (un-checking a repeating task) takes back the copy
// that completion made — only while that copy is still untouched: active, not
// snoozed or parked, same title, notes, pictures and time, and no steps.
// Otherwise un-checking and checking again left two copies. Returns the
// removed copy's id, or null.
export async function removeNextRecurrence(task) {
  if (!task?.id || !task.recurrence_pattern || task.recurrence_pattern === 'none') return null;
  if (task.parent_task_id || isBirthday(task)) return null;
  const pending = makingCopy.get(task.id);
  if (pending) {
    try { await pending; } catch (e) { /* nothing was made */ }
  }
  const { nextDate } = nextOccurrence(task, new Date());
  const copy = await findNextCopy(task, nextDate);
  if (!copy || !(await isUntouchedCopy(copy, task))) return null;

  const ids = Array.from(new Set([
    ...(copy.onesignal_notification_ids || []),
    ...((copy.reminder_schedule || []).map((r) => r?.notification_id)),
  ])).filter((id) => id && !String(id).startsWith('planned_'));
  if (ids.length > 0) await cancelScheduledReminder(ids);
  await base44.entities.Task.delete(copy.id);
  await base44.entities.Task.update(task.id, { next_occurrence_id: null }).catch(() => {});
  import('./widgetBridge').then((m) => m.refreshAlarms()).catch(() => {});
  return copy.id;
}

async function isUntouchedCopy(copy, original) {
  if (!copy || copy.status !== 'active' || copy.silenced) return false;
  if ((copy.snooze_count || 0) > 0) return false;
  if ((copy.title || '') !== (original.title || '')) return false;
  if ((copy.notes || '') !== (original.notes || '')) return false;
  if ((copy.pictures || []).length !== (original.pictures || []).length) return false;
  if ((copy.anchor_time || null) !== (original.anchor_time || null)) return false;
  try {
    const steps = await base44.entities.Task.filter({ parent_task_id: copy.id });
    return !(steps && steps.length > 0);
  } catch (e) {
    return false;
  }
}

async function makeNextBirthdayOnce(task) {
  const nextDate = applyAnchorTime(getNextRecurrenceDate(task), task);
  if (await findNextCopy(task, nextDate)) return null;
  const result = await createNextBirthday(task);
  if (result?.task?.id) {
    base44.entities.Task.update(task.id, { next_occurrence_id: result.task.id }).catch(() => {});
  }
  return result;
}

// Unchanged from before, apart from carrying is_own_birthday.
async function createNextBirthday(task) {
  const nextDate = applyAnchorTime(getNextRecurrenceDate(task), task);

  const newTask = await base44.entities.Task.create({
    title: task.title,
    description: task.description || '',
    urgency: task.urgency || 'medium',
    energy_required: task.energy_required || 'medium',
    takes_time: task.takes_time === true,
    // The row's break-it-down offer: shown or hidden the same on every occurrence.
    worth_breaking_down: task.worth_breaking_down === true,
    breakdown_offer_dismissed: task.breakdown_offer_dismissed === true,
    // A repeating appointment keeps its prep ("bring the vaccine card") and
    // whether the row's prep line was hidden; the one-off "anything to prep?"
    // push (prep_asked_at) is per occurrence and starts over.
    prep_worthy: task.prep_worthy === true,
    prep_note: task.prep_note || null,
    prep_things: Array.isArray(task.prep_things) ? task.prep_things : [],
    prep_offer_dismissed: task.prep_offer_dismissed === true,
    reminder_interval: task.reminder_interval || 'once',
    original_input: task.original_input || null,
    location: task.location || null,
    classification: task.classification || 'task',
    life_area: task.life_area || 'personal',
    reminder_wish: task.reminder_wish || null,
    anchor_time: task.anchor_time || null,
    // Whether they set that time themselves (RULES.md §9 Q4) carries over too.
    time_stated: task.time_stated === true,
    status: 'active',
    next_reminder: nextDate.toISOString(),
    recurrence_pattern: task.recurrence_pattern,
    recurrence_days: Array.isArray(task.recurrence_days) && task.recurrence_days.length ? task.recurrence_days : null,
    recurrence_nth_weekday: task.recurrence_nth_weekday || null,
    notification_recipient_email: task.notification_recipient_email || null,
    birthday_person: task.birthday_person || null,
    is_own_birthday: !!task.is_own_birthday,
    birthday_remind_week_before: task.birthday_remind_week_before,
    birthday_remind_day_before: task.birthday_remind_day_before,
    birthday_remind_day_of: task.birthday_remind_day_of,
    onesignal_notification_ids: [],
    reminder_count: 0
  });

  // For yearly birthday reminders, schedule the 🎂 reminders (1 week before,
  // 1 day before, day of) on the new occurrence so they keep firing every year.
  if (task.birthday_person) {
    try {
      const { scheduleBirthdayReminders } = await import('./birthdayScheduler');
      await scheduleBirthdayReminders(newTask);
    } catch (e) {
      console.error('Failed to schedule birthday reminders for recurrence', e);
    }
  }

  return { task: newTask, nextDate };
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// "Wed, Thu" for a task that repeats on specific weekdays; '' otherwise.
export function recurrenceDaysLabel(days) {
  if (!Array.isArray(days) || days.length === 0) return '';
  const names = days.filter((n) => Number.isInteger(n) && n >= 0 && n <= 6).map((n) => DAY_NAMES[n]);
  if (names.length === 0) return '';
  if (names.length === 7) return 'every day';
  return names.join(', ');
}

export function getRecurrenceLabel(pattern, days) {
  const labels = {
    none: '',
    daily: '🔁 Daily',
    every_other_day: '🔁 Every other day',
    weekdays: '🔁 Weekdays (Mon–Fri)',
    weekly: '🔁 Weekly',
    every_other_week: '🔁 Every other week',
    monthly: '🔁 Monthly',
    yearly: '🎂 Yearly'
  };
  if (pattern === 'weekly') {
    const which = recurrenceDaysLabel(days);
    if (which) return `🔁 ${which}`;
  }
  return labels[pattern] || '';
}
