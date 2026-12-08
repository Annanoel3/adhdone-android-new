// Free check of "a repeating task's next round is not a first-day task"
// (no model call, no network). Run:
// NO_COLOR=1 deno run docs/smart-reminders/nextRound.test.ts
// or: node --experimental-strip-types docs/smart-reminders/nextRound.test.ts
import { nextRoundIds, countsOnDayOne, nextRoundNote } from '../../base44/shared/nextRound.ts';

let fails = 0;
let passes = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) passes++; else { fails++; console.log(`FAIL ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`); }
};
const ids = (s: Set<string>) => [...s].sort();

// ── which tasks are a next round ──
const all = [
  { id: 'a1', status: 'completed', next_occurrence_id: 'a2' },   // a round checked off; a2 is its next
  { id: 'a2', status: 'active' },
  { id: 'b1', status: 'completed' },                             // one-time, nothing after it
  { id: 'c1', status: 'active', next_occurrence_id: 'c9' },      // still open: points at nothing that counts
  { id: 'd1', status: 'completed', next_occurrence_id: '' },
  null,
];
const rounds = nextRoundIds(all as any[]);
eq('finished rounds point at their next round', ids(rounds), ['a2']);
eq('no tasks', ids(nextRoundIds([])), []);
eq('not a list', ids(nextRoundIds(null as any)), []);

// ── does it count on day one ──
const today = '2026-03-10';
eq('a task that is not a next round counts', countsOnDayOne({ id: 'x' }, rounds, '', today), true);
eq('one with a day ahead that is not a round counts too', countsOnDayOne({ id: 'x' }, rounds, '2026-03-12', today), true);
eq('a next round for tomorrow does not count', countsOnDayOne({ id: 'a2' }, rounds, '2026-03-11', today), false);
eq('a next round for next week does not count', countsOnDayOne({ id: 'a2' }, rounds, '2026-03-17', today), false);
eq('a next round with no day does not count', countsOnDayOne({ id: 'a2' }, rounds, '', today), false);
eq('a next round whose day is today counts', countsOnDayOne({ id: 'a2' }, rounds, today, today), true);
eq('a next round whose day has passed counts', countsOnDayOne({ id: 'a2' }, rounds, '2026-03-09', today), true);
eq('no rounds known: everything counts', countsOnDayOne({ id: 'a2' }, new Set<string>(), '2026-03-11', today), true);
eq('rounds missing: everything counts', countsOnDayOne({ id: 'a2' }, null as any, '2026-03-11', today), true);
eq('no task', countsOnDayOne(null, rounds, '', today), false);
eq('a number id is matched as text', countsOnDayOne({ id: 7 }, new Set(['7']), '2026-03-11', today), false);

// ── the day it happened: one open task, the next round of the one she finished ──
{
  const tasks = [{ id: 't1', status: 'completed', next_occurrence_id: 't2' }, { id: 't2', status: 'active' }];
  const r = nextRoundIds(tasks);
  const open = tasks.filter((t) => t.status === 'active');
  const counting = open.filter((t) => countsOnDayOne(t, r, '2026-03-11', today));
  eq('that evening: nothing open counts, so NEW HERE is not said', counting.length, 0);
}
// Two open: the next round and something they typed and have not done.
{
  const tasks = [{ id: 't1', status: 'completed', next_occurrence_id: 't2' }, { id: 't2', status: 'active' }, { id: 't3', status: 'active' }];
  const r = nextRoundIds(tasks);
  const open = tasks.filter((t) => t.status === 'active');
  const counting = open.filter((t) => countsOnDayOne(t, r, t.id === 't2' ? '2026-03-11' : '', today)).map((t) => t.id);
  eq('with something else open: that one counts, the round does not', counting, ['t3']);
}

// ── the words ──
eq('no numbers, no words', nextRoundNote([]), '');
eq('junk, no words', nextRoundNote([0, -1, NaN] as any), '');
eq('not a list', nextRoundNote(null as any), '');
eq('one', nextRoundNote([2]), 'Number 2 on the list is the next round of a repeating task they already checked off: its day is still ahead, so it does not count toward this.');
eq('two', nextRoundNote([1, 3]), 'Numbers 1 and 3 on the list are the next rounds of repeating tasks they already checked off: their days are still ahead, so they do not count toward this.');
eq('three', nextRoundNote([1, 2, 4]).startsWith('Numbers 1, 2 and 4 on the list are'), true);

console.log(fails ? `${fails} FAILED, ${passes} passed` : `all ${passes} passed`);
if (fails) { try { (globalThis as any).Deno?.exit(1); } catch (_) {} try { (globalThis as any).process?.exit(1); } catch (_) {} }
