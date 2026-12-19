// GOAL PLANNER LIMIT, per person (Dec 18 2026).
//
// Anna, Dec 18 2026: "2 new plans a week and 20 planner messages a day. Having
// used this feature in my actual goals app, I can say that there is
// practically no scenario where someone would send 20 chats to that planner."
//
// Why: until now anyone signed in could run the planner as often as they
// liked. One full-length answer from it is about 80 cents at list price
// (16,000 tokens out at $50 a million, shared/testBudget.ts), and the whole app
// earns a few dollars a month.
//
// What counts:
// - A PLANNER MESSAGE is something the person sends the planner: a message in
//   the planner chat (a new plan or changing a goal's plan), or the "How did it
//   go?" note after a step. 20 a day, their own calendar day.
// - A NEW PLAN is the first plan the planner writes in a new-goal chat.
//   Changing that plan in the same chat, or changing a saved goal's plan, is
//   not a new plan. 2 in any 7 days.
// - The planner's own follow-up work (writing the rest of a long plan, saving
//   it, applying a change) is not counted: it only happens after a message
//   that was.
//
// Past a limit the planner is not asked at all (nothing is spent) and the
// person gets a plain note in the chat saying when they can go on. A new-goal
// chat is stopped at its first message when the week's plans are used up, not
// after they have answered every question.
//
// The count is one AppEvent "goal_planner_use" per counted thing (who, the
// kind, their date; nothing they wrote). If the count can't be read the
// message goes through: the planner is never down because the counter is.
export const PLANS_A_WEEK = 2;
export const MESSAGES_A_DAY = 20;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const EVENT = 'goal_planner_use';

// A plan as the planner writes it: month headings with weeks under them.
export const isPlanText = (t: unknown): boolean => {
  const s = String(t || '');
  return /^\s*#{0,4}\s*\*{0,2}\s*Month\s+\d+/im.test(s) && /Week\s+\d+/i.test(s);
};

const DAY_NOTE_START = "That's 20 messages to the planner today";
const WEEK_NOTE_START = "You've made 2 new plans in the last week";

export function dayLimitNote(): string {
  return `${DAY_NOTE_START}, which is the most for one day. Everything so far is saved. Come back tomorrow and pick up right here.`;
}

export function weekLimitNote(freeAtMs: number | null, tz: string | null): string {
  let when = '';
  if (Number.isFinite(freeAtMs as number)) {
    try {
      when = new Intl.DateTimeFormat('en-US', { timeZone: tz || 'UTC', weekday: 'long', month: 'short', day: 'numeric' }).format(new Date(freeAtMs as number));
    } catch (_) { when = ''; }
  }
  return `${WEEK_NOTE_START}, which is the most for one week. ${when ? `You can start a new one on ${when}.` : 'You can start a new one in a few days.'} Until then, open one of your goals to keep going or to change its plan.`;
}

// One of the two notes above, sitting in a saved chat. They are taken out
// before the planner reads the chat: they are this file talking, not the
// planner, and with one left in, a new goal's first message would no longer
// look like a first message (its safety check looks at the first two).
export const isLimitNote = (m: any): boolean => {
  if (m?.role !== 'assistant') return false;
  const s = String(m?.content || '');
  return s.startsWith(DAY_NOTE_START) || s.startsWith(WEEK_NOTE_START);
};

export type PlannerUse = { known: boolean; messagesToday: number; plansThisWeek: number; nextPlanAtMs: number | null };

const msOf = (v: unknown): number => {
  const s = String(v || '');
  return s ? Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`) : NaN;
};

// rows: this person's goal_planner_use events of the last 7 days.
// today: their own date (YYYY-MM-DD).
export function tally(rows: any[], today: string, nowMs: number): PlannerUse {
  let messagesToday = 0;
  const planTimes: number[] = [];
  for (const r of rows || []) {
    const kind = r?.props?.kind;
    if (kind === 'message' && r?.props?.day === today) messagesToday++;
    if (kind === 'plan') {
      const at = msOf(r?.created_date);
      if (Number.isFinite(at) && nowMs - at < WEEK_MS && at <= nowMs + 60 * 1000) planTimes.push(at);
    }
  }
  planTimes.sort((a, b) => a - b);
  const plansThisWeek = planTimes.length;
  // When the week has room again: 7 days after the plan that has to age out.
  const nextPlanAtMs = plansThisWeek >= PLANS_A_WEEK ? planTimes[plansThisWeek - PLANS_A_WEEK] + WEEK_MS : null;
  return { known: true, messagesToday, plansThisWeek, nextPlanAtMs };
}

// What the limit answers to a planner chat message. null = it goes to the planner.
export function limitAnswer(use: PlannerUse, newPlanChat: boolean, tz: string | null):
  { message: string; action: 'chat'; month_titles: Record<string, string>; limit: 'messages' | 'plans' } | null {
  if (use.messagesToday >= MESSAGES_A_DAY) return { message: dayLimitNote(), action: 'chat', month_titles: {}, limit: 'messages' };
  if (newPlanChat && use.plansThisWeek >= PLANS_A_WEEK) return { message: weekLimitNote(use.nextPlanAtMs, tz), action: 'chat', month_titles: {}, limit: 'plans' };
  return null;
}

export async function plannerUse(base44: any, email: string, today: string, nowMs = Date.now()): Promise<PlannerUse> {
  try {
    const since = new Date(nowMs - WEEK_MS).toISOString();
    const rows = await base44.asServiceRole.entities.AppEvent.filter(
      { event: EVENT, user_email: String(email || '').toLowerCase(), created_date: { $gte: since } }, '-created_date', 500);
    return tally(Array.isArray(rows) ? rows : [], today, nowMs);
  } catch (e: any) {
    console.error('[plannerLimit] could not read the count; this one goes through:', e?.message || e);
    return { known: false, messagesToday: 0, plansThisWeek: 0, nextPlanAtMs: null };
  }
}

export async function recordUse(base44: any, email: string, kind: 'message' | 'plan', today: string): Promise<void> {
  try {
    await base44.asServiceRole.entities.AppEvent.create({
      event: EVENT, user_email: String(email || '').toLowerCase(), session_id: '', page: '', props: { kind, day: today },
    });
  } catch (e: any) {
    console.error(`[plannerLimit] could not count a ${kind}:`, e?.message || e);
  }
}
