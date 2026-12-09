// Free check of FAST OPEN's rules: which saved list may be shown first, what
// an open's timing keeps, and how the record of opens is read (no model call,
// no network). Run:
// NO_COLOR=1 deno run docs/smart-reminders/fastOpen.test.ts
// or: node --experimental-strip-types docs/smart-reminders/fastOpen.test.ts
import { fitToShow, ownerMarkOf, openTimingProps, keepLocalChanges, SAVED_MAX_AGE_MS } from '../../src/lib/fastOpenRules.js';
import { readOpenSpeed, atShare } from '../../base44/shared/openSpeed.ts';

let fails = 0;
let passes = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) passes++; else { fails++; console.log(`FAIL ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`); }
};
const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;
const T = Date.UTC(2026, 11, 9, 18, 0, 0);

// Whose list.
const mine = ownerMarkOf('sign-in-one');
const theirs = ownerMarkOf('sign-in-two');
eq('a fingerprint is 16 letters and digits', /^[0-9a-f]{16}$/.test(mine), true);
eq('the same sign-in gives the same fingerprint', ownerMarkOf('sign-in-one'), mine);
eq('another sign-in gives another', mine === theirs, false);
eq('signed out: no fingerprint', ownerMarkOf(''), '');
eq('signed out: no fingerprint (nothing there)', ownerMarkOf(null), '');
eq('the fingerprint is not the sign-in', mine.includes('sign-in'), false);

// Which saved copy may be shown first.
const rows = [{ id: 'a' }, { id: 'b' }];
eq('a week', SAVED_MAX_AGE_MS, 7 * DAY);
eq('mine, saved a minute ago: shown', fitToShow({ owner: mine, at: T - MIN, rows }, mine, T), rows);
eq('mine, saved six days ago: shown', fitToShow({ owner: mine, at: T - 6 * DAY, rows }, mine, T), rows);
eq('mine, saved eight days ago: waited for instead', fitToShow({ owner: mine, at: T - 8 * DAY, rows }, mine, T), null);
eq("another account's copy on this phone: never shown", fitToShow({ owner: theirs, at: T - MIN, rows }, mine, T), null);
eq('signed out: never shown', fitToShow({ owner: mine, at: T - MIN, rows }, '', T), null);
eq('a copy with no owner: never shown', fitToShow({ owner: '', at: T - MIN, rows }, '', T), null);
eq('nothing saved', fitToShow(undefined, mine, T), null);
eq('not a list', fitToShow({ owner: mine, at: T - MIN, rows: 'x' }, mine, T), null);
eq('no time on it', fitToShow({ owner: mine, rows }, mine, T), null);
eq('stamped an hour ahead of the clock: not trusted', fitToShow({ owner: mine, at: T + 60 * MIN, rows }, mine, T), null);
eq('stamped a minute ahead: fine', fitToShow({ owner: mine, at: T + MIN, rows }, mine, T), rows);
eq('an empty saved list is still a list', fitToShow({ owner: mine, at: T - MIN, rows: [] }, mine, T), []);

// The fresh list lands on a saved copy they have already touched.
const base = [{ id: 'a', title: 'Litter box', status: 'active' }, { id: 'b', title: 'Vitamins', status: 'active' }, { id: 'c', title: 'Call the vet', status: 'active', tags: ['pets'] }];
const freshList = [{ id: 'a', title: 'Litter box', status: 'active', n: 2 }, { id: 'b', title: 'Vitamins', status: 'active', n: 2 }, { id: 'c', title: 'Call the vet', status: 'active', tags: ['pets'], n: 2 }, { id: 'd', title: 'New from the share sheet', status: 'active' }];
eq('untouched: the fresh list as it is', keepLocalChanges(freshList, base, base), freshList);
eq('no saved copy was shown: the fresh list as it is', keepLocalChanges(freshList, [], null), freshList);
const checkedOff = [{ ...base[0], status: 'completed', completed_at: '2026-12-09T18:00:00.000Z' }, base[1], base[2]];
eq('checked off before the fresh list landed: it stays checked off',
  keepLocalChanges(freshList, checkedOff, base).find((t: any) => t.id === 'a'),
  { id: 'a', title: 'Litter box', status: 'completed', n: 2, completed_at: '2026-12-09T18:00:00.000Z' });
eq('the ones they did not touch are the fresh ones', keepLocalChanges(freshList, checkedOff, base).filter((t: any) => t.id !== 'a'), freshList.slice(1));
const removed = [base[0], base[2]];
eq('deleted before the fresh list landed: it stays gone', keepLocalChanges(freshList, removed, base).map((t: any) => t.id), ['a', 'c', 'd']);
const renamed = [base[0], { ...base[1], title: 'Vitamins and heart pill' }, base[2]];
eq('renamed: the new name on its fresh self', keepLocalChanges(freshList, renamed, base)[1], { id: 'b', title: 'Vitamins and heart pill', status: 'active', n: 2 });
const justAdded = [{ id: 'z', title: 'Typed a second ago', status: 'active' }, ...base];
eq('a task that appeared meanwhile and is not in the fresh list yet stays on top', keepLocalChanges(freshList, justAdded, base).map((t: any) => t.id), ['z', 'a', 'b', 'c', 'd']);
const addedAndArrived = [{ id: 'd', title: 'New from the share sheet', status: 'active' }, ...base];
eq('one that appeared and IS in the fresh list is there once', keepLocalChanges(freshList, addedAndArrived, base).map((t: any) => t.id), ['a', 'b', 'c', 'd']);
eq('a copy made without a change (same values) changes nothing', keepLocalChanges(freshList, base.map((t) => ({ ...t, tags: t.tags ? [...t.tags] : undefined })), base), freshList);
eq('gone on the server and untouched here: gone', keepLocalChanges(freshList.slice(1), checkedOff, base).map((t: any) => t.id), ['b', 'c', 'd']);
eq('not a list: handed back', keepLocalChanges(null as any, checkedOff, base), null);

// What one open keeps.
eq('fresh list after 6.2 seconds, saved copy up after 40 ms',
  openTimingProps({ page: 'tasks', ms: 6204.4, sinceStartMs: 9100.2, saved: { ms: 40.3, rows: 480, ageMs: 95 * MIN }, online: true, rows: 500 }),
  { page: 'tasks', ms: 6204, rows: 500, online: true, since_start_ms: 9100, saved_ms: 40, saved_rows: 480, saved_age_min: 95 });
eq('no saved copy on the phone', openTimingProps({ page: 'home', ms: 812, rows: 42 }), { page: 'home', ms: 812, rows: 42, online: true });
eq('the first try failed', openTimingProps({ page: 'home', ms: 30000, failed: true, online: false }), { page: 'home', ms: 30000, rows: 0, online: false, failed: true });
eq('a time is never longer than 10 minutes on file', openTimingProps({ page: 'tasks', ms: 9e9 }).ms, 600000);
eq('junk in', openTimingProps({ page: null as any, ms: NaN as any, rows: NaN as any }), { page: '', ms: null, rows: 0, online: true });

// Reading the record.
eq('the middle one of five', atShare([5, 1, 3, 2, 4], 0.5), 3);
eq('nine in ten of ten', atShare([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9), 9);
eq('nothing to read', atShare([], 0.5), null);
const ev = (minsAgo: number, page: string, props: any, who = 'a@example.com') =>
  ({ created_date: new Date(T - minsAgo * MIN).toISOString().replace('Z', '000'), user_email: who, props: { page, ...props } });
const read = readOpenSpeed([
  ev(10, 'tasks', { ms: 900, rows: 120 }),
  ev(20, 'tasks', { ms: 7400, rows: 500, saved_ms: 35, saved_rows: 498 }),
  ev(30, 'tasks', { ms: 12100, rows: 500, saved_ms: 55, saved_rows: 500 }, 'b@example.com'),
  ev(40, 'home', { ms: 1500, rows: 60 }),
  ev(50, 'home', { ms: 30000, failed: true }),
  ev(26 * 60, 'home', { ms: 700, rows: 60 }),
  ev(5 * 24 * 60, 'tasks', { ms: 650, rows: 110 }),
  { created_date: '', props: { page: 'tasks', ms: 1 } },
  { created_date: new Date(T).toISOString(), props: {} },
], T);
eq('events without a time or a page are left out', read.opens_read, 7);
const today = read.by_day_and_page.find((l: any) => l.when === '2026-12-09 tasks');
eq('today on Tasks', today, { when: '2026-12-09 tasks', opens: 3, typical_s: 7.4, slow_one_in_ten_s: 12.1, over_5s: 2, failed: 0, saved_list_first: 2, saved_list_typical_ms: 35, people: 2 });
const home = read.by_day_and_page.find((l: any) => l.when === '2026-12-09 home');
eq('today on Home: a failed open is counted, not timed', [home.opens, home.typical_s, home.failed, home.saved_list_first], [2, 1.5, 1, 0]);
eq('newest day first', read.by_day_and_page[0].when.slice(0, 10), '2026-12-09');
eq('Central days: 26 hours ago is Dec 8', !!read.by_day_and_page.find((l: any) => l.when === '2026-12-08 home'), true);
eq('five days ago is in the days', !!read.by_day_and_page.find((l: any) => l.when === '2026-12-04 tasks'), true);
eq('but not in the hour-by-hour of the last two days', read.last_two_days_by_hour.some((l: any) => l.when.startsWith('2026-12-04')), false);
eq('the hour everything above happened in (11 AM Central): four timed, one failed', read.last_two_days_by_hour[0], { when: '2026-12-09 11:00', opens: 5, typical_s: 1.5, slow_one_in_ten_s: 12.1, over_5s: 2, failed: 1, saved_list_first: 2, saved_list_typical_ms: 35, people: 2 });
eq('nothing in, nothing out', readOpenSpeed([], T).opens_read, 0);
eq('junk in, nothing out', readOpenSpeed(null as any, T).by_day_and_page, []);

console.log(fails ? `${fails} FAILED, ${passes} passed` : `all ${passes} passed`);
if (fails) { try { (globalThis as any).Deno?.exit(1); } catch (_) {} try { (globalThis as any).process?.exit(1); } catch (_) {} }
