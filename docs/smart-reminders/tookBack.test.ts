// Free check of "what they take off a task stops being told to the app's AI"
// (no model call, no network). Run:
// NO_COLOR=1 deno run --allow-env --no-config --node-modules-dir=none docs/smart-reminders/tookBack.test.ts
// (The flags: the file under test also holds the model call, and the AI
// client it loads reads the environment and is fetched by Deno itself.)
import { takenOut, worthAsking, onlyRemoves, readAnswer, takeBackFields, tookBackLine, takeBackFacts, TOOK_BACK_KEEP, TOOK_BACK_SHOW_MS } from '../../base44/shared/tookBack.ts';

let fails = 0;
let passes = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) passes++; else { fails++; console.log(`FAIL ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`); }
};
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 2, 10, 18, 0, 0);
const task = (o: any = {}) => ({ id: 't1', status: 'active', title: 'Pay the water bill at the office', original_input: 'the water bill is due on the 3rd and it has to be paid at the office', description: '', notes: '', ...o });

// Which words an edit took out.
eq('words dropped from the name', takenOut(task(), task({ title: 'Pay the water bill' })), ['at', 'office']);
eq('a name only reworded with the same words', takenOut(task(), task({ title: 'pay the Water Bill at the office!' })), []);
eq('words added, none dropped', takenOut(task(), task({ title: 'Pay the water bill at the office downtown' })), []);
eq('a note deleted', takenOut(task({ notes: 'bring exact change' }), task({ notes: '' })), ['bring', 'exact', 'change']);
eq('a note moved into the name is not taken out', takenOut(task({ title: 'Pay bill', notes: 'at the office' }), task({ title: 'Pay bill at the office', notes: '' })), []);
eq('a word moved from the name into the notes is not taken out', takenOut(task({ title: 'Pay bill at office' }), task({ title: 'Pay bill', notes: 'at office' })), []);
eq('description counts as notes', takenOut(task({ description: 'cash only' }), task({ description: '' })), ['cash', 'only']);
eq('nothing passed in', takenOut(null, null), []);

// Which edits are asked about.
eq('name lost words, first words exist: ask', worthAsking(task(), task({ title: 'Pay the water bill' })), true);
eq('nothing changed in name or notes: no', worthAsking(task(), task({ urgency: 'high' })), false);
eq('only words added: no', worthAsking(task(), task({ title: 'Pay the water bill at the office downtown' })), false);
eq('a finished task: no', worthAsking(task(), task({ title: 'Pay the water bill', status: 'completed' })), false);
eq('a birthday: no', worthAsking(task(), task({ title: 'Pay the water bill', classification: 'birthday' })), false);
eq('an event from their calendar: no', worthAsking(task({ google_event_id: 'g1' }), task({ google_event_id: 'g1', title: 'Pay the water bill' })), false);
eq('no first words and no notes before (a calendar event renamed): no', worthAsking(task({ original_input: '' }), task({ original_input: '', title: 'Pay the water bill' })), false);
eq('no first words but a note was deleted: ask', worthAsking(task({ original_input: '', notes: 'cash only' }), task({ original_input: '', notes: '' })), true);
eq('the save of the answer itself (first words and took_back only): no', worthAsking(task({ title: 'Pay the water bill' }), task({ title: 'Pay the water bill', original_input: 'the water bill is due on the 3rd', took_back: [{ text: 'paid at the office', at: new Date(NOW).toISOString() }] })), false);
eq('no task before (payload too big): no', worthAsking({}, task()), false);

// Their first words are only ever shortened.
const first = 'the water bill is due on the 3rd and it has to be paid at the office';
eq('a clause cut out', onlyRemoves(first, 'the water bill is due on the 3rd'), true);
eq('words cut from the middle', onlyRemoves(first, 'the water bill is due on the 3rd and it has to be paid'), true);
eq('punctuation and capitals do not matter', onlyRemoves(first, 'The water bill is due on the 3rd.'), true);
eq('same text: not shorter', onlyRemoves(first, first), false);
eq('a word added', onlyRemoves(first, 'the water bill is due on the 3rd online'), false);
eq('a word changed', onlyRemoves(first, 'the water bill is due on the 4th'), false);
eq('words reordered', onlyRemoves(first, 'bill water the is due'), false);
eq('emptied: allowed as far as words go', onlyRemoves(first, ''), true);

// Reading the model's answer.
eq('nothing taken off', readAnswer(first, { took_back: '', first_words: first }), null);
eq('no answer', readAnswer(first, {}), null);
eq('only punctuation as the fact', readAnswer(first, { took_back: '"..."', first_words: first }), null);
eq('a fact, cut from their first words', readAnswer(first, { took_back: 'it has to be paid at the office', first_words: 'the water bill is due on the 3rd' }), { text: 'it has to be paid at the office', words: 'the water bill is due on the 3rd' });
eq('a fact their first words never said (a deleted note): words left alone', readAnswer(first, { took_back: 'bring exact change', first_words: first }), { text: 'bring exact change', words: null });
eq('the model rewrote instead of cutting: first words left alone, fact still kept', readAnswer(first, { took_back: 'paid at the office', first_words: 'the water bill is due on the 3rd, pay it online' }), { text: 'paid at the office', words: null });
eq('the model emptied the first words: left alone', readAnswer(first, { took_back: 'paid at the office', first_words: '' }), { text: 'paid at the office', words: null });
eq('quotes around the fact are dropped', readAnswer(first, { took_back: '"paid at the office"', first_words: first }), { text: 'paid at the office', words: null });
eq('a long fact is capped', (readAnswer(first, { took_back: 'x'.repeat(400), first_words: first }) as any).text.length, 160);
eq('no first words on the task', readAnswer('', { took_back: 'cash only', first_words: '' }), { text: 'cash only', words: null });

// What gets saved.
{
  const f = takeBackFields(task(), { text: 'paid at the office', words: 'the water bill is due on the 3rd' }, NOW);
  eq('the fact is written on the task', f.took_back, [{ text: 'paid at the office', at: new Date(NOW).toISOString() }]);
  eq('their first words are trimmed', f.original_input, 'the water bill is due on the 3rd');
  eq('the words as first said are kept', f.first_words, first);
  const g = takeBackFields(task({ first_words: 'what they said the very first time', took_back: [{ text: 'a', at: new Date(NOW - DAY).toISOString() }] }), { text: 'b', words: 'the water bill' }, NOW);
  eq('a second take-back keeps the very first words as they are', 'first_words' in g, false);
  eq('and is added after the first', g.took_back.map((x: any) => x.text), ['a', 'b']);
  const h = takeBackFields(task(), { text: 'bring exact change', words: null }, NOW);
  eq('a fact not in their first words leaves them alone', 'original_input' in h, false);
  const many = Array.from({ length: 9 }, (_, i) => ({ text: `f${i}`, at: new Date(NOW - DAY).toISOString() }));
  eq('only the newest few are kept', takeBackFields(task({ took_back: many }), { text: 'new', words: null }, NOW).took_back.length, TOOK_BACK_KEEP);
}

// What Smart Reminders is told.
eq('nothing taken back: no line', tookBackLine(task(), NOW), '');
eq('not a list: no line', tookBackLine(task({ took_back: 'x' }), NOW), '');
{
  const line = tookBackLine(task({ took_back: [{ text: 'paid at the office', at: new Date(NOW - DAY).toISOString() }] }), NOW);
  eq('the line names the fact', line.includes('"paid at the office"'), true);
  eq('and says it no longer holds', line.includes('no longer holds'), true);
  eq('two facts, both named', tookBackLine(task({ took_back: [{ text: 'a b', at: new Date(NOW - 2 * DAY).toISOString() }, { text: 'c d', at: new Date(NOW - DAY).toISOString() }] }), NOW).includes('"a b"; "c d"'), true);
  eq('older than it is shown for: no line', tookBackLine(task({ took_back: [{ text: 'paid at the office', at: new Date(NOW - TOOK_BACK_SHOW_MS - DAY).toISOString() }] }), NOW), '');
  eq('no date on it: no line', tookBackLine(task({ took_back: [{ text: 'paid at the office' }] }), NOW), '');
  eq('empty text: no line', tookBackLine(task({ took_back: [{ text: ' ', at: new Date(NOW).toISOString() }] }), NOW), '');
}

// What the model is shown.
{
  const facts = takeBackFacts(task({ notes: 'bring exact change' }), task({ title: 'Pay the water bill', notes: '' }));
  eq('first words shown', facts.includes(`"${first}"`), true);
  eq('name before and now', facts.includes('before the edit: "Pay the water bill at the office"') && facts.includes('name now: "Pay the water bill"'), true);
  eq('notes before and none now', facts.includes('notes before the edit: "bring exact change"') && facts.includes('Its notes now: none'), true);
}

console.log(fails ? `${fails} FAILED, ${passes} passed` : `all ${passes} passed`);
if (fails) { try { (globalThis as any).Deno?.exit(1); } catch (_) {} try { (globalThis as any).process?.exit(1); } catch (_) {} }
