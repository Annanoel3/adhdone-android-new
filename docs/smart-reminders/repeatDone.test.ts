// Free check of REPEAT DONE (no model call, no network): the next copy of a
// repeating task made on the server for one task, in the same instant as the
// Done (src/lib/repeatDone.js, base44/shared/nextCopy.ts `only`). Run:
// It imports base44/shared/nextCopy.ts, so run it from a copy that has no
// package.json (base44/, this file and src/lib/repeatDone.js at the same paths):
// NO_COLOR=1 deno run --allow-env docs/smart-reminders/repeatDone.test.ts
import { repairMissingRepeatsAs } from '../../base44/shared/nextCopy.ts';
import { serverMakesCopy, serverMadeCopy, repeatDoneBody, askOnce, withinMs, REPEAT_DONE_ANSWER_MS } from '../../src/lib/repeatDone.js';

let fails = 0;
let passes = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) passes++; else { fails++; console.log(`FAIL ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`); }
};

// A stand-in for the person's own sign-in: their tasks, in memory.
function person(rows: any[]) {
  const table = rows.map((r) => ({ ...r }));
  const calls: string[] = [];
  let n = 0;
  const match = (t: any, q: any) => Object.entries(q || {}).every(([k, v]: [string, any]) => {
    if (v && typeof v === 'object' && '$gte' in v) return String(t[k] || '') >= String(v.$gte);
    if (v && typeof v === 'object' && '$ne' in v) return (t[k] ?? 'none') !== v.$ne;
    return t[k] === v;
  });
  const base44 = {
    entities: { Task: {
      filter: async (q: any, _sort?: string, limit = 50) => { calls.push('filter ' + JSON.stringify(q)); return table.filter((t) => match(t, q)).slice(0, limit).map((t) => ({ ...t })); },
      create: async (f: any) => { const t = { ...f, id: `new${++n}`, created_by: 'someone@example.com', created_date: '2026-12-10T21:40:06.000Z', status: f.status || 'active' }; table.push(t); calls.push('create'); return { ...t }; },
      update: async (id: string, patch: any) => { const t = table.find((x) => x.id === id); if (!t) throw new Error('gone'); Object.assign(t, patch); calls.push('update ' + id); return { ...t }; },
    } },
    functions: { invoke: async (name: string, body: any) => { calls.push(`invoke ${name} ${body?.sendAtISO || ''}`); return { data: { success: true, notificationId: 'push1' } }; } },
  };
  return { base44, table, calls };
}

const owner = { id: 'u1', email: 'someone@example.com', timezone: 'America/Chicago', app_platform: 'android', app_build: '51', alarm_mode: 'notification' };
// Thursday Dec 10 2026, 3:40:06 PM in Chicago.
const NOW = Date.parse('2026-12-10T21:40:06.000Z');
const daily = (over: any = {}) => ({
  id: 'water', title: 'Sample daily task', status: 'completed', completed_at: '2026-12-10T21:40:05.365Z', created_date: '2026-12-09T22:09:40.000Z',
  recurrence_pattern: 'daily', reminder_interval: 'once', next_reminder: '2026-12-10T21:40:00.000Z', time_stated: true,
  classification: 'task', urgency: 'medium', created_by: 'someone@example.com', next_occurrence_id: null, ...over,
});
const opts = (only?: any) => ({ email: 'someone@example.com', owner, nowMs: NOW, ...(only ? { only } : {}) });

// 1. The Dec 10 case: a daily 3:40 PM task finished at 3:40:05, no copy yet.
{
  const p = person([daily()]);
  const out = await repairMissingRepeatsAs(p.base44, opts(p.table[0]));
  eq('one copy is made', out.made.length, 1);
  const copy = p.table.find((t) => t.id === out.made[0]);
  eq('the copy is for tomorrow at the same clock time', copy?.next_reminder, '2026-12-11T21:40:00.000Z');
  eq('the copy is open and repeats the same way', [copy?.status, copy?.recurrence_pattern, copy?.title], ['active', 'daily', 'Sample daily task']);
  eq('the finished task names its copy', p.table[0].next_occurrence_id, out.made[0]);
  eq('its reminder is booked once, at its time', p.calls.filter((c) => c.startsWith('invoke schedulePush')), ['invoke schedulePush 2026-12-11T21:40:00.000Z']);
  eq('booked count', out.booked, 1);
  eq('the 30-day list of everything finished is not read for one task', p.calls.some((c) => c.includes('"status":"completed"')), false);
}
// 2. Another repeat of theirs that also has no copy is left for its own request.
{
  const p = person([daily(), daily({ id: 'meds', title: 'Other sample task', next_reminder: '2026-12-10T15:00:00.000Z', completed_at: '2026-12-10T21:40:04.000Z' })]);
  const out = await repairMissingRepeatsAs(p.base44, opts(p.table[0]));
  eq('only the asked task gets a copy', [out.made.length, p.table.filter((t) => t.status === 'active').map((t) => t.title)], [1, ['Sample daily task']]);
  eq('the other task is untouched', p.table[1].next_occurrence_id, null);
}
// 3. An older copy of the same name still open: a Done that just happened
//    still makes tomorrow's (the app's own Done does; "carries on" is not asked).
{
  const p = person([daily(), daily({ id: 'old', status: 'active', completed_at: null, next_reminder: '2026-12-08T21:40:00.000Z', created_date: '2026-12-07T22:00:00.000Z' })]);
  const out = await repairMissingRepeatsAs(p.base44, opts(p.table[0]));
  eq('an older open copy does not stop tomorrow\'s', out.made.length, 1);
}
// 4. A copy for that day is already there: linked, not made again.
{
  const p = person([daily(), daily({ id: 'tomorrow', status: 'active', completed_at: null, next_reminder: '2026-12-11T21:40:00.000Z', created_date: '2026-12-10T21:40:05.900Z' })]);
  const out = await repairMissingRepeatsAs(p.base44, opts(p.table[0]));
  eq('a copy already there for that day is not doubled', [out.made.length, out.linked, p.table.length], [0, ['water'], 2]);
  eq('and the finished task is pointed at it', p.table[0].next_occurrence_id, 'tomorrow');
}
// 5. The finished task already names its copy: nothing to do.
{
  const p = person([daily({ next_occurrence_id: 'x1' })]);
  const out = await repairMissingRepeatsAs(p.base44, opts(p.table[0]));
  eq('a task that names its copy gets no second one', [out.made.length, out.linked.length, p.calls.includes('create')], [0, 0, false]);
}
// 6. Not finished (the Done did not land): nothing is made.
{
  const p = person([daily({ status: 'active', completed_at: null })]);
  const out = await repairMissingRepeatsAs(p.base44, opts(p.table[0]));
  eq('an open task gets no copy', [out.made.length, p.calls.length], [0, 0]);
}
// 7. A step, a birthday and a one-time task: nothing.
for (const [name, over] of [['a step', { parent_task_id: 'p1' }], ['a birthday', { birthday_person: 'Someone', classification: 'birthday' }], ['a one-time task', { recurrence_pattern: 'none' }]] as [string, any][]) {
  const p = person([daily(over)]);
  const out = await repairMissingRepeatsAs(p.base44, opts(p.table[0]));
  eq(`${name} gets no copy here`, [out.made.length, p.calls.includes('create')], [0, false]);
}
// 8. Finished late in the evening, asked a moment later: still the next day.
{
  const p = person([daily({ completed_at: '2026-12-11T03:10:00.000Z' })]);
  const out = await repairMissingRepeatsAs(p.base44, { ...opts(p.table[0]), nowMs: Date.parse('2026-12-11T03:10:02.000Z') });
  eq('finished at 9:10 PM: tomorrow 3:40 PM', p.table.find((t) => t.id === out.made[0])?.next_reminder, '2026-12-11T21:40:00.000Z');
}
// 9. A weekly task keeps its weekday.
{
  const p = person([daily({ recurrence_pattern: 'weekly' })]);
  const out = await repairMissingRepeatsAs(p.base44, opts(p.table[0]));
  eq('weekly: a week on', p.table.find((t) => t.id === out.made[0])?.next_reminder, '2026-12-17T21:40:00.000Z');
}
// 10. Without `only` nothing changed: the 12-hour check-in still reads the
//     list, and a repeat that carries on is linked, not copied.
{
  const p = person([daily(), daily({ id: 'old', status: 'active', completed_at: null, next_reminder: '2026-12-08T21:40:00.000Z', created_date: '2026-12-07T22:00:00.000Z' })]);
  const out = await repairMissingRepeatsAs(p.base44, opts());
  eq('check-in: reads the list', p.calls.some((c) => c.includes('"status":"completed"')), true);
  eq('check-in: a repeat that carries on is linked, not copied', [out.made.length, out.linked], [0, ['water']]);
}
{
  const p = person([daily()]);
  const out = await repairMissingRepeatsAs(p.base44, opts());
  eq('check-in: a stopped repeat still gets its copy', out.made.length, 1);
}

// The app's side.
eq('asks the server for a repeating task', serverMakesCopy({ id: 't', recurrence_pattern: 'daily' }), true);
eq('not for a one-time task', serverMakesCopy({ id: 't', recurrence_pattern: 'none' }), false);
eq('not for a task with no repeat at all', serverMakesCopy({ id: 't' }), false);
eq('not for a step', serverMakesCopy({ id: 't', recurrence_pattern: 'daily', parent_task_id: 'p' }), false);
eq('not for a birthday', [serverMakesCopy({ id: 't', recurrence_pattern: 'yearly', birthday_person: 'Someone' }), serverMakesCopy({ id: 't', recurrence_pattern: 'yearly', classification: 'birthday' }), serverMakesCopy({ id: 't', recurrence_pattern: 'yearly', is_own_birthday: true })], [false, false, false]);
eq('not without a task', [serverMakesCopy(null), serverMakesCopy({ recurrence_pattern: 'daily' })], [false, false]);
eq('what is sent: the id and nothing typed', repeatDoneBody({ id: 'abc', title: 'Sample daily task', notes: 'private' }), { mode: 'repeat_done', taskId: 'abc' });
eq('a plain yes counts', serverMadeCopy({ success: true, finished: true, next_id: 'n1', made: 1 }), true);
eq('found already there counts', serverMadeCopy({ success: true, finished: true, next_id: 'n1', made: 0 }), true);
eq('the Done never landed: the app makes it', serverMadeCopy({ success: true, finished: false, next_id: null }), false);
eq('finished but no copy named: the app makes it', serverMadeCopy({ success: true, finished: true, next_id: null, failed: true }), false);
eq('no answer, an error, an older server: the app makes it', [serverMadeCopy(null), serverMadeCopy(undefined), serverMadeCopy({ success: false, error: 'x' }), serverMadeCopy({ success: true, cancelled: 3 }), serverMadeCopy('ok')], [false, false, false, false, false]);
eq('the wait for an answer outlasts the server\'s own wait', REPEAT_DONE_ANSWER_MS > 8000 + 10000, true);
{
  // The ask leaves in the same instant: `send` has run before askOnce returns.
  const holder: any = { current: null };
  let sent = 0;
  let answer: (a: any) => void = () => {};
  const job = askOnce(holder, 't1', () => { sent++; return new Promise((r) => { answer = r; }); });
  eq('sent before anything else happens', sent, 1);
  const again = askOnce(holder, 't1', () => { sent++; return Promise.resolve({}); });
  eq('a second tap while it waits sends nothing more', [sent, again === job], [1, true]);
  answer({ success: true, finished: false, next_id: null });
  eq('the answer comes back', await job, { success: true, finished: false, next_id: null });
  askOnce(holder, 't1', () => { sent++; return Promise.resolve({}); });
  eq('after an answer, a new tap asks again', sent, 2);
  askOnce(holder, 't2', () => { sent++; return Promise.resolve({}); });
  eq('another task is its own ask', sent, 3);
  eq('a send that fails is "no answer"', await askOnce({ current: null }, 't3', () => Promise.reject(new Error('offline'))), null);
  eq('a send that throws is "no answer"', await askOnce({ current: null }, 't4', () => { throw new Error('x'); }), null);
}
eq('an answer in time is passed on', await withinMs(Promise.resolve({ a: 1 }), 50), { a: 1 });
eq('no answer in time is null', await withinMs(new Promise(() => {}), 20), null);
eq('a failed answer is null', await withinMs(Promise.reject(new Error('x')), 50), null);

if (fails) { console.log(`\n${fails} FAILED, ${passes} passed`); throw new Error('repeatDone checks failed'); }
console.log(`all ${passes} passed`);
