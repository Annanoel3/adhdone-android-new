// Run: NO_COLOR=1 deno run docs/smart-reminders/ownTime.test.ts
// (or: node --experimental-strip-types docs/smart-reminders/ownTime.test.ts)
// The rules in src/components/utils/ownTime.js and quietLengths.js.
// @ts-nocheck
import { ownTimeStamp, routineStyle, staysDeadline } from '../../src/components/utils/ownTime.js';
import { QUIET_CHOICES, QUIET_STEP_MAX, quietSteps, quietLabel } from '../../src/components/utils/quietLengths.js';

let failed = 0;
let passed = 0;
function check(name: string, got: any, want: any) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a === b) { passed++; return; }
  failed++;
  console.log(`FAIL ${name}\n  got  ${a}\n  want ${b}`);
}
const once = { reminder_interval: 'once' };

// ── ownTimeStamp ──
// A task typed with no time (no rhythm), given a time in Task Details.
check('no rhythm + a time picked', ownTimeStamp({ deadline_style: 'on' }, { dayOnly: false, picked: true }), once);
check('null rhythm counts as none', ownTimeStamp({ reminder_interval: null, deadline_style: 'on' }, { picked: true }), once);
// Already filed, or a rhythm they asked for: nothing to add.
check("already 'once'", ownTimeStamp({ reminder_interval: 'once' }, { picked: true }), {});
check('a rhythm keeps its own pace', ownTimeStamp({ reminder_interval: '1hour' }, { picked: true }), {});
// An all-day save has no clock time.
check('all-day save', ownTimeStamp({ deadline_style: 'on' }, { dayOnly: true, picked: false }), {});
check('all-day save, by', ownTimeStamp({ deadline_style: 'by' }, { dayOnly: true }), {});
// A repeating task moved to another day from the card's chip, no time picked:
// "on", its reminder is booked at the chip's time, so it is filed.
check('repeat moved a day, no time picked', ownTimeStamp({ deadline_style: 'on', recurrence_pattern: 'daily' }, { dayOnly: false, picked: false, styleAfter: 'on' }), once);
// A first date on the card with no time: a "by" deadline at the chip's 9 AM
// default. Nobody named 9 AM, so it is not filed as a clock deadline.
check('first date, no time, becomes by', ownTimeStamp({ deadline_style: 'on' }, { dayOnly: false, picked: false, styleAfter: 'by' }), {});
check('by with no styleAfter given, no time picked', ownTimeStamp({ deadline_style: 'by' }, { picked: false }), {});
// A "by" deadline whose clock time they did pick is filed (Smart Reminders
// then sees the time on it).
check('by + a time picked', ownTimeStamp({ deadline_style: 'on' }, { picked: true, styleAfter: 'by' }), once);
// Birthdays keep their own scheduler.
check('birthday by person', ownTimeStamp({ birthday_person: 'x' }, { picked: true }), {});
check('birthday by kind', ownTimeStamp({ classification: 'birthday' }, { picked: true }), {});
check('own birthday', ownTimeStamp({ is_own_birthday: true }, { picked: true }), {});
check('an event with no rhythm is filed too', ownTimeStamp({ classification: 'event' }, { picked: true }), once);
check('no task', ownTimeStamp(null, { picked: true }), {});
check('no options', ownTimeStamp({ deadline_style: 'on' }), once);

// ── routineStyle ──
const byTask = { deadline_style: 'by' };
check('repeat + by + a time: rings at that time', routineStyle(byTask, { repeating: true, rhythm: false, dayOnly: false }), { deadline_style: 'on' });
check('repeat + on: nothing to change', routineStyle({ deadline_style: 'on' }, { repeating: true }), {});
check('one-time by stays a deadline', routineStyle(byTask, { repeating: false }), {});
check('repeat + by, all-day: no clock time, stays', routineStyle(byTask, { repeating: true, dayOnly: true }), {});
check('a rhythm is left alone', routineStyle(byTask, { repeating: true, rhythm: true }), {});
check('an event is left alone', routineStyle({ deadline_style: 'by', classification: 'event' }, { repeating: true }), {});
check('a birthday is left alone', routineStyle({ deadline_style: 'by', birthday_person: 'x' }, { repeating: true }), {});
check('no style at all', routineStyle({}, { repeating: true }), {});
check('no task', routineStyle(null, { repeating: true }), {});

// ── staysDeadline (what the confirmation may say) ──
check('was by, one-time', staysDeadline(byTask, {}), true);
check('just became by', staysDeadline({ deadline_style: 'on' }, { styleFix: { deadline_style: 'by' } }), true);
check('on stays on', staysDeadline({ deadline_style: 'on' }, {}), false);
check('a repeat whose by was dropped', staysDeadline(byTask, { routine: { deadline_style: 'on' } }), false);
check('an event is never a by deadline', staysDeadline({ deadline_style: 'by', classification: 'event' }, {}), false);
check('no task', staysDeadline(null, {}), false);

// ── the Dec 5 2026 sign-up, as saved ──
// Day one: "Later today" (by, all-day), made daily, then 9 PM in Task Details.
{
  const t = { deadline_style: 'by', day_only_task: true, reminder_interval: 'once', recurrence_pattern: 'daily' };
  const routine = routineStyle(t, { repeating: true, rhythm: false, dayOnly: false });
  check('day one: the daily 9 PM is no longer a by', routine, { deadline_style: 'on' });
  check('day one: so it is not told "until then"', staysDeadline(t, { routine }), false);
}
// Day one, the other order: 9 PM first (one-time, stays a deadline, told so),
// then Daily (the clock time becomes the routine's).
{
  const t = { deadline_style: 'by', day_only_task: true, reminder_interval: 'once' };
  check('time first: still a deadline', routineStyle(t, { repeating: false, dayOnly: false }), {});
  check('time first: told "until then"', staysDeadline(t, {}), true);
  const withTime = { ...t, day_only_task: false, next_reminder: '2026-12-06T02:00:00.000Z' };
  check('then daily: rings at its time', routineStyle(withTime, { repeating: true, rhythm: false, dayOnly: false }), { deadline_style: 'on' });
}
// Day two: a copy (no rhythm, daily, "on") given 3 PM in Task Details.
check('day two: the 3 PM copy is filed', ownTimeStamp({ deadline_style: 'on', recurrence_pattern: 'daily', reminder_interval: null }, { dayOnly: false, picked: true, styleAfter: 'on' }), once);

// ── quiet lengths ──
check('1 hour', quietSteps(1), [1]);
check('2 hours', quietSteps(2), [2]);
check('3 hours', quietSteps(3), [3]);
check('4 hours', quietSteps(4), [3, 1]);
check('8 hours', quietSteps(8), [3, 3, 2]);
check('12 hours', quietSteps(12), [3, 3, 3, 3]);
check('nothing', quietSteps(0), []);
check('junk', quietSteps('x'), []);
check('negative', quietSteps(-2), []);
check('half hours round', quietSteps(2.4), [2]);
check('never past a day', quietSteps(99).reduce((a: number, b: number) => a + b, 0), 24);
for (const h of QUIET_CHOICES) {
  const steps = quietSteps(h);
  check(`choice ${h} adds up`, steps.reduce((a: number, b: number) => a + b, 0), h);
  check(`choice ${h}: every call is one the phone takes`, steps.every((x: number) => x >= 1 && x <= QUIET_STEP_MAX), true);
}
check('choices rise', QUIET_CHOICES.every((h: number, i: number) => i === 0 || h > QUIET_CHOICES[i - 1]), true);
check('label 1', quietLabel(1), '1 hour');
check('label 8', quietLabel(8), '8 hours');

console.log(`${passed} passed, ${failed} failed`);
if (failed) { try { (globalThis as any).Deno?.exit(1); } catch (_) {} try { (globalThis as any).process?.exit(1); } catch (_) {} }
