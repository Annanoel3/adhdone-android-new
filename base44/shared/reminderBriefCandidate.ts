// A place to try a change to the brief before anyone gets it.
//
// cronSmartTaskNudge plans with this text instead of the live brief ONLY on an
// owner replay that asks for it ({ email, preview: true, as_of, candidate:
// true }; add dry: true to see what the planner would be shown without paying
// for the look, and task_overrides to put back fields a replay cannot rewind).
// Nothing is saved or sent on a replay.
//
// To test a wording change: replace the line below with
//   export const REMINDER_BRIEF_CANDIDATE = `...the whole candidate text...`;
// (or, as for r49, the live text with passages swapped:
//   const SWAPS: [string, string][] = [[`old passage`, `new passage`], ...];
//   export const REMINDER_BRIEF_CANDIDATE = SWAPS.reduce((t, [a, b]) => t.split(a).join(b), REMINDER_BRIEF);
// and check a replay's brief_chars changed, so every swap found its passage),
// re-save cronSmartTaskNudge, replay the moments the change is about, and only
// then move the text into reminderBrief.ts (bump the version, update Anna's
// doc). Afterwards put this file back to the one line below so the two never
// drift. First used Nov 15 2026 for r48 (the lists taken out of the brief),
// then Nov 16 2026 for r49 and for r50 (pacing), and Dec 15 2026 for r52 (a
// reminder never calls itself the last one).
import { REMINDER_BRIEF } from './reminderBrief.ts';

// r53 candidate (Dec 17 2026): the same thing put off again and again is not a
// busy day. Anna added a task for today at 12:10 PM; it got its first reminder
// at 2:29 PM, behind two more rounds of a daily reminder she had put off with
// Later three times. A replay of the 12:49 PM look under r52 gave the reason:
// "They're clearly busy right now, so it gets its own moment mid-afternoon,
// after the vitamins." Anna: "if you would have put it into the 1:10 p.m. gap,
// make it so that the app would have".
const SWAPS: [string, string][] = [[
  `What truly cannot wait still goes at its time. Something raised more than once`,
  `What truly cannot wait still goes at its time. That is about one thing after another. The same thing put off again and again is about that thing: it needs a better moment or different words, and it is no reason to go quiet about the rest of their day. Something they wrote down today, for today, still gets its first mention at its own good moment, once they have had a little while to get to it on their own, and it does not wait behind another task's come-back. Something raised more than once`,
]];
export const REMINDER_BRIEF_CANDIDATE = SWAPS.reduce((t, [a, b]) => t.split(a).join(b), REMINDER_BRIEF);
