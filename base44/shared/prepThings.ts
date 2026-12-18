// THE FEW THINGS AN APPOINTMENT LIKE THIS USUALLY NEEDS READY (Dec 17 2026).
//
// The prep ask (shared/prepNote.ts) used to end with one fixed list for every
// appointment, "fasting, papers, something to bring?", and it rang that way
// the night before Anna's car appointment: "You dont fast for carmax". The
// list came out that evening (the plain question). Then she said yes to the
// next step: "Yes to fitted hints i guess" (her answer to "the AI writes two
// or three things that fit each appointment into the ask, phrased as a
// question").
//
// So the task parser, in the same answer where it already judges whether an
// appointment needs prep (prep_worthy), also names up to three things that
// usually go with THAT kind of appointment (prep_things). No extra AI call.
// They are saved on the task (Task.prep_things) and only ever shown inside
// the app's own question: "Anything to get ready first, like the carrier or
// their records?". They are a guess at what such an appointment needs, which
// is why they are asked and never stated, and why what comes back from the
// model is cleaned here before it is kept or shown:
//  - a list of plain words only (letters, spaces, ' - / &), so nothing the
//    model sends can turn into a sentence, a link or a symbol; and no
//    numbers, so never an amount, a time or a phone number;
//  - at most three things, four words and 28 characters each, 64 in all;
//  - one thing each: "leash or carrier" is two, and reads badly in a list
//    that already ends in "or" (the first try on a vet visit, Dec 17 2026);
//  - nothing twice; and "id", which both models wrote small, is "ID".
// Anything that does not fit is dropped; none left means the plain question
// ("Anything to get ready or bring first?"), which is also what an
// appointment made before this, or renamed since, gets.
//
// No imports: the parser (runTaskParse.ts), the wording (prepNote.ts) and the
// save sites all read this one file.

export const PREP_THINGS_MAX = 3;
const ITEM_MAX = 28;
const ITEM_WORDS_MAX = 4;
const ALL_MAX = 64;

export function cleanPrepThings(v: unknown): string[] {
  const list = Array.isArray(v) ? v : [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of list) {
    if (typeof raw !== 'string') continue;
    let s = raw.replace(/\s+/g, ' ').trim();
    // Quotes, brackets and end marks around it; a leading "and" / "or".
    s = s.replace(/^[\s"'“”‘’.,;:!?()[\]\-–—]+/, '').replace(/[\s"'“”‘’.,;:!?()[\]\-–—]+$/, '');
    s = s.replace(/^(?:and|or)\s+/i, '').trim();
    if (!s) continue;
    if (!/^[\p{L}\p{N}][\p{L}\p{N} '’\-\/&]*$/u.test(s)) continue;
    if (s.length > ITEM_MAX || s.split(' ').length > ITEM_WORDS_MAX) continue;
    if (/\b(?:or|and)\b/i.test(s) || /\p{N}/u.test(s)) continue;
    // It sits in the middle of a sentence: "Fasting" reads as "fasting".
    // Initials ("ID") and names written all in capitals stay.
    if (/^\p{Lu}\p{Ll}/u.test(s)) s = s[0].toLowerCase() + s.slice(1);
    s = s.replace(/\bid\b/g, 'ID');
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
    if (out.length === PREP_THINGS_MAX) break;
  }
  while (out.length && out.join(', ').length > ALL_MAX) out.pop();
  return out;
}

// As they sit in the question: "fasting", "fasting or the carrier",
// "fasting, the carrier or their records". '' when there are none.
export function prepThingsWords(v: unknown): string {
  const t = cleanPrepThings(v);
  if (!t.length) return '';
  if (t.length === 1) return t[0];
  return `${t.slice(0, -1).join(', ')} or ${t[t.length - 1]}`;
}
