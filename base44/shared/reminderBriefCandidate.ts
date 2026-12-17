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
// then Nov 16 2026 for r49 and for r50 (pacing), Dec 15 2026 for r52 (a
// reminder never calls itself the last one), and Dec 17 2026 for r53 (the same
// thing put off again and again is not a busy day).
import { REMINDER_BRIEF } from './reminderBrief.ts';

export const REMINDER_BRIEF_CANDIDATE = REMINDER_BRIEF;
