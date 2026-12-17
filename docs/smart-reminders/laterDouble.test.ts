// Free check of "Later breaks double, still judged from what the task is"
// (no model call, no network). Run:
// NO_COLOR=1 deno run docs/smart-reminders/laterDouble.test.ts
// or: node --experimental-strip-types docs/smart-reminders/laterDouble.test.ts
import { LATER_GROWTH, lastBreakMinutes, doubledFloor, grownMinutes, carriedBreak } from '../../base44/shared/laterDouble.ts';

let fails = 0;
let passes = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const same = (a: unknown, b: unknown) => (typeof a === 'number' && typeof b === 'number' && Number.isNaN(a) && Number.isNaN(b)) || JSON.stringify(a) === JSON.stringify(b);
  if (same(got, want)) passes++; else { fails++; console.log(`FAIL ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`); }
};

const DAY = '2026-03-10';
const MORNING = 14 * 60; // "done for the day": the table's limit from the 3rd press on (medium), a long way off

eq('it doubles', LATER_GROWTH, 2);

// ── the stretch before this one ──
eq('no task', lastBreakMinutes(null, DAY), NaN);
eq('never put off', lastBreakMinutes({ id: 't' }, DAY), NaN);
eq('put off on another day: a new day starts over', lastBreakMinutes({ not_now_day: '2026-03-09', last_alarm_choice: { choice: 'later', break_minutes: 60 } }, DAY), NaN);
eq('put off today, judged 30', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'later', break_minutes: 30 } }, DAY), 30);
eq('a snooze that kept its judged length', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'snooze', minutes: 10, break_minutes: 45 } }, DAY), 45);
eq('a snooze with no judged length: not known', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'snooze', minutes: 10, at: '2026-03-10T15:00:00.000Z', until: '2026-03-10T15:10:00.000Z' } }, DAY), NaN);
eq('a Later that got the table: what it actually got', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'later', at: '2026-03-10T15:00:00.000Z', until: '2026-03-10T18:00:00.000Z' } }, DAY), 180);
eq('the same, times stored with no zone letter', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'later', at: '2026-03-10T15:00:00.000', until: '2026-03-10T16:30:00.000' } }, DAY), 90);
eq('a judged length wins over the clock', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'later', break_minutes: 30, at: '2026-03-10T15:00:00.000Z', until: '2026-03-10T18:00:00.000Z' } }, DAY), 30);
eq('a RIGHT THEN come-back is not one of the day\'s stretches', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'later', right_then: 2, break_minutes: 10 } }, DAY), NaN);
eq('a dismiss tells nothing', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'dismiss', at: '2026-03-10T15:00:00.000Z' } }, DAY), NaN);
eq('broken times', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'later', at: 'x', until: 'y' } }, DAY), NaN);
eq('an end before its start', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'later', at: '2026-03-10T18:00:00.000Z', until: '2026-03-10T15:00:00.000Z' } }, DAY), NaN);
eq('no day given', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'later', break_minutes: 30 } }, ''), NaN);

// ── the first stretch of the day is the judge's ──
eq('first press, judged 30', grownMinutes(30, NaN, 180), 30);
eq('first press, judged 120 (a relaxed thing)', grownMinutes(120, NaN, 180), 120);
eq('first press, judged over the limit: the limit', grownMinutes(400, NaN, 180), 180);
eq('first press, no answer: the table (null)', grownMinutes(null, NaN, 180), null);

// ── every one after it is at least double ──
eq('second press, judge says 45 after 30: 60', grownMinutes(45, 30, 180), 60);
eq('third press, judge says 60 after 60: 120', grownMinutes(60, 60, MORNING), 120);
eq('fourth press, judge says 60 after 120: 240', grownMinutes(60, 120, MORNING), 240);
eq('the judge may say longer than double', grownMinutes(150, 30, 180), 150);
eq('double is over the limit: the limit', grownMinutes(60, 120, 180), 180);
eq('longer than double and over the limit: the limit', grownMinutes(500, 120, 180), 180);
eq('no answer from the judge, last one known: double', grownMinutes(null, 60, MORNING), 120);
eq('no answer, double over the limit: the limit', grownMinutes(null, 120, 180), 180);
eq('a judge answer of 0 counts as none', grownMinutes(0, 30, 180), 60);
eq('rounding: 45 then 90', grownMinutes(50, 45, MORNING), 90);

// ── a snooze pressed again in the same run keeps its length ──
eq('same run, judged shorter: as long as before, not doubled', grownMinutes(20, 45, 180, false), 45);
eq('same run, judged longer: the longer one', grownMinutes(60, 45, 180, false), 60);
eq('same run, no answer: the table (null), as before', grownMinutes(null, 45, 180, false), null);

// ── nothing to go on ──
eq('no limit', grownMinutes(30, 30, NaN), null);
eq('limit of 0', grownMinutes(30, 30, 0), null);

// ── the floor the judge is told ──
eq('floor after 30', doubledFloor(30, 180), 60);
eq('floor after 120 with a 3-hour limit', doubledFloor(120, 180), 180);
eq('no stretch before it: no floor', doubledFloor(NaN, 180), null);
eq('no limit: no floor', doubledFloor(30, NaN), null);

// ── Dec 13 2026 over again: five presses on a daily task, the judge's own answers ──
// What she got: 30, 45, 60, 60, 60. The table for a medium task: 3 hours, 3
// hours, then done for the day.
{
  const judgeSaid = [30, 45, 60, 60, 60];
  const limits = [180, 180, MORNING, MORNING, MORNING];
  const got: number[] = [];
  let prev = NaN;
  for (let i = 0; i < judgeSaid.length; i++) {
    const m = grownMinutes(judgeSaid[i], prev, limits[i]) as number;
    got.push(m);
    prev = m;
  }
  eq('that day again: 30, 60, 120, 240, 480', got, [30, 60, 120, 240, 480]);
  // Rings by 4:09 PM (969 minutes into the day), when a reminder comes back
  // about 9 minutes after each stretch ends and is put off at once.
  let at = 11 * 60; // the 11:00 one, set by them
  let rings = 1;
  for (const m of got) {
    at = at + m + 9;
    if (at <= 16 * 60 + 9) rings++; else break;
  }
  eq('rings by 4:09 PM that day: 4, not 6', rings, 4);
  // The same presses before this rule.
  let atOld = 11 * 60;
  let ringsOld = 1;
  for (const m of judgeSaid) {
    atOld = atOld + m + 9;
    if (atOld <= 16 * 60 + 9) ringsOld++; else break;
  }
  eq('and before the rule: 6', ringsOld, 6);
}

// ── a high-priority task: table 2 hours, 3 hours, 2 hours, then the day ──
{
  const limits = [120, 180, 120, MORNING];
  const got: number[] = [];
  let prev = NaN;
  for (let i = 0; i < limits.length; i++) {
    const m = grownMinutes(25, prev, limits[i]) as number;
    got.push(m);
    prev = m;
  }
  eq('high priority, judge keeps saying 25: 25, 50, 100, 200', got, [25, 50, 100, 200]);
}
// The table is still the limit even where it steps down (high: 3 hours, then 2).
eq('high priority, third press after a 3-hour one: the table\'s 2 hours', grownMinutes(30, 180, 120), 120);

// ── Dec 17 2026: a ring-out between two Laters keeps the day's last stretch ──
const rangOut = { not_now_day: DAY, last_alarm_choice: { choice: 'ignored', at: '2026-03-10T19:40:00.000Z', last_break_minutes: 80, last_break_day: DAY } };
eq('a ring-out that carried the last stretch: 80', lastBreakMinutes(rangOut, DAY), 80);
eq('a ring-out that carried one from another day: not known', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'ignored', last_break_minutes: 80, last_break_day: '2026-03-09' } }, DAY), NaN);
eq('a closed alarm that carried it', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'closed', how: 'home', last_break_minutes: 40, last_break_day: DAY } }, DAY), 40);
eq('a RIGHT THEN come-back that carried the day\'s last stretch: that one, not its own', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'later', right_then: 1, break_minutes: 5, last_break_minutes: 30, last_break_day: DAY } }, DAY), 30);
eq('a record\'s own judged length wins over what it carried', lastBreakMinutes({ not_now_day: DAY, last_alarm_choice: { choice: 'snooze', break_minutes: 45, last_break_minutes: 20, last_break_day: DAY } }, DAY), 45);
eq('carried: from a Later today', carriedBreak({ not_now_day: DAY, last_alarm_choice: { choice: 'later', break_minutes: 80 } }), { last_break_minutes: 80, last_break_day: DAY });
eq('carried: through a second ring-out in a row', carriedBreak(rangOut), { last_break_minutes: 80, last_break_day: DAY });
eq('carried: nothing when the task was never put off', carriedBreak({ id: 't', last_alarm_choice: { choice: 'ignored' } }), {});
eq('carried: nothing from a dismiss with nothing before it', carriedBreak({ not_now_day: DAY, last_alarm_choice: { choice: 'dismiss', at: '2026-03-10T15:00:00.000Z' } }), {});
eq('carried: yesterday\'s stretch keeps yesterday\'s day', carriedBreak({ not_now_day: '2026-03-09', last_alarm_choice: { choice: 'later', break_minutes: 60 } }), { last_break_minutes: 60, last_break_day: '2026-03-09' });
// Her pills, Dec 16 2026: Later (20), Later (40), Later (80), the alarm rang
// out twice, then Later again with the judge saying 60. What the phone report
// does to the record on each ring-out is the spread below.
{
  let task: any = { not_now_day: DAY, last_alarm_choice: { choice: 'later', break_minutes: 80 } };
  for (let i = 0; i < 2; i++) task = { ...task, last_alarm_choice: { choice: 'ignored', at: '2026-03-10T19:40:00.000Z', ...carriedBreak(task) } };
  eq('after two ring-outs the last stretch is still 80', lastBreakMinutes(task, DAY), 80);
  eq('so the fourth Later is 160, not the 60 she got', grownMinutes(60, lastBreakMinutes(task, DAY), MORNING), 160);
  // The same record the next morning tells nothing: a new day starts over.
  eq('and the next day it starts over', lastBreakMinutes(task, '2026-03-11'), NaN);
}

console.log(`${passes} passed, ${fails} failed`);
if (fails > 0) throw new Error(`${fails} failed`);
