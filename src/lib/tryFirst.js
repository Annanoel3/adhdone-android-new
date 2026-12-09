// TRY FIRST: what a new phone typed before it had an account.
//
// Anna said yes to this about Dec 2 2026, to these words: "They type the first
// task, pick when to be reminded, then answer 'anything else on your mind?'
// The sign-in screen then says 'Save your list' and everything saves in one
// go. I'd keep the name and about-you questions after sign-in... The mic can't
// work before sign-in, so those boxes are typing only." It was never written
// down and never built; Dec 9 2026: "why was try-first not built...... when I
// agreed like a week ago" (YES_LIST.md).
//
// WHY: Dec 3 to 9 2026, 8 real-looking new phones reached the sign-up screen;
// 5 left without tapping anything and 2 made an account. And the newest people
// who left within a minute of signing up had typed nothing of their own.
//
// What is typed here stays ON THIS PHONE until there is an account: it is sent
// nowhere and no AI reads it before sign-in. After sign-in it goes on the list
// the same way as typing it in the welcome cards (WelcomeChat picks it up,
// after the notifications question, so its reminders have a linked phone); an
// account that gets no task card has it put on the list by WelcomeDialog.
//
// No imports on purpose: the sign-up pages and the tests both read this file.

export const TRY_FIRST_KEY = 'adhd_try_first';
// The same two weeks an unfinished capture is kept (pendingCaptures.js):
// someone who typed a task expects it to exist.
export const TRY_FIRST_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
export const TRY_FIRST_MAX_MORE = 20;
const MAX_TEXT = 500;

const box = (s) => s || (typeof localStorage !== 'undefined' ? localStorage : null);
const clean = (v) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
const FIRST_WIN = ['later_today', 'sometime_tomorrow'];

function shape(v) {
  return {
    at: v.at,
    task: clean(v.task),
    // The time they tapped: `phrase` is what goes to the parser in plain
    // words, `said` is how a card repeats it back (WelcomeChat whenOptions).
    phrase: clean(v.phrase),
    said: clean(v.said),
    firstWin: FIRST_WIN.includes(v.firstWin) ? v.firstWin : '',
    whenAnswered: v.whenAnswered === true,
    more: (Array.isArray(v.more) ? v.more : []).map(clean).filter(Boolean).slice(0, TRY_FIRST_MAX_MORE),
    // They tapped Done on the last card: next stop is the sign-up screen.
    done: v.done === true,
    // They tapped Skip on the first card.
    skipped: v.skipped === true,
  };
}

// What this phone is holding, or null (nothing, unreadable, or too old).
export function readTryFirst(now = Date.now(), s) {
  try {
    const raw = box(s)?.getItem(TRY_FIRST_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (!v || typeof v !== 'object' || !Number.isFinite(v.at) || now - v.at > TRY_FIRST_MAX_AGE_MS) {
      box(s)?.removeItem(TRY_FIRST_KEY);
      return null;
    }
    return shape(v);
  } catch (e) {
    return null;
  }
}

// Adds to what is held and returns it. The two weeks count from the last
// thing they did here.
export function saveTryFirst(patch, now = Date.now(), s) {
  const held = readTryFirst(now, s) || {};
  const next = shape({ ...held, ...(patch || {}), at: now });
  try { box(s)?.setItem(TRY_FIRST_KEY, JSON.stringify(next)); } catch (e) { /* storage off: it still shows for this sitting */ }
  return next;
}

export function clearTryFirst(s) {
  try { box(s)?.removeItem(TRY_FIRST_KEY); } catch (e) { /* nothing to clear */ }
}

// Where a signed-out phone with no account lands: the three cards, or the
// sign-up screen once they have finished or skipped them.
export function tryFirstStage(held) {
  return held && (held.done || held.skipped) ? 'signup' : 'start';
}

// Which of the three cards is up. `saysWhen` is welcomeScript's test: a task
// that names its own time ("dentist at 3") is not asked "when?".
export function tryFirstCard(held, saysWhen) {
  if (!held || !held.task) return 'task';
  if (!held.whenAnswered && !(typeof saysWhen === 'function' && saysWhen(held.task))) return 'when';
  return 'more';
}

// Everything they typed, first task first, for the "Save your list" screen.
export function tryFirstList(held) {
  return held && held.task ? [held.task, ...held.more] : [];
}

// The words that go on the list, in the shape WelcomeChat.captureTask sends
// the first task ("<task>. Remind me <when>.") and the rest as typed.
export function tryFirstCaptures(held) {
  if (!held || !held.task) return null;
  return { first: held.phrase ? `${held.task}. Remind me ${held.phrase}.` : held.task, more: [...held.more] };
}
