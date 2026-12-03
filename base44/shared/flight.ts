// FLIGHTS: the heads-up is 3 hours before, not 1, and it rings in quiet hours.
//
// Anna, Dec 3 2026, at the airport for a 7:00 AM flight whose reminder at
// 6:00 AM said "is in about an hour. Start wrapping up": "maybe if someone has
// a flight on their calendar, they dont get the one hour before notification.
// Instead they get a 3 hour before notification". Stated back to her before it
// was built (RULES.md §9, point 6: it takes a reminder away) and answered "Yes
// flights":
//   1. For a flight only, the "in about an hour" reminder (or the drive-time
//      "leave now" that stands in for it) is replaced by one 3 hours before
//      the flight leaves. The night before, the morning of and the one at its
//      time stay.
//   2. That reminder goes out even inside quiet hours. For a 7 AM flight it is
//      at 4 AM, and a reminder the app picks is otherwise moved out of quiet
//      hours or dropped, which left an early flight with nothing between the
//      night before and its own minute. It is marked `their_time`, the mark
//      every part of the app already lets through quiet hours (the alarm
//      lists, the hourly booking, the owner's quiet-hours check): the same
//      mark a traffic-moved "leave now" and a right-then come-back carry.
//   3. Flights already in the app are re-planned (cronRefillReminders,
//      FLIGHTS ALREADY IN THE APP).
//   4. What counts as a flight is the model's reading of the event
//      (shared/flightJudge.ts), never a word in its name.
//
// A CONNECTION keeps the hour before (not asked for in those words; built
// with the rule and told to her the same day). The 3 hours are for getting to
// the airport. When another flight of theirs is still going 3 hours before
// this one leaves, they are in the air or at the gate for that one, and a
// "leaves in about 3 hours" then is noise (for an alarm user, an alarm on
// the plane), while the hour before, after they land, is the one that helps.
// Her own trip that day had one: the second leg's reminder went out mid-air
// on the first. A connection never gets a drive-time "leave now" either:
// that drive was being measured from the first flight's airport ("about 1206
// min away ... head out now to get there on time").
//
// This file is the part with no imports, so docs/smart-reminders/flight.test.ts
// checks it anywhere for free.

export const FLIGHT_LEAD_MINUTES = 180;
// The entry's label in Task.reminder_schedule. Not 'leave now' or '1 hour
// before', so nothing that re-times those (onTaskUpdate's lead, Commute
// Watch's live traffic) ever touches it.
export const FLIGHT_LABEL = '3 hours before';
// The re-plan leaves a flight alone when its 3-hours-before is less than this
// far off: the hourly job has to book it first.
export const FLIGHT_REPLAN_MIN_AHEAD_MS = 20 * 60 * 1000;

// What "a flight" means here, in the words the model is given.
export const FLIGHT_MEANING = "A flight counts only when the person is taking it themselves: they are on that plane when it leaves at the entry's time. It does not count when they are picking someone up or dropping someone off, when it is someone else's flight, when the entry is about booking, checking in or tracking a flight, or when it is some other trip (a train, a bus, a cruise, a drive).";

function shortTitle(title: unknown): string {
  const full = String(title ?? '').replace(/\s+/g, ' ').trim() || 'Your flight';
  return full.length > 40 ? `${full.slice(0, 37)}...` : full;
}

// The words of the 3-hours-before reminder. No clock time on purpose: the
// time the app would print is the person's home clock, and a flight often
// leaves from somewhere else.
export function flightWords(title: unknown): { title: string; body: string } {
  const t = shortTitle(title);
  return { title: `✈️ ${t}`, body: `"${t}" leaves in about 3 hours.` };
}
// The words of a connection's hour-before.
export function connectionWords(title: unknown): { title: string; body: string } {
  const t = shortTitle(title);
  return { title: `✈️ ${t}`, body: `"${t}" leaves in about an hour.` };
}

const labelOf = (e: any) => String(e?.label ?? '').trim().toLowerCase();
export function isFlightEntry(e: any): boolean {
  return labelOf(e) === FLIGHT_LABEL;
}
// The heads-up a flight's reminder replaces (the same two labels
// onTaskUpdate's leadLabel knows).
export function isLeadEntry(e: any): boolean {
  const l = labelOf(e);
  return l === 'leave now' || l === '1 hour before';
}

function ms(v: any): number {
  if (!v) return NaN;
  const s = String(v);
  return new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`).getTime();
}

// When a flight starts and when it is over, for the connection rule. Over at
// the first of these that is known: its own end time (Task.end_time); how
// long the calendar says it runs (`calendarMs`, from leaveOrigin.ts
// calendarLengths); Task.event_guess_minutes (the calendar's length saved at
// import, or the parser's estimate); else 3 hours after it starts. Any other
// event with no length is taken to run an hour (leaveOrigin.ts eventEndMs);
// a flight that short is rare, and reading a 3-hour flight as one hour is
// what would send the second leg's reminder mid-air.
export const ASSUMED_FLIGHT_MS = 3 * 60 * 60 * 1000;
export function flightSpan(task: any, calendarMs?: number): { id: any; startMs: number; endMs: number } {
  const startMs = ms(task?.event_time || task?.next_reminder);
  const own = ms(task?.end_time);
  const cal = Number(calendarMs);
  const guess = Number(task?.event_guess_minutes);
  const endMs = !Number.isFinite(startMs) ? NaN
    : Number.isFinite(own) && own > startMs ? own
    : Number.isFinite(cal) && cal > 0 && cal < 24 * 60 * 60 * 1000 ? startMs + cal
    : Number.isFinite(guess) && guess >= 5 && guess < 24 * 60 ? startMs + guess * 60000
    : startMs + ASSUMED_FLIGHT_MS;
  return { id: task?.id, startMs, endMs };
}

// Is the flight starting at `startMs` a connection: 3 hours before it leaves,
// is another flight of theirs (`others`: when each starts and ends) not over
// yet? The other one has to start at least half an hour before this one, so
// the same flight on the calendar twice is not its own connection.
export const HOUR_LABEL = '1 hour before';
const SAME_FLIGHT_MS = 30 * 60 * 1000;
export function isConnection(startMs: number, others: Array<{ startMs: number; endMs: number }>): boolean {
  if (!Number.isFinite(startMs)) return false;
  const atMs = startMs - FLIGHT_LEAD_MINUTES * 60 * 1000;
  return (Array.isArray(others) ? others : []).some((o) => !!o && Number.isFinite(o.startMs) && Number.isFinite(o.endMs)
    && startMs - o.startMs >= SAME_FLIGHT_MS && o.endMs > atMs);
}

// The 3-hours-before entry for a flight starting at `startMs`, PLANNED (the
// hourly job books it), with the mark that lets it through quiet hours.
export function flightEntry(taskId: unknown, startMs: number, words: { title: string; body: string }): any {
  const atMs = startMs - FLIGHT_LEAD_MINUTES * 60 * 1000;
  return {
    notification_id: `planned_${String(taskId ?? '')}_event_${atMs}`,
    send_at: new Date(atMs).toISOString(),
    label: FLIGHT_LABEL,
    notification_title: words.title,
    notification_body: words.body,
    their_time: true,
  };
}

// A task already in the app that turned out to be a flight: its reminder list
// with the hour-before / "leave now" swapped for the 3-hours-before.
//   changed false + why: nothing to do, and the reason.
//   changed true: `schedule` is the new list (sorted by time); the old
//   heads-up is gone from it, so the hourly job cancels its push when it
//   books the new one (the list owns the ids: cronRefillReminders' event pass).
// `words`: the reminder's words (the caller adds the prep note when there is
// one). `addIfMissing`: the list has no heads-up ahead because quiet hours
// took it (the caller knows their quiet hours); without it a list with no
// heads-up is left as the person has it, since they may have removed it.
// A 3-hours-before already on the list at the wrong minute or without the
// mark (booked by a copy of the app from before this) is replaced like the
// hour before. A reminder the app picked that sits within 5 minutes of the
// new one (a "morning of" at 9:00 for a 12:00 flight) is that reminder: it
// goes, the same rule the planner has for two at the same moment
// (shared/eventReminderPlan.ts).
const SAME_MOMENT_MS = 5 * 60 * 1000;
const AT_START_MS = 90 * 1000;
export function flightReplan(
  task: any, nowMs: number, words: { title: string; body: string }, opts: { addIfMissing?: boolean } = {},
): { changed: boolean; why: string; schedule: any[] } {
  const schedule = (Array.isArray(task?.reminder_schedule) ? task.reminder_schedule : []).filter(Boolean).map((e: any) => ({ ...e }));
  const startMs = ms(task?.event_time || task?.next_reminder);
  if (!Number.isFinite(startMs) || startMs <= nowMs) return { changed: false, why: 'its time has passed', schedule };
  if (schedule.length === 0) return { changed: false, why: 'no reminders on it', schedule };
  const atMs = startMs - FLIGHT_LEAD_MINUTES * 60 * 1000;
  const right = (e: any) => isFlightEntry(e) && e.their_time === true && Math.abs(ms(e.send_at) - atMs) < 60 * 1000;
  if (schedule.some(right)) return { changed: false, why: 'already has it', schedule };
  if (atMs < nowMs + FLIGHT_REPLAN_MIN_AHEAD_MS) return { changed: false, why: 'less than 3 hours and 20 minutes away', schedule };
  const ahead = (e: any) => (isLeadEntry(e) || isFlightEntry(e)) && ms(e.send_at) > nowMs;
  const hasLeadAhead = schedule.some(ahead);
  if (!hasLeadAhead && opts.addIfMissing !== true) return { changed: false, why: 'no heads-up on it to replace', schedule };
  const sameMoment = (e: any) => e.their_time !== true && ms(e.send_at) > nowMs
    && Math.abs(ms(e.send_at) - atMs) <= SAME_MOMENT_MS && Math.abs(ms(e.send_at) - startMs) > AT_START_MS;
  const next = schedule.filter((e: any) => !ahead(e) && !sameMoment(e));
  next.push(flightEntry(task?.id, startMs, words));
  next.sort((a: any, b: any) => ms(a.send_at) - ms(b.send_at));
  return { changed: true, why: hasLeadAhead ? 'heads-up replaced' : 'heads-up added (quiet hours had taken it)', schedule: next };
}

// A flight already in the app that is a connection: a 3-hours-before or a
// "leave now" still ahead becomes the hour before (see A CONNECTION above).
// `hourAtMs`: where its hour-before goes, already placed for the person's
// quiet hours by the caller like any reminder the app picks (null = it would
// land inside them too late to be any use, so there is none). An hour-before
// already on the list stays as it is. One about to go out (less than 20
// minutes off) is left alone.
export function connectionReplan(
  task: any, nowMs: number, words: { title: string; body: string }, hourAtMs: number | null,
): { changed: boolean; why: string; schedule: any[] } {
  const schedule = (Array.isArray(task?.reminder_schedule) ? task.reminder_schedule : []).filter(Boolean).map((e: any) => ({ ...e }));
  const startMs = ms(task?.event_time || task?.next_reminder);
  if (!Number.isFinite(startMs) || startMs <= nowMs) return { changed: false, why: 'its time has passed', schedule };
  const soon = nowMs + FLIGHT_REPLAN_MIN_AHEAD_MS;
  const wrong = (e: any) => (isFlightEntry(e) || labelOf(e) === 'leave now') && ms(e.send_at) > soon;
  if (!schedule.some(wrong)) return { changed: false, why: 'nothing to put right', schedule };
  const next = schedule.filter((e: any) => !wrong(e));
  const hasHour = next.some((e: any) => labelOf(e) === HOUR_LABEL && ms(e.send_at) > nowMs);
  if (!hasHour && hourAtMs != null && Number.isFinite(hourAtMs) && hourAtMs > soon && hourAtMs < startMs) {
    next.push({
      notification_id: `planned_${String(task?.id ?? '')}_event_${hourAtMs}`,
      send_at: new Date(hourAtMs).toISOString(),
      label: HOUR_LABEL,
      notification_title: words.title,
      notification_body: words.body,
    });
  }
  next.sort((a: any, b: any) => ms(a.send_at) - ms(b.send_at));
  return { changed: true, why: 'a connection: the hour before', schedule: next };
}
