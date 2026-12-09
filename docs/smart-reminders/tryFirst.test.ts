// Free check of what a new phone holds before it has an account (TRY FIRST;
// no model call, no network). Run:
// NO_COLOR=1 deno run docs/smart-reminders/tryFirst.test.ts
// or: node --experimental-strip-types docs/smart-reminders/tryFirst.test.ts
import {
  readTryFirst, saveTryFirst, clearTryFirst, tryFirstStage, tryFirstCard, tryFirstList, tryFirstCaptures,
  TRY_FIRST_KEY, TRY_FIRST_MAX_AGE_MS, TRY_FIRST_MAX_MORE,
} from '../../src/lib/tryFirst.js';

let fails = 0;
let passes = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) passes++; else { fails++; console.log(`FAIL ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`); }
};
const DAY = 24 * 60 * 60 * 1000;
const T = Date.UTC(2026, 11, 9, 18, 0, 0);
// A phone's storage, in memory.
const phone = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => (m.has(k) ? m.get(k)! : null), setItem: (k: string, v: string) => { m.set(k, String(v)); }, removeItem: (k: string) => { m.delete(k); }, size: () => m.size };
};
// welcomeScript.saysWhen, cut down to what these checks need.
const saysWhen = (t: string) => /\bat \d|tomorrow|today/.test(t);

eq('kept two weeks, like an unfinished capture', TRY_FIRST_MAX_AGE_MS, 14 * DAY);
eq('at most 20 more', TRY_FIRST_MAX_MORE, 20);

// A new phone: nothing held.
let s = phone();
eq('nothing held', readTryFirst(T, s), null);
eq('a new phone gets the cards', tryFirstStage(readTryFirst(T, s)), 'start');
eq('first card: the task', tryFirstCard(readTryFirst(T, s), saysWhen), 'task');
eq('nothing typed, nothing to save', tryFirstCaptures(readTryFirst(T, s)), null);
eq('no list to show', tryFirstList(readTryFirst(T, s)), []);

// They type the first task.
let held = saveTryFirst({ task: '  call   the pharmacy ' }, T, s);
eq('the task, tidied', held.task, 'call the pharmacy');
eq('next card: when', tryFirstCard(readTryFirst(T, s), saysWhen), 'when');
eq('still on the cards if they close the app now', tryFirstStage(readTryFirst(T + 60000, s)), 'start');
// They pick "Later today".
held = saveTryFirst({ phrase: 'later today', said: 'later today', firstWin: 'later_today', whenAnswered: true }, T + 5000, s);
eq('the pick is kept with the task', [held.task, held.phrase, held.firstWin], ['call the pharmacy', 'later today', 'later_today']);
eq('next card: anything else', tryFirstCard(held, saysWhen), 'more');
// Two more, then Done.
held = saveTryFirst({ more: [...held.more, 'pay the water bill'] }, T + 9000, s);
held = saveTryFirst({ more: [...held.more, ' renew the car registration '] }, T + 15000, s);
held = saveTryFirst({ done: true }, T + 20000, s);
eq('Done: on to the sign-up screen', tryFirstStage(readTryFirst(T + 30000, s)), 'signup');
eq('the list for "Save your list"', tryFirstList(held), ['call the pharmacy', 'pay the water bill', 'renew the car registration']);
eq('what goes on the list after sign-in', tryFirstCaptures(held), { first: 'call the pharmacy. Remind me later today.', more: ['pay the water bill', 'renew the car registration'] });
eq('held through a sign-in two days later', readTryFirst(T + 2 * DAY, s)?.task, 'call the pharmacy');
eq('gone after two weeks', readTryFirst(T + 15 * DAY, s), null);
eq('and taken off the phone', s.size(), 0);

// A task that names its own time is not asked "when?".
s = phone();
held = saveTryFirst({ task: 'dentist at 3' }, T, s);
eq('says when itself: straight to anything else', tryFirstCard(held, saysWhen), 'more');
eq('goes in as typed', tryFirstCaptures(held), { first: 'dentist at 3', more: [] });

// Skip on the first card.
s = phone();
held = saveTryFirst({ skipped: true }, T, s);
eq('skipped: the sign-up screen from now on', tryFirstStage(readTryFirst(T + DAY, s)), 'signup');
eq('skipped: nothing to save', tryFirstCaptures(held), null);

// Cleared once it is on the list.
s = phone();
saveTryFirst({ task: 'water the plants', done: true }, T, s);
clearTryFirst(s);
eq('cleared', readTryFirst(T, s), null);

// Junk on the phone never breaks sign-up.
s = phone();
s.setItem(TRY_FIRST_KEY, '{not json');
eq('unreadable: treated as nothing', readTryFirst(T, s), null);
s.setItem(TRY_FIRST_KEY, JSON.stringify({ task: 'x' }));
eq('no time on it: treated as nothing', readTryFirst(T, s), null);
s.setItem(TRY_FIRST_KEY, JSON.stringify({ at: T, task: 'x'.repeat(2000), more: Array.from({ length: 50 }, (_, i) => `t${i}`), firstWin: 'whatever', more2: 1 }));
held = readTryFirst(T, s)!;
eq('long text is cut', held.task.length, 500);
eq('no more than 20 extras', held.more.length, 20);
eq('an unknown pick is dropped', held.firstWin, '');
eq('storage that throws: nothing held, no error', readTryFirst(T, { getItem: () => { throw new Error('off'); }, setItem: () => {}, removeItem: () => {} } as any), null);
const off = { getItem: () => null, setItem: () => { throw new Error('full'); }, removeItem: () => {} } as any;
eq('storage that will not save: the answer still comes back for this sitting', saveTryFirst({ task: 'buy stamps' }, T, off).task, 'buy stamps');

console.log(fails ? `${fails} FAILED, ${passes} passed` : `all ${passes} passed`);
if (fails) { try { (globalThis as any).Deno?.exit(1); } catch (_) {} try { (globalThis as any).process?.exit(1); } catch (_) {} }
