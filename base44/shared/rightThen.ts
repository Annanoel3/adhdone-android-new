// RIGHT THEN: A TASK THAT HAS TO HAPPEN AT ITS TIME COMES BACK IN 5 MINUTES,
// THEN 10 (Anna, Nov 30 2026).
//
// Her words, the morning her own 8:40 task rang and Later sent it to 9:00:
// "if someone says later to a task that they put a certain time on, later
// probably means like in 5 minutes."
// Then: "I agree. The first later will ring again in 5 minutes, the second in
// 10. But if somebody's on normal notifications, we should assume that if
// they haven't checked it off, they need, later is just not checking it off."
// And: "Remember, this only applies to things that have a specific time, not
// events, only tasks with a specific time. And it would be even better if
// smart reminders could read the actual task and determine if it's one of
// those last minute things, like grab my phone before they leave the house.
// Because let's say somebody sets a task really far in the future and it's
// like, I don't know, something that's not that kind of task that they
// really want to get done like in a specific short period of time."
//
// Until now Later always bought a break of at least 20 minutes (her Oct 20
// rule, so Later never turns into nagging), and the alarm screen since build
// 49 has no snooze. So a task set for 8:40 that had to happen at 8:40 could
// not come back before 9:00, and in practice about 9:09.
//
// THE RULE, for a TASK (never an event or a birthday) with a clock time the
// person set themselves (Task.time_stated; isTimeTheySet), that the model has
// read and judged to be a RIGHT THEN task (Task.right_then):
//  - On alarms: Later on the alarm at that time rings it again in 5 minutes.
//    Later on that one rings it again in 10. A third Later is the usual
//    break (cancelTaskNotifications, "Not now"), and counts as the day's
//    first.
//  - That alarm ringing out with no answer, or closed with Home or Back with
//    none of its buttons used, comes back the same way. Asked the same day
//    ("an alarm at a set time that rings out or is closed with Home/Back:
//    follow the same 5 then 10?"), Anna: "The answer to your question is yes."
//    It rings again 5 minutes after it stopped, and 10 minutes after that
//    one stops if it goes the same way; then Smart Reminders has it, as
//    before. No break is set, because none was asked for (afterMissed).
//  - On regular notifications nothing is pressed, so not checking it off is
//    the Later: not checked off 5 minutes after its time, it comes again; not
//    checked off 10 minutes after that, once more. Then Smart Reminders takes
//    over as before. (Later pressed on one of them counts the same way as on
//    an alarm.)
//  - A Later only counts as "on that reminder" within 15 minutes of its last
//    ring. After that it is a Later on something else (a Smart Reminder about
//    the task hours on) and gets the usual break.
//  - Checking the task off takes everything still booked away, as it does
//    for any reminder. A snooze they pick themselves replaces whatever of
//    this was still ahead.
//
// LEFT OUT (leftOut): events and birthdays (nothing to check off; her words
// above), a step of a task, a task with no clock time they set, a rhythm
// they asked for (it keeps its own pace), anything finished or on the Back
// Burner. And every task the model judged NOT right then: the time on those
// is only when they wanted the reminder, so Later means what it always has.
//
// THE JUDGMENT (rightThenPrompt): made once per task by the same model that
// judges everything else in the app, from what the task is and the words
// they used, and kept on the task with a print of those words. Change the
// words and it is read again; a repeating task hands its answer to its next
// round (shared/nextCopy.ts, taskRecurrence.jsx).
//
// HOW IT IS KEPT: nothing new to keep. Each come-back is one more entry in
// the task's own reminder list (Task.reminder_schedule) with kind
// 'right_then', booked like a reminder the person added at a time they
// picked (their_time): the phone's alarm list, the app's list, a check-off,
// a delete and the Back Burner all already know what to do with those. How
// far along a task is, is read off those entries (chainAt).

import { isTimeTheySet } from './quietHours.ts';

// Minutes until it comes back: after the first Later, after the second.
export const RIGHT_THEN_STEPS_MIN = [5, 10];
// A Later counts as "on that reminder" this long after its last ring.
export const RIGHT_THEN_WINDOW_MS = 15 * 60 * 1000;
// reminder_schedule entries of this rule.
export const RIGHT_THEN_KIND = 'right_then';
// The planner run that comes before a task's time books its come-backs for
// someone on notifications: runs are 10 minutes apart.
export const RIGHT_THEN_BOOK_AHEAD_MS = 11 * 60 * 1000;
// A task is read by the model once its time is this close.
export const RIGHT_THEN_JUDGE_AHEAD_MS = 6 * 60 * 60 * 1000;
// A reading that got no answer is tried again after this long.
export const RIGHT_THEN_RETRY_MS = 60 * 60 * 1000;

const MIN = 60 * 1000;

// A time as the platform stores it (it can come back with no zone letter; UTC).
export function platformMs(v: any): number {
  if (!v) return NaN;
  const s = String(v);
  return Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
}

function hash(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
const squash = (v: any) => String(v ?? '').replace(/\s+/g, ' ').trim();

// A print of the words that say what the task is. The judgment belongs to
// these words: change them and it is made again.
export function wordingPrint(task: any): string {
  return hash(JSON.stringify([squash(task?.title), squash(task?.original_input), squash(task?.description)]));
}

// The model's answer for the task as it reads now: true, false, or null when
// it has not been read (or was reworded since).
export function rightThenAnswer(task: any): boolean | null {
  const r = task?.right_then;
  if (!r || typeof r !== 'object' || r.print !== wordingPrint(task) || typeof r.yes !== 'boolean') return null;
  return r.yes;
}

// Should the model read it now? Not yet read, reworded since, or a reading
// that got no answer more than an hour ago.
export function judgeDue(task: any, nowMs: number): boolean {
  const r = task?.right_then;
  if (!r || typeof r !== 'object' || r.print !== wordingPrint(task)) return true;
  if (typeof r.yes === 'boolean') return false;
  const at = platformMs(r.at);
  return !Number.isFinite(at) || nowMs - at >= RIGHT_THEN_RETRY_MS;
}

// What to save on the task after a reading (yes: null = no answer came).
export function judgmentStamp(task: any, yes: boolean | null, why: string, atIso: string): any {
  return { print: wordingPrint(task), at: atIso, ...(typeof yes === 'boolean' ? { yes, why: squash(why).slice(0, 200) } : {}) };
}

// Why this task is never part of the rule, or '' when it can be.
export function leftOut(task: any): string {
  if (!task) return 'gone';
  if (task.status !== 'active') return 'not_active';
  if (task.silenced) return 'back_burner';
  if (task.parent_task_id) return 'step';
  if (task.classification === 'event' || task.classification === 'birthday' || task.birthday_person || task.is_own_birthday) return 'event';
  if (task.reminder_interval && task.reminder_interval !== 'once') return 'rhythm';
  if (task.time_stated !== true) return 'no_time';
  return '';
}

// The time they set that `atMs` belongs to: the task's own moment (its named
// clock time on its day) no more than `backMs` before and `aheadMs` after.
// The latest one when there are several. NaN when there is none.
export function ownTimeNear(task: any, timeZone: string, atMs: number, backMs: number, aheadMs = 0): number {
  let best = NaN;
  for (const v of [task?.event_time, task?.next_reminder, task?.due_date]) {
    const ms = platformMs(v);
    if (!Number.isFinite(ms) || ms < atMs - backMs || ms > atMs + aheadMs) continue;
    if (!isTimeTheySet(task, ms, timeZone)) continue;
    if (!(best >= ms)) best = ms;
  }
  return best;
}

export type RingEntry = { at: number; id: string };
export type Chain = { fired: number[]; pending: RingEntry[]; stale: RingEntry[] };

// Where the task stands for its time T, read off its reminder list: the
// come-backs that already went (fired), the ones still booked (pending), and
// booked ones that belong to no time the task has any more (stale: its time
// was moved, so they are taken down).
export function chainAt(task: any, T: number, nowMs: number): Chain {
  const out: Chain = { fired: [], pending: [], stale: [] };
  const list = Array.isArray(task?.reminder_schedule) ? task.reminder_schedule : [];
  for (const e of list) {
    if (!e || e.kind !== RIGHT_THEN_KIND) continue;
    const at = platformMs(e.send_at);
    if (!Number.isFinite(at)) continue;
    const mine = Number.isFinite(T) && at > T && at <= T + 2 * 60 * MIN;
    const entry = { at, id: String(e.notification_id || '') };
    if (at > nowMs) (mine ? out.pending : out.stale).push(entry);
    else if (mine) out.fired.push(at);
  }
  out.fired.sort((a, b) => a - b);
  out.pending.sort((a, b) => a.at - b.at);
  return out;
}

const upToSecond = (ms: number) => Math.ceil(ms / 1000) * 1000;

// Later was pressed at tapMs on a right-then task set for T. When it comes
// back, or null when this Later gets the usual break: both steps are used
// up, or it was pressed too long after its last ring to be about it (or
// before its time: there is no reminder of this rule before T).
// On notifications the step after it is booked too, because nothing pressed
// on that one is the next Later.
export function afterLater(T: number, tapMs: number, fired: number[], style: 'alarm' | 'notification'): number[] | null {
  if (!Number.isFinite(T) || !Number.isFinite(tapMs) || tapMs < T - 2 * MIN) return null;
  const gone = (fired || []).filter((f) => f <= tapMs);
  const last = Math.max(T, ...gone);
  if (tapMs - last > RIGHT_THEN_WINDOW_MS) return null;
  const n = gone.length;
  if (n >= RIGHT_THEN_STEPS_MIN.length) return null;
  const first = upToSecond(tapMs + RIGHT_THEN_STEPS_MIN[n] * MIN);
  const rings = [first];
  if (style === 'notification') {
    for (let i = n + 1; i < RIGHT_THEN_STEPS_MIN.length; i++) rings.push(rings[rings.length - 1] + RIGHT_THEN_STEPS_MIN[i] * MIN);
  }
  return rings;
}

// The alarm at T (or its come-back) rang out with no answer, or was closed
// with Home or Back, at endedMs: when it rings again. The same steps as a
// Later, counted from when it stopped (5 minutes after the first, 10 after
// the second). NaN when both are used up, it wasn't that reminder, or a
// come-back is already on its way (a Later pressed on the copy it left in
// the tray got here first): that one stands.
export function afterMissed(T: number, endedMs: number, chain: Chain): number {
  if (!chain || chain.pending.length > 0) return NaN;
  const rings = afterLater(T, endedMs, chain.fired, 'alarm');
  return rings ? rings[0] : NaN;
}

// Someone on notifications, a right-then task set for T, nothing of this rule
// booked or gone yet: the come-backs to book now (5 minutes after its time,
// and 10 after that), or [] when it isn't time to book, they are booked
// already, or the person asked for a break or a snooze that covers them.
// `holdUntilMs`: the end of a Later break or a snooze they picked (NaN: none).
export function silentRings(T: number, nowMs: number, chain: Chain, holdUntilMs: number): number[] {
  if (!Number.isFinite(T)) return [];
  if (chain.fired.length > 0 || chain.pending.length > 0) return [];
  if (T - nowMs > RIGHT_THEN_BOOK_AHEAD_MS) return [];
  const out: number[] = [];
  let at = T;
  for (const step of RIGHT_THEN_STEPS_MIN) {
    at += step * MIN;
    // Half a minute's room to book it; one whose moment has gone is not made up.
    if (at <= nowMs + 30 * 1000) continue;
    if (Number.isFinite(holdUntilMs) && at < holdUntilMs) continue;
    out.push(at);
  }
  return out;
}

// The end of whatever break the person asked for themselves (NaN: none).
export function heldUntil(task: any, nowMs: number): number {
  let until = NaN;
  for (const v of [task?.later_until, task?.snoozed_until]) {
    const ms = platformMs(v);
    if (Number.isFinite(ms) && ms > nowMs && !(until >= ms)) until = ms;
  }
  return until;
}

// The words for a come-back's line in the task's reminder list.
export function ringLabel(step: number): string {
  return `again, ${RIGHT_THEN_STEPS_MIN[Math.min(Math.max(0, step), RIGHT_THEN_STEPS_MIN.length - 1)]} minutes later`;
}

// One come-back as an entry of Task.reminder_schedule. their_time: it is
// booked the way a reminder they added at a time they picked is, which is
// what puts it on the phone's alarm list for an ordinary task.
export function ringEntry(atMs: number, notificationId: string, words: { title: string; body: string }, step: number): any {
  return {
    notification_id: notificationId,
    send_at: new Date(atMs).toISOString(),
    label: ringLabel(step),
    kind: RIGHT_THEN_KIND,
    scheduled: true,
    notification_title: words.title,
    notification_body: words.body,
    their_time: true,
  };
}

// The words the reminder at its time went out with (they ring again as they
// were), or null when the task's list doesn't have them.
export function ownTimeWords(task: any, T: number): { title: string; body: string } | null {
  const list = Array.isArray(task?.reminder_schedule) ? task.reminder_schedule : [];
  for (const e of list) {
    if (!e || e.kind === RIGHT_THEN_KIND) continue;
    const at = platformMs(e.send_at);
    if (!Number.isFinite(at) || Math.abs(at - T) > 90 * 1000) continue;
    const title = squash(e.notification_title);
    const body = squash(e.notification_body);
    if (title && body) return { title, body };
  }
  return null;
}

// ── The judgment ─────────────────────────────────────────────────────────────

export function rightThenPrompt(): string {
  return `You help ADHDone, a to-do app for people with ADHD. Someone put a clock time on one task. Decide which of two kinds of task it is.

RIGHT THEN: the thing itself has to happen at that time, or within a few minutes of it. If it slips half an hour, the moment is gone or something goes wrong. Gathering what they need on the way out the door. Leaving for somewhere. Taking a medicine at its hour. Starting or joining something that begins then. Taking something out or switching something off before it spoils, burns or overflows. Being ready when someone arrives. Calling or meeting a person who is expecting it then.

ANY TIME AROUND THEN: the time is only when they want to be reminded. The thing can be done half an hour or an hour later and nothing is lost. A chore. Paying a bill. An errand. Calling a place that stays open. Working on something. A routine with no fixed hour.

A PHONE CALL takes care, because the words often leave out whether anyone is waiting for it. A call to a person, set for an exact time, is right then: they may have arranged that time with that person. It is any time around then only when the words show the time is loose ("sometime this afternoon", "when I get a chance"). A call to a business, an office or a service that stays open is any time around then, unless the words say a time was arranged with them or that they are about to close.

Judge it the way a good personal assistant would, from what the task actually is and the words they used. Use judgment, not keywords. How far away the time is does not decide it: something set for next month can be right then, and something set for five minutes from now can be any time around then. What decides it is what happens if the thing is done half an hour late. When nothing is lost by that, answer false.

Answer with JSON only: {"right_then": true or false, "why": "<one short plain sentence>"}`;
}

function clockLabel(ms: number, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString();
  }
}

// What the model is shown about the task. `T`: the time they set.
export function rightThenFacts(task: any, owner: any, T: number, timeZone: string, nowMs: number): string {
  const lines: string[] = [];
  const said = squash(task?.original_input);
  lines.push(`Task: "${squash(task?.title).slice(0, 200)}"`);
  if (said && said.toLowerCase() !== squash(task?.title).toLowerCase()) lines.push(`What they typed or said when they added it: "${said.slice(0, 400)}"`);
  lines.push(`The time they set: ${clockLabel(T, timeZone)}`);
  lines.push(`Right now for them: ${clockLabel(nowMs, timeZone)}`);
  if (task?.recurrence_pattern && task.recurrence_pattern !== 'none') lines.push(`It repeats: ${String(task.recurrence_pattern).replace(/_/g, ' ')}`);
  lines.push(`Priority the app gave it: ${task?.urgency || 'medium'}`);
  const wish = squash(task?.reminder_wish);
  if (wish && !/^asap, no due date: start now$/i.test(wish)) lines.push(`How they asked to be reminded of it: "${wish.slice(0, 200)}"`);
  const tag = Array.isArray(task?.tag) ? task.tag.join(', ') : squash(task?.tag);
  if (tag) lines.push(`Their tag on it: "${tag.slice(0, 80)}"`);
  const notes = [task?.description, task?.notes].map(squash).filter(Boolean).join(' / ');
  if (notes) lines.push(`Their notes on it: "${notes.slice(0, 300)}"`);
  if (task?.classification === 'payment') lines.push('It is a bill or payment.');
  if (squash(task?.location)) lines.push(`Where it happens: "${squash(task.location).slice(0, 120)}"`);
  const about = squash(owner?.about_me);
  if (about) lines.push(`What they told the app about their life: "${about.slice(0, 400)}"`);
  return lines.join('\n');
}
