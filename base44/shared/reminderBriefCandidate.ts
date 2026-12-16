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
// then Nov 16 2026 for r49 and for r50 (pacing).
import { REMINDER_BRIEF } from './reminderBrief.ts';

// r52 candidate (Dec 15 2026): a reminder never calls itself the last one.
// Anna's phone, Dec 15: "Last call before bed: scoop the litter box." at
// 10:29 PM, Later, and another alarm about it at 10:59 PM.
const SWAPS: [string, string][] = [[
  `- Talk about the reminders or the app ("mark it done so I can stop reminding you", "here's the follow-up you asked for"). It reads as nagging, and it's longer than it needs to be.`,
  `- Talk about the reminders or the app ("mark it done so I can stop reminding you", "here's the follow-up you asked for"). It reads as nagging, and it's longer than it needs to be.
- Call itself the last reminder, a last call or the final one. You look again after every reminder and may well send another, so you can't promise that.`,
]];

export const REMINDER_BRIEF_CANDIDATE = SWAPS.reduce((t, [a, b]) => t.split(a).join(b), REMINDER_BRIEF);
