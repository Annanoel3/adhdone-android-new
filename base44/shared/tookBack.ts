// WHAT THEY TAKE OFF A TASK STOPS BEING TOLD TO THE APP'S AI
// (Anna, Dec 9 2026: "when I made this repeating task, I originally noted
// that the payment had to be done in person, but then I deleted that. But
// I've been getting notifications saying that I need to go in person to pay
// it.")
//
// WHAT WAS FOUND: every task keeps the exact words the person said or typed
// when they added it (Task.original_input), and those words are shown to
// Smart Reminders and to the app's other AI readers (the words of a reminder
// at a set time, the length of a Later break, the eased plan) for as long as
// the task lives. A repeating task hands them to every next round. Nothing in
// the app shows those words to the person again, and no edit touched them.
// Her monthly payment said "... and it has to be paid in person." She took
// that off the task weeks ago; on Dec 9 Smart Reminders still sent "Tesla
// payment in person", and its note to itself was about "daytime to go in
// person". To the person, what the card says is all the app knows (her rule,
// Oct 2026: editing anything on a task must take effect right then).
//
// THE RULE: when someone edits a task by hand and the edit takes words OUT of
// its name or its notes, the model that judges everything else in the app is
// asked once whether a FACT went with them (a way it has to be done, a place,
// a person, a thing to bring, a condition), as opposed to the name only
// getting shorter or tidier. When one did:
//  - the fact is cut out of their first words, so every AI reader stops
//    hearing it (words are only ever removed, never added or changed; the
//    words exactly as first said are kept in Task.first_words);
//  - it is written on the task (Task.took_back: [{ text, at }]) and Smart
//    Reminders is told on the task's line that it no longer holds, whatever
//    its own earlier reminders said (tookBackLine).
// NEVER taken back this way: a day, a date, a clock time or how often it
// repeats. Those live in the task's own date and repeat settings, and a
// rename never takes one away (Anna's rename rule, Nov 12 2026,
// renameRereadPlan.js). Not sure: nothing is taken back.
//
// WHERE: onTaskUpdate asks (it sees the task before and after every edit, so
// every way of editing is covered and no phone needs a new build). One small
// model call per edit that took words out; an edit that only adds words, or
// changes a date, priority or anything else, asks nothing.
// Tests: docs/smart-reminders/tookBack.test.ts.

import OpenAI from 'npm:openai';
import { lean } from './aiCost.ts';

// How many taken-back facts a task keeps (the newest).
export const TOOK_BACK_KEEP = 5;
// How long Smart Reminders is told about one: its own reminders from before
// the edit stay on the task's line for a week.
export const TOOK_BACK_SHOW_MS = 14 * 24 * 60 * 60 * 1000;
const TEXT_MAX = 160;

const squash = (v: any): string => String(v ?? '').replace(/\s+/g, ' ').trim();
export function wordsOf(v: any): string[] {
  return squash(v).toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}
const notesOf = (t: any): string => [t?.description, t?.notes].map(squash).filter(Boolean).join(' / ');

// The words an edit took out of the task's name and notes: in the old ones,
// in neither of the new ones. A word moved from the name into the notes, or
// the other way, was not taken out.
export function takenOut(before: any, after: any): string[] {
  const now = new Set([...wordsOf(after?.title), ...wordsOf(notesOf(after))]);
  const out: string[] = [];
  const seen = new Set<string>();
  for (const w of [...wordsOf(before?.title), ...wordsOf(notesOf(before))]) {
    if (now.has(w) || seen.has(w)) continue;
    seen.add(w);
    out.push(w);
  }
  return out;
}

// Is this edit one to ask about? An active task that isn't a birthday or an
// event from their calendar, whose name or notes lost words by this edit, and that has something a fact could
// still be standing in: their first words, or notes that were there before.
// The edit that saves the answer (first words and took_back only) loses no
// words, so it never asks again.
export function worthAsking(before: any, after: any): boolean {
  if (!before || !after) return false;
  if (after.status !== 'active') return false;
  if (after.classification === 'birthday' || after.birthday_person || after.is_own_birthday) return false;
  // An event that comes from their calendar is edited there, not by hand in
  // the app: the calendar's own changes are not a take-back.
  if (after.google_event_id) return false;
  if (!squash(before.title) || !squash(after.title)) return false;
  if (squash(before.title) === squash(after.title) && notesOf(before) === notesOf(after)) return false;
  if (!squash(after.original_input) && !notesOf(before)) return false;
  return takenOut(before, after).length > 0;
}

// Is `shorter` the first words with words only taken out: every word of it
// in `original`, in the same order, and fewer of them?
export function onlyRemoves(original: any, shorter: any): boolean {
  const a = wordsOf(original);
  const b = wordsOf(shorter);
  if (b.length >= a.length) return false;
  let i = 0;
  for (const w of b) {
    while (i < a.length && a[i] !== w) i++;
    if (i >= a.length) return false;
    i++;
  }
  return true;
}

export function takeBackPrompt(): string {
  return `You help ADHDone, a to-do app for people with ADHD. When someone adds a task the app keeps the exact words they said or typed, and its reminders are written from those words for as long as the task lives. The person has now edited the task by hand, and the edit took some words out of its name or its notes.

Decide whether the edit took a FACT off the task: a way it has to be done, a place it happens, a person it involves, something to bring, a condition on it. If it did, that fact no longer holds and must stop steering their reminders.

- Taking a fact off is different from rewording. A name made shorter, tidier, abbreviated or more exact, still meaning the same thing, takes nothing off.
- Never count a day, a date, a clock time or how often it repeats. Those live in the task's own date and repeat settings, which the person changes separately.
- A fact their edit moved somewhere else on the task (from the name into the notes, or the other way) was not taken off.
- When you are not sure, nothing was taken off.

Answer with JSON only: {"took_back": "<the one fact that no longer holds, in a few of their own words; an empty string when nothing was taken off>", "first_words": "<their first words with only that fact cut out: delete words, never add, change or reorder any. The same text back when nothing was taken off, or when their first words never said it>"}`;
}

export function takeBackFacts(before: any, after: any): string {
  const q = (v: any, max: number) => { const s = squash(v); return s ? `"${s.slice(0, max)}"` : 'none'; };
  return [
    `Their first words when they added it: ${q(after?.original_input, 600)}`,
    `The task's name before the edit: ${q(before?.title, 300)}`,
    `The task's name now: ${q(after?.title, 300)}`,
    `Its notes before the edit: ${q(notesOf(before), 600)}`,
    `Its notes now: ${q(notesOf(after), 600)}`,
  ].join('\n');
}

export type TookBack = { text: string; words: string | null };

// What the model's answer comes to, or null when nothing is taken back.
// `words`: their first words with the fact cut out, or null to leave them as
// they are (the model changed nothing there, or gave back something that is
// not their words with words only removed).
export function readAnswer(original: any, answer: any): TookBack | null {
  const text = squash(answer?.took_back).replace(/^["'\u201c\u201d]+|["'\u201c\u201d]+$/g, '').slice(0, TEXT_MAX);
  if (!text || wordsOf(text).length === 0) return null;
  const first = squash(original);
  const given = squash(answer?.first_words);
  const words = first && given && given !== first && onlyRemoves(first, given) ? given : null;
  return { text, words };
}

// Asks the model. null: nothing taken back, no answer in time, or the task's
// edit is not one to ask about.
export async function judgeTakenBack(before: any, after: any, person: string, timeoutMs = 8000): Promise<TookBack | null> {
  try {
    if (!worthAsking(before, after)) return null;
    const openai = lean(new OpenAI({ apiKey: Deno.env.get('OPENAI_API_KEY') }), { name: 'tookBack' });
    const ask = openai.chat.completions.create({
      // Whose call this is (Claude or OpenAI, shared/claudeAi.ts).
      ai_person: person || after?.notification_recipient_email || after?.created_by || '',
      model: 'gpt-6-astra',
      reasoning_effort: 'low',
      response_format: { type: 'json_object' },
      max_completion_tokens: 1500,
      messages: [
        { role: 'system', content: takeBackPrompt() },
        { role: 'user', content: takeBackFacts(before, after) },
      ],
    } as any);
    // A late answer is dropped, not waited for.
    ask.catch(() => {});
    const late = new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs));
    const res: any = await Promise.race([ask, late]);
    if (!res) return null;
    const parsed = JSON.parse(res.choices?.[0]?.message?.content || '{}');
    return readAnswer(after?.original_input, parsed);
  } catch (e) {
    console.error('[tookBack] not judged, the task stays as it reads:', (e as any)?.message || e);
    return null;
  }
}

// The fields to save for an answer: the fact added to the task's list, and
// their first words trimmed when the fact was in them (the words exactly as
// first said are kept once, in first_words).
export function takeBackFields(task: any, judged: TookBack, nowMs: number): Record<string, any> {
  const had = (Array.isArray(task?.took_back) ? task.took_back : []).filter((x: any) => x && squash(x.text));
  const fields: Record<string, any> = {
    took_back: [...had, { text: judged.text, at: new Date(nowMs).toISOString() }].slice(-TOOK_BACK_KEEP),
  };
  if (judged.words) {
    fields.original_input = judged.words;
    if (!squash(task?.first_words)) fields.first_words = squash(task?.original_input).slice(0, 2000);
  }
  return fields;
}

// What Smart Reminders is told on the task's line, or '' when there is
// nothing recent to tell.
export function tookBackLine(task: any, nowMs: number): string {
  const list = (Array.isArray(task?.took_back) ? task.took_back : [])
    .map((x: any) => ({ text: squash(x?.text).slice(0, TEXT_MAX), at: Date.parse(String(x?.at || '')) }))
    .filter((x: any) => x.text && Number.isFinite(x.at) && x.at <= nowMs + 60 * 60 * 1000 && nowMs - x.at < TOOK_BACK_SHOW_MS)
    .slice(-TOOK_BACK_KEEP);
  if (!list.length) return '';
  const said = list.map((x: any) => `"${x.text}"`).join('; ');
  return `they have since taken this off the task by hand, so it no longer holds and no reminder says or assumes it, whatever your earlier reminders and notes about it said: ${said}`;
}
