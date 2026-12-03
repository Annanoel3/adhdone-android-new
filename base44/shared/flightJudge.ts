// FLIGHTS (shared/flight.ts has the rule and Anna's words, Dec 3 2026): the
// model's reading of whether an event is a flight the person is taking.
// Judged by what the event is, never by a word in its name. No answer in
// time, or anything wrong with it, is "not known": the plain reminders stay
// and it is looked at again later, never guessed.
//
// gpt-6-astra, like the app's other judgments (Anna, Oct 18 2026: what judges
// for people stays on the top model). Used by generateReminderSchedule (one
// event, as its reminders are planned) and cronRefillReminders (one person's
// events at a time, for flights already in the app).

import OpenAI from 'npm:openai';
import { lean } from './aiCost.ts';
import { FLIGHT_MEANING } from './flight.ts';

const SYSTEM = `You help a reminder app. You are shown entries from one person's calendar and to-do list. For each one, say whether it is a flight. ${FLIGHT_MEANING} When it is not clear from the entry, the answer is false. Answer with JSON only.`;

type FlightItem = { id: string; title: string; location?: string | null };

// Several of one person's events. Returns { id: true | false } for each one
// it answered; an event missing from the result was not answered. Never throws.
export async function judgeFlights(items: FlightItem[], ownerEmail: string, name: string, timeoutMs = 20000): Promise<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  const list = (Array.isArray(items) ? items : []).filter((x) => x && x.id && String(x.title || '').trim()).slice(0, 40);
  if (!list.length) return out;
  try {
    const openai = lean(new OpenAI({ apiKey: Deno.env.get('OPENAI_API_KEY') }), { name });
    const lines = list.map((x, i) => `${i + 1}. "${String(x.title).replace(/\s+/g, ' ').trim().slice(0, 160)}"${x.location ? `, place: ${String(x.location).replace(/\s+/g, ' ').trim().slice(0, 120)}` : ''}`);
    const ask = openai.chat.completions.create({
      // Whose call this is (Claude or OpenAI, shared/claudeAi.ts).
      ai_person: ownerEmail || '',
      model: 'gpt-6-astra',
      reasoning_effort: 'low',
      response_format: { type: 'json_object' },
      max_completion_tokens: 2000,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: `${lines.join('\n')}\n\nReturn {"flights": {"1": true or false, "2": true or false, ...}} with every number above.` },
      ],
    } as any);
    // A late answer is dropped, not waited for.
    ask.catch(() => {});
    const late = new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs));
    const res: any = await Promise.race([ask, late]);
    if (!res) return out;
    const parsed = JSON.parse(res.choices?.[0]?.message?.content || '{}');
    const answers = parsed && typeof parsed.flights === 'object' && parsed.flights ? parsed.flights : {};
    list.forEach((x, i) => {
      const v = answers[String(i + 1)];
      if (typeof v === 'boolean') out[x.id] = v;
    });
  } catch (e) {
    console.error('[flight] the events were not read:', (e as any)?.message || e);
  }
  return out;
}

// One event. true / false, or null when there was no answer.
export async function judgeFlight(title: unknown, location: unknown, ownerEmail: string, name: string, timeoutMs = 6000): Promise<boolean | null> {
  const got = await judgeFlights([{ id: 'one', title: String(title || ''), location: location ? String(location) : '' }], ownerEmail, name, timeoutMs);
  return typeof got.one === 'boolean' ? got.one : null;
}
