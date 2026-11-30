// The cases for RIGHT THEN (base44/shared/rightThen.ts; Anna, Nov 30 2026): a
// task that has to happen at its time comes back in 5 minutes, then 10. Which
// tasks it can apply to, finding the time they set, what a Later does at each
// step, what gets booked for someone on notifications, and how the model's
// answer is kept. Nothing here touches the app, the model or anyone's data.
// Run from the app's root:
//   deno run docs/smart-reminders/rightThen.test.ts
// Every line must print "ok"; a FAIL means the rule no longer does what
// RULES.md says it does.
import {
  leftOut, ownTimeNear, chainAt, afterLater, afterMissed, silentRings, heldUntil, rightThenAnswer, judgeDue, judgmentStamp,
  wordingPrint, ringEntry, ringLabel, ownTimeWords, rightThenPrompt, rightThenFacts,
  RIGHT_THEN_KIND, RIGHT_THEN_STEPS_MIN, RIGHT_THEN_WINDOW_MS, RIGHT_THEN_BOOK_AHEAD_MS,
} from '../../base44/shared/rightThen.ts';

let fails = 0;
const eq = (name: string, got: any, want: any) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) { fails++; console.log(`FAIL ${name}\n   got  ${JSON.stringify(got)}\n   want ${JSON.stringify(want)}`); } else console.log(`ok   ${name}`);
};
const MIN = 60 * 1000;
const TZ = 'America/Chicago';
// 8:40 AM in Chicago on Mon Nov 30 2026 (CST, UTC-6).
const T = Date.parse('2026-11-30T14:40:00.000Z');
const iso = (ms: number) => new Date(ms).toISOString();
const mins = (list: number[] | null, from = T) => (list ? list.map((x) => Math.round((x - from) / 1000) / 60) : null);
// A one-time task set for 8:40 AM that day, the way the app saves one.
const task = (extra: any = {}) => ({
  id: 't1', title: 'Take the bins out', original_input: 'take the bins out tomorrow at 8:40 am', status: 'active',
  classification: 'task', urgency: 'medium', reminder_interval: 'once', recurrence_pattern: 'none',
  time_stated: true, anchor_time: '08:40', event_time: iso(T), next_reminder: iso(T),
  reminder_schedule: [{ notification_id: 'own', send_at: iso(T), label: 'at the time', notification_title: 'Bins out', notification_body: 'It\'s 8:40: the bins go out now.' }],
  ...extra,
});
const ring = (afterMin: number, id = `r${afterMin}`) => ringEntry(T + afterMin * MIN, id, { title: 'Bins out', body: 'It\'s 8:40: the bins go out now.' }, 0);
const withRings = (list: number[], extra: any = {}) => task({ ...extra, reminder_schedule: [...task().reminder_schedule, ...list.map((m) => ring(m))] });

// Which tasks it can apply to.
{
  eq('a task with a time they set: in', leftOut(task()), '');
  eq('an event: out', leftOut(task({ classification: 'event' })), 'event');
  eq('a birthday: out', [leftOut(task({ classification: 'birthday' })), leftOut(task({ birthday_person: 'Sam' })), leftOut(task({ is_own_birthday: true }))], ['event', 'event', 'event']);
  eq('a time the app picked ("tonight"): out', leftOut(task({ time_stated: false })), 'no_time');
  eq('no time at all: out', leftOut(task({ time_stated: undefined })), 'no_time');
  eq('a rhythm they asked for: out', leftOut(task({ reminder_interval: '30min' })), 'rhythm');
  eq('a step of a task: out', leftOut(task({ parent_task_id: 'p1' })), 'step');
  eq('finished: out', leftOut(task({ status: 'completed' })), 'not_active');
  eq('on the Back Burner: out', leftOut(task({ silenced: true })), 'back_burner');
  eq('a bill with a time: in (the model decides)', leftOut(task({ classification: 'payment' })), '');
  eq('repeats daily at a time they set: in', leftOut(task({ recurrence_pattern: 'daily' })), '');
  eq('gone: out', leftOut(null), 'gone');
}

// Finding the time they set.
{
  eq('at its time', ownTimeNear(task(), TZ, T, 2 * 60 * MIN), T);
  eq('20 minutes after', ownTimeNear(task(), TZ, T + 20 * MIN, 2 * 60 * MIN), T);
  eq('3 hours after: not near any more', Number.isNaN(ownTimeNear(task(), TZ, T + 180 * MIN, 2 * 60 * MIN)), true);
  eq('5 minutes before, looking ahead', ownTimeNear(task(), TZ, T - 5 * MIN, 15 * MIN, 6 * 60 * MIN), T);
  eq('5 minutes before, not looking ahead', Number.isNaN(ownTimeNear(task(), TZ, T - 5 * MIN, 15 * MIN, 0)), true);
  eq('a time the app picked is never theirs', Number.isNaN(ownTimeNear(task({ time_stated: false }), TZ, T, 2 * 60 * MIN)), true);
  eq('a clock time that isn\'t the one they named', Number.isNaN(ownTimeNear(task({ anchor_time: '09:00', event_time: null }), TZ, T, 2 * 60 * MIN)), true);
  eq('saved without a zone letter (the platform\'s way)', ownTimeNear(task({ event_time: '2026-11-30T14:40:00.000000', next_reminder: '2026-11-30T14:40:00.000000' }), TZ, T, 2 * 60 * MIN), T);
}

// Someone on alarms pressing Later.
{
  eq('first Later, 16 seconds in: back in 5 minutes', mins(afterLater(T, T + 16 * 1000, [], 'alarm'), T + 16 * 1000), [5]);
  eq('second Later, on the one that came back: 10 minutes', mins(afterLater(T, T + 6 * MIN, [T + 5 * MIN + 16000], 'alarm'), T + 6 * MIN), [10]);
  eq('third Later: the usual break', afterLater(T, T + 17 * MIN, [T + 5 * MIN, T + 16 * MIN], 'alarm'), null);
  eq('Later 14 minutes after it rang: still about it', mins(afterLater(T, T + 14 * MIN, [], 'alarm'), T + 14 * MIN), [5]);
  eq('Later 16 minutes after it rang: something else, the usual break', afterLater(T, T + 16 * MIN, [], 'alarm'), null);
  eq('the 15 minutes run from its last ring', mins(afterLater(T, T + 19 * MIN, [T + 5 * MIN], 'alarm'), T + 19 * MIN), [10]);
  eq('Later well before its time: not this rule', afterLater(T, T - 30 * MIN, [], 'alarm'), null);
  eq('a come-back booked but not rung yet doesn\'t use up a step', mins(afterLater(T, T + 1 * MIN, [T + 5 * MIN], 'alarm'), T + 1 * MIN), [5]);
  eq('lands on a whole second', (afterLater(T, T + 16005, [], 'alarm') || [0])[0] % 1000, 0);
  eq('never before 5 full minutes', (afterLater(T, T + 16005, [], 'alarm') || [0])[0] - (T + 16005) >= 5 * MIN, true);
  eq('no time: not this rule', afterLater(NaN, T, [], 'alarm'), null);
}

// Someone on notifications: the step after is booked too.
{
  eq('Later on a notification: 5 minutes, and 10 after that', mins(afterLater(T, T + 1 * MIN, [], 'notification'), T + 1 * MIN), [5, 15]);
  eq('Later on the second one: 10 minutes, nothing after', mins(afterLater(T, T + 6 * MIN, [T + 5 * MIN], 'notification'), T + 6 * MIN), [10]);
  eq('both gone: the usual break', afterLater(T, T + 16 * MIN, [T + 5 * MIN, T + 15 * MIN], 'notification'), null);
}

// Someone on notifications who presses nothing: not checked off is the Later.
{
  const none = chainAt(task(), T, T - 5 * MIN);
  eq('5 minutes before its time: both booked', mins(silentRings(T, T - 5 * MIN, none, NaN)), [5, 15]);
  eq('11 minutes before: booked (the run before its time)', mins(silentRings(T, T - RIGHT_THEN_BOOK_AHEAD_MS, none, NaN)), [5, 15]);
  eq('12 minutes before: not yet', silentRings(T, T - 12 * MIN, none, NaN), []);
  eq('a day before: not yet', silentRings(T, T - 24 * 60 * MIN, none, NaN), []);
  eq('1 minute after its time (added late): both still booked', mins(silentRings(T, T + 1 * MIN, none, NaN)), [5, 15]);
  eq('6 minutes after: the first is gone and not made up, the second booked', mins(silentRings(T, T + 6 * MIN, none, NaN)), [15]);
  eq('20 minutes after: nothing', silentRings(T, T + 20 * MIN, none, NaN), []);
  const booked = chainAt(withRings([5, 15]), T, T - 1 * MIN);
  eq('already booked: nothing more', silentRings(T, T - 1 * MIN, booked, NaN), []);
  eq('one gone, one booked: nothing more', silentRings(T, T + 9 * MIN, chainAt(withRings([5, 15]), T, T + 9 * MIN), NaN), []);
  eq('both gone: nothing more', silentRings(T, T + 16 * MIN, chainAt(withRings([5, 15]), T, T + 16 * MIN), NaN), []);
  eq('on a break they asked for until 9:10: nothing inside it', silentRings(T, T - 5 * MIN, none, T + 30 * MIN), []);
  eq('a break that ends at 8:50: only the one after it', mins(silentRings(T, T - 5 * MIN, none, T + 10 * MIN)), [15]);
  eq('no time: nothing', silentRings(NaN, T, none, NaN), []);
}

// Where a task stands, read off its reminder list.
{
  const t = withRings([5, 15]);
  eq('before either: two booked', [chainAt(t, T, T + 1 * MIN).fired.length, chainAt(t, T, T + 1 * MIN).pending.length], [0, 2]);
  eq('after the first: one gone, one booked', [mins(chainAt(t, T, T + 6 * MIN).fired), chainAt(t, T, T + 6 * MIN).pending.map((p) => p.id)], [[5], ['r15']]);
  eq('after both: two gone', mins(chainAt(t, T, T + 20 * MIN).fired), [5, 15]);
  eq('the reminder at its own time is not a come-back', chainAt(task(), T, T + 20 * MIN), { fired: [], pending: [], stale: [] });
  // The task's time was moved to 3 PM: the old come-backs belong to nothing.
  const moved = T + 380 * MIN;
  eq('time moved: the booked ones are stale', chainAt(t, moved, T - 5 * MIN).stale.map((p) => p.id), ['r5', 'r15']);
  eq('time moved: ones already gone are just history', chainAt(t, moved, T + 20 * MIN), { fired: [], pending: [], stale: [] });
  eq('no time at all: anything booked is stale', chainAt(t, NaN, T - 5 * MIN).stale.length, 2);
  eq('an entry is booked like one they added themselves', [ring(5).their_time, ring(5).kind, ring(5).scheduled], [true, RIGHT_THEN_KIND, true]);
  eq('labels', [ringLabel(0), ringLabel(1), ringLabel(7)], ['again, 5 minutes later', 'again, 10 minutes later', 'again, 10 minutes later']);
  eq('it rings again with the words it had', ownTimeWords(t, T), { title: 'Bins out', body: 'It\'s 8:40: the bins go out now.' });
  eq('no words on file: none', ownTimeWords(task({ reminder_schedule: [] }), T), null);
}

// A break or snooze they asked for.
{
  eq('none', Number.isNaN(heldUntil(task(), T)), true);
  eq('a Later break', heldUntil(task({ later_until: iso(T + 30 * MIN) }), T), T + 30 * MIN);
  eq('a snooze they picked', heldUntil(task({ snoozed_until: iso(T + 10 * MIN) }), T), T + 10 * MIN);
  eq('the later of the two', heldUntil(task({ later_until: iso(T + 30 * MIN), snoozed_until: iso(T + 10 * MIN) }), T), T + 30 * MIN);
  eq('one that is over', Number.isNaN(heldUntil(task({ later_until: iso(T - 30 * MIN) }), T)), true);
}

// The model's answer, kept with a print of the task's words.
{
  const t = task();
  eq('not read yet', [rightThenAnswer(t), judgeDue(t, T)], [null, true]);
  const yes = { ...t, right_then: judgmentStamp(t, true, 'The truck comes at a set time.', iso(T - 60 * MIN)) };
  eq('read: yes', [rightThenAnswer(yes), judgeDue(yes, T)], [true, false]);
  const no = { ...t, right_then: judgmentStamp(t, false, 'It can wait.', iso(T - 60 * MIN)) };
  eq('read: no', [rightThenAnswer(no), judgeDue(no, T)], [false, false]);
  eq('reworded since: read again', [rightThenAnswer({ ...yes, title: 'Take the bins out before the truck' }), judgeDue({ ...yes, title: 'Take the bins out before the truck' }, T)], [null, true]);
  eq('a space or two changes nothing', rightThenAnswer({ ...yes, title: ' Take the  bins out ' }), true);
  eq('priority, date and notes changing don\'t ask for a new reading', rightThenAnswer({ ...yes, urgency: 'high', notes: 'blue bin too', event_time: iso(T + 60 * MIN) }), true);
  eq('the next round of a repeating task keeps the answer', rightThenAnswer({ ...task({ id: 't2', event_time: iso(T + 24 * 60 * MIN) }), right_then: yes.right_then }), true);
  const tried = { ...t, right_then: judgmentStamp(t, null, '', iso(T - 20 * MIN)) };
  eq('no answer 20 minutes ago: not yet again', [rightThenAnswer(tried), judgeDue(tried, T)], [null, false]);
  eq('no answer over an hour ago: again', judgeDue({ ...t, right_then: judgmentStamp(t, null, '', iso(T - 61 * MIN)) }, T), true);
  eq('the print is of its words only', wordingPrint(t) === wordingPrint({ ...t, urgency: 'high' }), true);
  eq('why is kept short', judgmentStamp(t, true, 'x'.repeat(500), iso(T)).why.length, 200);
}

// The numbers, and what the model is shown.
{
  eq('5 minutes, then 10', RIGHT_THEN_STEPS_MIN, [5, 10]);
  eq('15 minutes to count as on that reminder', RIGHT_THEN_WINDOW_MS, 15 * MIN);
  const facts = rightThenFacts(task({ recurrence_pattern: 'daily', notes: 'blue bin too' }), { about_me: 'Works nights.' }, T, TZ, T - 60 * MIN);
  eq('shown: the task', facts.includes('Task: "Take the bins out"'), true);
  eq('shown: their own words', facts.includes('take the bins out tomorrow at 8:40 am'), true);
  eq('shown: the time they set, in their own time', facts.includes('The time they set: Monday, Nov 30') && facts.includes('8:40 AM'), true);
  eq('shown: that it repeats, their notes, their life', [facts.includes('It repeats: daily'), facts.includes('blue bin too'), facts.includes('Works nights.')], [true, true, true]);
  eq('the instructions ask for JSON with the answer', rightThenPrompt().includes('"right_then": true or false'), true);
  eq('the instructions say how to read a phone call', [rightThenPrompt().includes('A call to a person, set for an exact time, is right then'), rightThenPrompt().includes('A call to a business, an office or a service that stays open is any time around then')], [true, true]);
}

// The alarm nobody answered (rang out, or closed with Home or Back).
{
  const at = (list: number[], now: number) => chainAt(withRings(list), T, now);
  const back = (ms: number, from: number) => (Number.isFinite(ms) ? Math.round((ms - from) / 1000) / 60 : null);
  eq('rang out a minute after its time: again 5 minutes after it stopped', back(afterMissed(T, T + 1 * MIN, at([], T + 1 * MIN)), T + 1 * MIN), 5);
  eq('closed with Home 5 seconds in: again in 5 minutes', back(afterMissed(T, T + 5000, at([], T + 5000)), T + 5000), 5);
  eq('the one that came back rang out too: 10 minutes', back(afterMissed(T, T + 7 * MIN, at([6], T + 7 * MIN)), T + 7 * MIN), 10);
  eq('both came back and went unanswered: nothing more from this rule', back(afterMissed(T, T + 18 * MIN, at([6, 17], T + 18 * MIN)), T + 18 * MIN), null);
  eq('one is already on its way (Later pressed on the copy in the tray): it stands', back(afterMissed(T, T + 1 * MIN, at([5], T + 1 * MIN)), T + 1 * MIN), null);
  eq('an alarm that rang out half an hour before its time: not this rule', back(afterMissed(T, T - 30 * MIN, at([], T - 30 * MIN)), T - 30 * MIN), null);
  eq('an alarm that rang out 20 minutes after its time: something else', back(afterMissed(T, T + 20 * MIN, at([], T + 20 * MIN)), T + 20 * MIN), null);
  eq('no time they set: not this rule', back(afterMissed(NaN, T, chainAt(task(), NaN, T)), T), null);
  eq('lands on a whole second', afterMissed(T, T + 60123, at([], T + 60123)) % 1000, 0);
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
if (fails) throw new Error(`${fails} case(s) failed`);
