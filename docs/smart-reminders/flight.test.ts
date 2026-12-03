// Free check of the flight rule (no model call, no network): a flight's
// heads-up is 3 hours before, not 1, and it goes out inside quiet hours
// (base44/shared/flight.ts; Anna, Dec 3 2026: "Yes flights").
// Run: NO_COLOR=1 deno run docs/smart-reminders/flight.test.ts
// or: node --experimental-strip-types docs/smart-reminders/flight.test.ts
import { FLIGHT_LABEL, FLIGHT_LEAD_MINUTES, flightWords, flightEntry, flightReplan, isLeadEntry, isFlightEntry, isConnection, connectionWords, connectionReplan, flightSpan } from '../../base44/shared/flight.ts';
import { buildEventReminderPlan } from '../../base44/shared/eventReminderPlan.ts';

let fails = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fails++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`}`);
};

const H = 60 * 60 * 1000;
const iso = (ms: number) => new Date(ms).toISOString();
// A flight at 7:00 AM Central on Jan 15 2027 (13:00 UTC); "now" is two days before.
const START = Date.parse('2027-01-15T13:00:00Z');
const NOW = START - 48 * H;
const W = flightWords('Flight to Denver');
const entry = (label: string, atMs: number, extra: Record<string, unknown> = {}) =>
  ({ notification_id: `os_${label.replace(/\s+/g, '_')}`, send_at: iso(atMs), label, notification_title: 't', notification_body: 'b', ...extra });
const task = (schedule: any[], extra: Record<string, unknown> = {}) =>
  ({ id: 'T1', title: 'Flight to Denver', classification: 'event', event_time: iso(START), next_reminder: iso(START), reminder_schedule: schedule, ...extra });
const labels = (list: any[]) => list.map((e) => `${e.label}@${(Date.parse(e.send_at) - START) / 60000}`);

// ── The words ────────────────────────────────────────────────────────────────
eq('the words name the flight and say 3 hours', W, { title: '✈️ Flight to Denver', body: '"Flight to Denver" leaves in about 3 hours.' });
eq('a long name is cut like every other reminder (40)', flightWords('A'.repeat(50)).title, `✈️ ${'A'.repeat(37)}...`);
eq('no name still reads', flightWords('').body, '"Your flight" leaves in about 3 hours.');
eq('3 hours', [FLIGHT_LEAD_MINUTES, FLIGHT_LABEL], [180, '3 hours before']);

// ── The entry ────────────────────────────────────────────────────────────────
const fe = flightEntry('T1', START, W);
eq('the entry is 3 hours before, planned, and marked to go out in quiet hours',
  [fe.send_at, fe.label, fe.their_time, fe.notification_id.startsWith('planned_T1_event_')], [iso(START - 3 * H), '3 hours before', true, true]);
eq('labels: only the hour before and "leave now" are the heads-up it replaces',
  ['1 hour before', 'Leave now', 'night before', 'at the time', '3 hours before'].map((l) => isLeadEntry({ label: l })), [true, true, false, false, false]);
eq('its own label is known', isFlightEntry({ label: ' 3 Hours Before ' }), true);

// ── A flight already in the app ──────────────────────────────────────────────
const usual = [entry('night before', START - 11 * H), entry('1 hour before', START - H), entry('at the time', START - 60000)];
const r1 = flightReplan(task(usual), NOW, W);
eq('the hour before becomes 3 hours before; night before and its own time stay',
  [r1.changed, r1.why, labels(r1.schedule)], [true, 'heads-up replaced', ['night before@-660', '3 hours before@-180', 'at the time@-1']]);
eq('the old push id is gone from the list (so the hourly job cancels it)', r1.schedule.some((e: any) => e.notification_id === 'os_1_hour_before'), false);
eq('the list given in is not changed', labels(usual), ['night before@-660', '1 hour before@-60', 'at the time@-1']);

const r2 = flightReplan(task([entry('night before', START - 11 * H), entry('leave now', START - 95 * 60000), entry('at the time', START - 60000)]), NOW, W);
eq('a drive-time "leave now" is replaced the same way', labels(r2.schedule), ['night before@-660', '3 hours before@-180', 'at the time@-1']);

const r3 = flightReplan(task(r1.schedule), NOW, W);
eq('a second look changes nothing', [r3.changed, r3.why], [false, 'already has it']);

const noLead = [entry('night before', START - 11 * H), entry('at the time', START - 60000)];
eq('no heads-up on it and quiet hours not the reason: left as the person has it',
  [flightReplan(task(noLead), NOW, W).changed, flightReplan(task(noLead), NOW, W).why], [false, 'no heads-up on it to replace']);
const r4 = flightReplan(task(noLead), NOW, W, { addIfMissing: true });
eq('no heads-up because quiet hours took it: it gets one', [r4.changed, labels(r4.schedule)], [true, ['night before@-660', '3 hours before@-180', 'at the time@-1']]);

eq('an emptied list stays empty', [flightReplan(task([]), NOW, W, { addIfMissing: true }).changed, flightReplan(task([]), NOW, W).why], [false, 'no reminders on it']);
eq('a flight that has left is not touched', flightReplan(task(usual), START + 1, W).why, 'its time has passed');
eq('3 hours 10 minutes away: too close to book, keeps what it has',
  [flightReplan(task(usual), START - 3 * H - 10 * 60000, W).changed, flightReplan(task(usual), START - 3 * H - 10 * 60000, W).why], [false, 'less than 3 hours and 20 minutes away']);
eq('3 hours 30 minutes away: replaced', flightReplan(task(usual), START - 3 * H - 30 * 60000, W).changed, true);

// A noon flight: "morning of" at 9:00 and "3 hours before" at 9:00 are one moment.
const NOON = Date.parse('2027-01-15T18:00:00Z');
const noonTask = { ...task([entry('night before', NOON - 16 * H), entry('morning of', NOON - 3 * H), entry('1 hour before', NOON - H), entry('at the time', NOON - 60000)]), event_time: iso(NOON), next_reminder: iso(NOON) };
const r5 = flightReplan(noonTask, NOON - 48 * H, W);
eq('a "morning of" on the same minute gives way to it', r5.schedule.map((e: any) => e.label), ['night before', '3 hours before', 'at the time']);
// A 1 PM flight: morning of at 9:00, 3 hours before at 10:00. Both stay.
const ONE = Date.parse('2027-01-15T19:00:00Z');
const oneTask = { ...task([entry('morning of', ONE - 4 * H), entry('1 hour before', ONE - H), entry('at the time', ONE - 60000)]), event_time: iso(ONE), next_reminder: iso(ONE) };
eq('a "morning of" an hour earlier stays', flightReplan(oneTask, ONE - 48 * H, W).schedule.map((e: any) => e.label), ['morning of', '3 hours before', 'at the time']);

const theirs = entry('my reminder', START - 3 * H - 2 * 60000, { their_time: true });
eq('a reminder they added themselves two minutes away is never removed',
  flightReplan(task([theirs, ...usual]), NOW, W).schedule.map((e: any) => e.label), ['night before', 'my reminder', '3 hours before', 'at the time']);

const stale = entry('3 hours before', START - 2 * H, {});
const r6 = flightReplan(task([stale, entry('at the time', START - 60000)]), NOW, W);
eq('a 3-hours-before at the wrong minute and without the mark is put right',
  [r6.changed, r6.schedule.map((e: any) => `${e.label}@${(Date.parse(e.send_at) - START) / 60000}${e.their_time ? '!' : ''}`)], [true, ['3 hours before@-180!', 'at the time@-1']]);

const noZone = { ...task(usual), event_time: iso(START).replace('Z', '') };
eq('a stored time with no zone letter is read as UTC', labels(flightReplan(noZone, NOW, W).schedule)[1], '3 hours before@-180');

// ── A connection keeps the hour before ───────────────────────────────────────
// The second leg leaves at START. 3 hours before it is START - 3h.
const leg = (startOffH: number, endOffH: number) => ({ startMs: START + startOffH * H, endMs: START + endOffH * H });
eq('still in the air on the first leg 3 hours before: a connection', isConnection(START, [leg(-5, -1.5)]), true);
eq('first leg not even left yet 3 hours before (a short hop): a connection', isConnection(START, [leg(-2.5, -1.5)]), true);
eq('landed 4 hours before: not a connection, it gets the 3 hours', isConnection(START, [leg(-8, -4)]), false);
eq('a flight later the same day does not make the earlier one a connection', isConnection(START, [leg(6, 9)]), false);
eq('the same flight on the calendar twice (5 minutes apart) is not its own connection', isConnection(START, [leg(-5 / 60, 3)]), false);
eq('no other flights: not a connection', [isConnection(START, []), isConnection(START, null as any)], [false, false]);
eq('a flight with no known times is ignored', isConnection(START, [{ startMs: NaN, endMs: NaN }]), false);
eq('the connection\'s words', connectionWords('Flight to Denver'), { title: '✈️ Flight to Denver', body: '"Flight to Denver" leaves in about an hour.' });

const span = (extra: Record<string, unknown>, cal?: number) => { const sp = flightSpan({ id: 'A', event_time: iso(START), ...extra }, cal); return (sp.endMs - sp.startMs) / 60000; };
eq('how long a flight runs: its end time, the calendar, the saved length, else 3 hours',
  [span({ end_time: iso(START + 2 * H) }, 5 * H), span({}, 4 * H), span({ event_guess_minutes: 148 }), span({})], [120, 240, 148, 180]);
eq('an end time before the start, or a nonsense length, is not used', [span({ end_time: iso(START - H) }), span({ event_guess_minutes: 0 }), span({}, 30 * H)], [180, 180, 180]);
// Two legs with no lengths on them: 3:25 PM and 7:59 PM.
const A0 = Date.parse('2027-01-15T21:25:00Z'); const B0 = Date.parse('2027-01-16T01:59:00Z');
eq('two legs four and a half hours apart with no lengths saved: the second is a connection, the first is not',
  [isConnection(B0, [flightSpan({ event_time: iso(A0) })]), isConnection(A0, [flightSpan({ event_time: iso(B0) })])], [true, false]);
eq('out in the morning and back ten hours later: not a connection', isConnection(START + 10 * H, [flightSpan({ event_time: iso(START) })]), false);

const CW = connectionWords('Flight to Denver');
const withThree = [entry('night before', START - 11 * H), { ...flightEntry('T1', START, W), notification_id: 'os_three' }, entry('at the time', START - 60000)];
const c1 = connectionReplan(task(withThree), NOW, CW, START - H);
eq('a connection planned with 3 hours before gets the hour before back',
  [c1.changed, labels(c1.schedule), c1.schedule[1].their_time === true], [true, ['night before@-660', '1 hour before@-60', 'at the time@-1'], false]);
const c2 = connectionReplan(task([entry('leave now', START - 3 * H), entry('at the time', START - 60000)]), NOW, CW, START - H);
eq('a connection\'s drive-time "leave now" becomes the hour before', labels(c2.schedule), ['1 hour before@-60', 'at the time@-1']);
eq('a connection that already has the hour before is left alone', connectionReplan(task(usual), NOW, CW, START - H).changed, false);
const c3 = connectionReplan(task([entry('leave now', START - 3 * H), entry('1 hour before', START - H), entry('at the time', START - 60000)]), NOW, CW, START - H);
eq('never two hour-befores', labels(c3.schedule), ['1 hour before@-60', 'at the time@-1']);
const c4 = connectionReplan(task(withThree), NOW, CW, null);
eq('quiet hours leave no room for the hour before: the 3-hours-before still goes', labels(c4.schedule), ['night before@-660', 'at the time@-1']);
eq('a "leave now" 10 minutes from going out is left alone',
  connectionReplan(task([entry('leave now', START - 3 * H)]), START - 3 * H - 10 * 60000, CW, START - H).changed, false);
eq('after the swap a second look changes nothing', connectionReplan(task(c1.schedule), NOW, CW, START - H).changed, false);

// ── The planner (every booking path's quiet-hours step) ──────────────────────
// Quiet hours 10 PM to 9:30 AM Central; the flight is at 7:00 AM.
const quiet = { enabled: true, startMin: 22 * 60, endMin: 9 * 60 + 30 };
const raw = (flight: boolean) => [
  { days_before: 1, hour: 20, minute: 0, relative_minutes_before: null, label: 'night before', notification_title: 'n', notification_body: 'n' },
  flight
    ? { relative_minutes_before: 180, label: FLIGHT_LABEL, their_time: true, notification_title: W.title, notification_body: W.body }
    : { relative_minutes_before: 60, label: '1 hour before', notification_title: 'h', notification_body: 'h' },
  { relative_minutes_before: 0, label: 'at the time', notification_title: 'a', notification_body: 'a' },
];
const plan = (flight: boolean, startIsTheirs = true) => buildEventReminderPlan({
  taskId: 'T1', rawReminders: raw(flight), eventStartISO: iso(START), title: 'Flight to Denver', isAllDay: false, isEvent: true,
  timeZone: 'America/Chicago', nowMs: NOW, quiet, startIsTheirs,
});
eq('before: a 7 AM event\'s hour-before is dropped by quiet hours', plan(false).map((e) => e.label), ['night before', 'at the time']);
const p = plan(true);
eq('a 7 AM flight: 3 hours before goes out at 4 AM, inside quiet hours', labels(p), ['night before@-660', '3 hours before@-180', 'at the time@-1']);
eq('only that entry carries the mark', p.map((e) => e.their_time === true), [false, true, false]);
eq('with quiet hours off nothing else changes', buildEventReminderPlan({
  taskId: 'T1', rawReminders: raw(true), eventStartISO: iso(START), title: 'x', isAllDay: false, isEvent: true, timeZone: 'America/Chicago', nowMs: NOW,
}).map((e) => e.label), ['night before', '3 hours before', 'at the time']);

// A flight at 12:30 PM with quiet hours to 9:30 AM: "morning of" (9:00) moves to 9:30,
// the same minute as "3 hours before". The marked one is the one kept.
const HALF = Date.parse('2027-01-15T18:30:00Z');
const tie = buildEventReminderPlan({
  taskId: 'T1', eventStartISO: iso(HALF), title: 'x', isAllDay: false, isEvent: true, timeZone: 'America/Chicago', nowMs: HALF - 48 * H, quiet, startIsTheirs: true,
  rawReminders: [
    { days_before: 0, hour: 9, minute: 0, relative_minutes_before: null, label: 'morning of', notification_title: 'm', notification_body: 'm' },
    { relative_minutes_before: 180, label: FLIGHT_LABEL, their_time: true, notification_title: W.title, notification_body: W.body },
    { relative_minutes_before: 0, label: 'at the time', notification_title: 'a', notification_body: 'a' },
  ],
});
eq('two on one minute: the marked one is kept', tie.map((e) => `${e.label}${e.their_time ? '!' : ''}`), ['3 hours before!', 'at the time']);
// Two unmarked ones on one minute: the earlier listed stays, as before.
const plain = buildEventReminderPlan({
  taskId: 'T1', eventStartISO: iso(START + 4 * H), title: 'x', isAllDay: false, isEvent: true, timeZone: 'America/Chicago', nowMs: NOW,
  rawReminders: [
    { relative_minutes_before: 60, label: 'first', notification_title: '1', notification_body: '1' },
    { relative_minutes_before: 58, label: 'second', notification_title: '2', notification_body: '2' },
  ],
});
eq('two unmarked on one moment: the earlier stays, as before', plain.map((e) => e.label), ['first']);

console.log(fails ? `${fails} FAILED` : 'all passed');
if (fails) throw new Error(`${fails} failed`);
