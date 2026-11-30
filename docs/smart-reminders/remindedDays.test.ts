// The cases for DAYS OF REMINDERS, STILL NOT DONE (base44/shared/remindedDays.ts;
// Anna, Nov 29 2026): day by day, that nothing pressed on a reminder changes
// anything, what does start it over, each task the rule leaves alone, dates,
// the high-priority path, and how the day-7 question reaches them. Nothing
// here touches the app or anyone's data.
// Run from the app's root:
//   deno run docs/smart-reminders/remindedDays.test.ts
// Every line must print "ok"; a FAIL means the rule no longer does what
// RULES.md says it does.
import { firstRun, judgeRun, remindedState, remindedDays, leftAlone, editPrint, dayBefore, runAfterPriority, dailyCap, questionFor, questionRings } from '../../base44/shared/remindedDays.ts';

let fails = 0;
const eq = (name: string, got: any, want: any) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) { fails++; console.log(`FAIL ${name}\n   got  ${JSON.stringify(got)}\n   want ${JSON.stringify(want)}`); } else console.log(`ok   ${name}`);
};
const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const at = (day: string, h = 15) => Date.parse(`${day}T${String(h).padStart(2, '0')}:00:00Z`);
const iso = (day: string, h = 8) => new Date(at(day, h)).toISOString();
const full = (t: any, today: string, dateMs = NaN, steps: any[] = []) => remindedState(t, steps, { todayStr: today, dayOf, dateMs });
const held = (days: number, cap: number, extra: any = {}) => ({ days, capped: cap > 0, cap, askDue: false, ask: '', askedToday: false, why: '', ...extra });
const withDays = (t: any, days: string[], steps: any[] = []) => ({ ...t, reminded_run: { days, print: editPrint(t, steps), through: days[days.length - 1], at: iso(dayBefore(days[days.length - 1]) > '' ? days[days.length - 1] : '2026-12-01', 23) } });
const SIX = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'];

// A plain undated task that never gets done: day by day.
{
  const t: any = { id: 't1', title: 'Call the dentist', urgency: 'medium', status: 'active' };
  eq('no snapshot: nothing', full(t, '2026-12-01'), held(0, 0));
  eq('no snapshot: judge returns null', judgeRun(t, [], ['2026-11-30'], '2026-12-01', '', iso('2026-12-01')), null);
  // Day 1 (Dec 1): first reminder goes out, snapshot taken.
  t.reminded_run = firstRun(t, [], '2026-12-01', false, iso('2026-12-01', 10));
  eq('first snapshot through = day before', t.reminded_run.through, '2026-11-30');
  eq('day 1: not held', full(t, '2026-12-01').capped, false);
  // Day 2 morning: day 1 judged.
  let r = judgeRun(t, [], ['2026-12-01'], '2026-12-02', '', iso('2026-12-02'));
  eq('day 1 counted', r?.days, ['2026-12-01']);
  t.reminded_run = r;
  eq('same morning, judged again: nothing new', judgeRun(t, [], ['2026-12-01'], '2026-12-02', '', iso('2026-12-02')), null);
  eq('today never judged early', judgeRun(t, [], ['2026-12-01', '2026-12-02'], '2026-12-02', '', iso('2026-12-02')), null);
  eq('day 2: not held yet', full(t, '2026-12-02').capped, false);
  // Day 3 morning.
  r = judgeRun(t, [], ['2026-12-01', '2026-12-02'], '2026-12-03', '', iso('2026-12-03'));
  eq('day 2 counted', r?.days, ['2026-12-01', '2026-12-02']);
  t.reminded_run = r;
  eq('day 3: one a day', full(t, '2026-12-03'), held(2, 1));
  for (const [d, next] of [['2026-12-03', '2026-12-04'], ['2026-12-04', '2026-12-05'], ['2026-12-05', '2026-12-06']]) {
    t.reminded_run = judgeRun(t, [], [d], next, '', iso(next));
  }
  eq('day 6: 5 behind, no question yet', full(t, '2026-12-06'), held(5, 1));
  t.reminded_run = judgeRun(t, [], ['2026-12-06'], '2026-12-07', '', iso('2026-12-07'));
  eq('day 7: the question is due', full(t, '2026-12-07'), held(6, 1, { askDue: true, ask: 'still_want' }));
  // Asked.
  t.still_want = { asked_at: iso('2026-12-07', 14), kind: 'still_want' };
  eq('asked today: it was one of today\'s, not due again', full(t, '2026-12-07'), held(6, 1, { askedToday: true }));
  // No answer: next day still one a day, never asked again.
  t.reminded_run = judgeRun(t, [], ['2026-12-07'], '2026-12-08', '', iso('2026-12-08'));
  eq('day 8, no answer: one a day, no second question', full(t, '2026-12-08'), held(7, 1));
  // Keep reminding me: it stays, on one a day; never asked again.
  const kept = { ...t, still_want: { ...t.still_want, answer: 'keep', answered_at: iso('2026-12-08', 12) } };
  eq('Keep: stays on one a day', full(kept, '2026-12-08'), held(7, 1));
  eq('Keep: the count goes on', judgeRun(kept, [], ['2026-12-08'], '2026-12-09', '', iso('2026-12-09'))?.days.length, 8);
}

// Nothing they press on a reminder changes it. An edit or a finished step does.
{
  const t: any = { id: 't2', title: 'Laundry', urgency: 'medium', later_count: 3 };
  const run = withDays(t, ['2026-12-01', '2026-12-02', '2026-12-03']);
  eq('held before any press', full(run, '2026-12-04'), held(3, 1));
  eq('Later pressed: still one a day', full({ ...run, later_count: 4 }, '2026-12-04'), held(3, 1));
  eq('snoozed: still one a day', full({ ...run, snooze_count: 2, snoozed_until: iso('2026-12-04', 16) }, '2026-12-04'), held(3, 1));
  eq('Home/Back: still one a day', full({ ...run, closed_count: 1 }, '2026-12-04'), held(3, 1));
  eq('Stop: still one a day', full({ ...run, dismissed_count: 1 }, '2026-12-04'), held(3, 1));
  eq('rang out: still one a day', full({ ...run, ignored_count: 9 }, '2026-12-04'), held(3, 1));
  eq('a day with Later on it counts like any other', judgeRun({ ...run, later_count: 4, last_alarm_choice: { choice: 'later' } }, [], ['2026-12-04'], '2026-12-05', '', iso('2026-12-05'))?.days.length, 4);
  eq('bookkeeping (put-off days, eased plan, a Later break) changes nothing', full({ ...run, put_off_days: ['2026-12-01'], ease_plan: { plan: 'daily_alarm' }, later_until: iso('2026-12-04', 18), not_now_count: 2 }, '2026-12-04'), held(3, 1));
  eq('an edit starts it over', full({ ...run, title: 'Laundry (whites)' }, '2026-12-04'), held(0, 0));
  eq('a date change starts it over', full({ ...run, due_date: '2026-12-20T18:00:00Z' }, '2026-12-04').capped, false);
  eq('a priority change they make starts it over', full({ ...run, urgency: 'low' }, '2026-12-04').capped, false);
  eq('a step checked off starts it over', full(run, '2026-12-04', NaN, [{ id: 's1', status: 'completed', title: 'wash' }]).capped, false);
  const edited = judgeRun({ ...run, title: 'Laundry (whites)' }, [], ['2026-12-04'], '2026-12-05', '', iso('2026-12-05'));
  eq('after an edit the count is empty, that day not counted', edited?.days, []);
  const again = judgeRun({ ...run, title: 'Laundry (whites)', reminded_run: edited }, [], ['2026-12-05'], '2026-12-06', '', iso('2026-12-06'));
  eq('and the next day counts as day 1', again?.days, ['2026-12-05']);
}

// Left alone.
{
  const base: any = { id: 't3', title: 'x', urgency: 'medium' };
  eq('plain task: held and due', full(withDays(base, SIX), '2026-12-07').askDue, true);
  eq('urgent: left alone', full(withDays({ ...base, urgency: 'urgent' }, SIX), '2026-12-07'), held(0, 0, { why: 'urgent' }));
  eq('high is not urgent', full(withDays({ ...base, urgency: 'high' }, SIX), '2026-12-07').capped, true);
  eq('repeating: left alone', full(withDays({ ...base, recurrence_pattern: 'daily' }, SIX), '2026-12-07').why, 'repeats');
  eq('recurrence none is not repeating', full(withDays({ ...base, recurrence_pattern: 'none' }, SIX), '2026-12-07').capped, true);
  eq('goal step: left alone', full(withDays({ ...base, goal_id: 'g1' }, SIX), '2026-12-07').why, 'goal');
  eq('their own reminder wish: left alone', full(withDays({ ...base, reminder_wish: 'keep reminding me until I do it' }, SIX), '2026-12-07').why, 'asked');
  eq('the stock ASAP phrase is not a wish', leftAlone({ ...base, reminder_wish: 'ASAP, no due date: start now' }), '');
  eq('event: left alone', leftAlone({ ...base, classification: 'event' }), 'event');
  eq('an old leftover interval is not a reason', leftAlone({ ...base, reminder_interval: 'daily' }), '');
  eq('urgent: judging wipes the count', judgeRun(withDays({ ...base, urgency: 'urgent' }, SIX), [], ['2026-12-07'], '2026-12-08', '', iso('2026-12-08'))?.days, []);
}

// Dates.
{
  const t: any = { id: 't4', title: 'Renew tags', urgency: 'high', due_date: '2026-12-05T22:00:00Z' };
  t.reminded_run = firstRun(t, [], '2026-12-01', false, iso('2026-12-01', 9));
  const dd = '2026-12-05';
  for (const [d, next] of [['2026-12-01', '2026-12-02'], ['2026-12-02', '2026-12-03'], ['2026-12-03', '2026-12-04'], ['2026-12-04', '2026-12-05'], ['2026-12-05', '2026-12-06']]) {
    const r = judgeRun(t, [], [d], next, dd, iso(next));
    if (r) t.reminded_run = r;
  }
  eq('days before the date and the date itself never count', t.reminded_run.days, []);
  eq('the snapshot still moves along', t.reminded_run.through, '2026-12-05');
  t.reminded_run = judgeRun(t, [], ['2026-12-06'], '2026-12-07', dd, iso('2026-12-07'));
  t.reminded_run = judgeRun(t, [], ['2026-12-07'], '2026-12-08', dd, iso('2026-12-08'));
  eq('after the date: counted', t.reminded_run.days, ['2026-12-06', '2026-12-07']);
  eq('after the date: held (two a day, it is high)', full(t, '2026-12-08', at(dd, 22)), held(2, 2));
  const ahead = withDays({ id: 't5', title: 'y', urgency: 'medium', due_date: '2026-12-20T22:00:00Z' }, SIX);
  eq('date ahead: not held, not asked', full(ahead, '2026-12-07', at('2026-12-20', 22)), held(6, 0, { why: 'date' }));
  eq('the due day itself: not held', full(ahead, '2026-12-20', at('2026-12-20', 22)).capped, false);
  eq('the day after: held, asked', full(ahead, '2026-12-21', at('2026-12-20', 22)), held(6, 1, { askDue: true, ask: 'still_want' }));
}

// The day it went live, and gaps.
{
  const t: any = { id: 't6', title: 'z' };
  const r = firstRun(t, [], '2026-11-29', true, iso('2026-11-29', 20));
  eq('an earlier one today before the snapshot: today does not count', r.through, '2026-11-29');
  t.reminded_run = r;
  eq('…so it is not judged', judgeRun(t, [], ['2026-11-29'], '2026-11-30', '', iso('2026-11-30')), null);
  eq('dayBefore over a month end', dayBefore('2026-12-01'), '2026-11-30');
  const u: any = { id: 't7', title: 'w' };
  u.reminded_run = firstRun(u, [], '2026-12-01', false, iso('2026-12-01'));
  eq('two days judged at once', judgeRun(u, [], ['2026-12-01', '2026-12-02'], '2026-12-03', '', iso('2026-12-03'))?.days, ['2026-12-01', '2026-12-02']);
  u.reminded_run = { ...u.reminded_run, days: ['2026-12-01'], through: '2026-12-01' };
  eq('a day with no reminder neither counts nor breaks it', judgeRun(u, [], ['2026-12-03'], '2026-12-04', '', iso('2026-12-04'))?.days, ['2026-12-01', '2026-12-03']);
  eq('bad stored value: ignored', remindedDays({ reminded_run: { days: 'x' } }, []), []);
  eq('empty object: ignored', remindedDays({ reminded_run: {} }, []), []);
}

// High priority: two a day, its own question.
{
  const t: any = { id: 'h1', title: 'File the claim', urgency: 'high' };
  eq('cap for high is 2', dailyCap(t), 2);
  eq('cap for medium, low and none is 1', [dailyCap({ urgency: 'medium' }), dailyCap({ urgency: 'low' }), dailyCap({})], [1, 1, 1]);
  eq('high, day 3: held to two', full(withDays(t, ['2026-12-01', '2026-12-02']), '2026-12-03'), held(2, 2));
  const six = withDays(t, SIX);
  eq('high, day 7: asked whether it is still high', full(six, '2026-12-07'), held(6, 2, { askDue: true, ask: 'still_high' }));
  eq('high, Later pressed all week: the same', full({ ...six, later_count: 11 }, '2026-12-07'), held(6, 2, { askDue: true, ask: 'still_high' }));
  eq('question by priority', [questionFor({ urgency: 'high' }), questionFor({ urgency: 'low' }), questionFor({})], ['still_high', 'still_want', 'still_want']);
  // Yes: stays high, stays on two a day.
  const yes = { ...six, still_want: { asked_at: iso('2026-12-07', 14), kind: 'still_high', answer: 'still_high', answered_at: iso('2026-12-07', 15) } };
  eq('Yes: still two a day, not asked again', full(yes, '2026-12-08'), held(6, 2));
  eq('Yes, on the day asked: the question was one of today\'s', full(yes, '2026-12-07').askedToday, true);
  // No: medium priority, one a day, the count kept.
  const no = { ...six, urgency: 'medium', reminded_run: runAfterPriority(six, [], 'medium'), still_want: { asked_at: iso('2026-12-07', 14), kind: 'still_high', answer: 'not_high', answered_at: iso('2026-12-07', 15) } };
  eq('No: one a day, not asked again', full(no, '2026-12-08'), held(6, 1));
  eq('No after an edit: there is no count to keep', runAfterPriority({ ...six, title: 'File the claim today' }, [], 'medium'), null);
  eq('No with no snapshot: nothing to keep', runAfterPriority({ id: 'x', urgency: 'high' }, [], 'medium'), null);
  eq('made urgent: left alone', full({ ...six, urgency: 'urgent' }, '2026-12-08').cap, 0);
}

// How the day-7 question reaches them: the way their reminders do (Anna, Nov
// 29 2026: an alarm for someone on alarms, a notification for someone on
// notifications).
{
  const onAlarms = { alarm_mode: 'alarm', app_platform: 'android', app_build: '49' };
  const onNotices = { alarm_mode: 'notification', app_platform: 'android', app_build: '49' };
  eq('on alarms: the question rings', questionRings({}, onAlarms, 44), true);
  eq('on notifications: a notification', questionRings({}, onNotices, 44), false);
  eq('never chose (the default): a notification', questionRings({}, { app_platform: 'android', app_build: '49' }, 44), false);
  eq('this task switched to alarm: rings', questionRings({ alert_style: 'alarm' }, onNotices, 44), true);
  eq('this task switched to notification: a notification', questionRings({ alert_style: 'notification' }, onAlarms, 44), false);
  eq('iPhone: a notification', questionRings({}, { ...onAlarms, app_platform: 'ios' }, 44), false);
  eq('no phone app: a notification', questionRings({}, { alarm_mode: 'alarm' }, 44), false);
  eq('a build whose alarm screen has no answers: a notification', questionRings({}, { ...onAlarms, app_build: '43' }, 44), false);
  eq('the first build that has them: rings', questionRings({}, { ...onAlarms, app_build: '44' }, 44), true);
  eq('priority changes nothing', [questionRings({ urgency: 'high' }, onAlarms, 44), questionRings({ urgency: 'low' }, onNotices, 44)], [true, false]);
  eq('an eased task still follows their setting', questionRings({ ease_plan: { plan: 'alarm_then_notice', level: 2 } }, onAlarms, 44), true);
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
if (fails) throw new Error(`${fails} case(s) failed`);
