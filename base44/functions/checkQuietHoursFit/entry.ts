// Re-saved Nov 25 2026 (night) so the bundled shared/claudeAi.ts and shared/aiCost.ts are picked up: Claude for everyone is ready and held off until the app's disclosures name Anthropic (CLAUDE_JOBS_LIVE, CLAUDE_EVERYONE), and when the Claude credit runs out calls go straight to OpenAI (CREDITS GONE). Nothing else in this file changes.
// Re-saved Nov 6 2026 (night) so the bundled shared/aiCost.ts is picked up: AI token counts per feature (counting only, nothing else changes).
// Do this person's quiet hours cover the hours they sleep, and leave open the
// hours they said they want to use?
//
// Dec 12 2026, two things (Anna: "Yes to both things. Just fix it....", and
// "Also, theres this too" with the owner alert below).
// THEIR OWN TIMES. The judge is also shown the clock times they put on their
// own tasks inside their quiet hours (ownTimes). An early riser who named no
// hour gets quiet hours ending at the time she really starts (a daily 5:30 AM
// task: 5:30), not at a guessed 6 AM. A time alone moves nothing; it only
// sets the hour for someone who plainly said they want those hours.
// HOURS THEY SET THEMSELVES ARE THEIR ANSWER. The owner alert "quiet hours
// may miss their sleep" came for someone who set 3 AM to 10 AM herself, had
// kept them in the popup once, and then changed two words about her work
// (now 2 PM to 11 PM): the model guessed she sleeps right after work and the
// app was about to ask her again, with midnight to 10 AM filled in. Oct 19
// 2026 had the same person and the same rule: nobody is asked on a guess. The
// judge is now told whether the hours are the starting ones or their own,
// and that quiet hours don't have to start when work ends: their own hours
// don't fit only when their words or work hours put them at work or plainly
// awake during a good part of them, or they said outright they sleep at
// other times. And an answer to the popup settles a judgment only for the
// same words and hours (answered_key === key), so one made under the old
// question for new words is made again instead of being asked from.
//
// Dec 10 2026: THE HOURS THEY WANT TO USE. Until now the only question was
// whether quiet hours covered their sleep. Someone new wrote that she is very
// much a morning person and that early mornings are her best time to get
// things done; she had signed up before 6 AM and set a task for 5:30 AM. The
// check answered "fits: a morning person sleeps at night" and left her quiet
// hours ending at 8 AM, so nothing the app picks itself could reach her in
// the hours she named. Anna: "The app better have used this to tailor her
// experience. It is already supposed to do that." The check now also asks
// whether quiet hours cover hours they plainly said they are up and want to
// use, and suggests moving only the end that is wrong (the hour they named;
// 6 AM for "early mornings", midnight for "late at night" when they named
// none). What happens with the answer is unchanged: starting hours are moved
// and the popup tells them; hours they set themselves are only asked about.
// FIT_VERSION: an answer from before this is asked for again once, unless
// they already answered the popup or had their hours moved (those stand).
//
// Anna, Oct 18 2026: "If someone says they work the night shift, prompt them to
// make new quiet hours." Michelle wrote "i work night shift" and works 10:30 PM
// to 7 AM five days a week, but kept the default quiet hours (10 PM to 8 AM):
// the app stayed silent through her shift and rang her alarms in the
// afternoon, when she was most likely asleep (the last ones went unanswered
// between 1:41 and 3:40 PM).
//
// Asked by the quiet-hours popup (QuietHoursReviewPrompt) on app open, and only
// when something it judges from has changed since its last answer: what they
// told the app about themselves, their quiet hours and their work hours. The
// model judges, no word lists, on gpt-6-astra like every judgment in the app.
// The answer is kept on the profile as quiet_hours_fit.
//
// What they told the app is acted on, not only asked about (Anna, Oct 19 2026:
// "that spot where she indicated she is on night shift... that was supposed to
// fix this in the first place. That spot isn't just a random spot for users to
// put shit that the app will never look at"). Every timing in the app runs off
// quiet hours: Smart Reminders reads them as the person's night, the morning
// summary goes out when they end, a time the app picks stays outside them. So
// when someone's quiet hours are still the ones every account starts with (10
// PM to 8 AM) and the model is clear about when they sleep, those become their
// quiet hours right away, and the popup tells them on their next open, where
// they can change them. Hours they set to anything else are never moved: then
// the popup only asks.
//
// { previewEmail } from the owner's account (Test Function) judges that person
// fresh and saves nothing.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import OpenAI from 'npm:openai';
import { lean } from '../../shared/aiCost.ts';
import { secrets } from 'base44:runtime';
import { aiServe } from '../../shared/aiPerson.ts';
import { parseHHMM, userTimeZone, localMinutesOfDay } from '../../shared/quietHours.ts';

// What the check looks for. 2 (Dec 10 2026): also hours they said they are up
// and want to use. The same number as FIT_VERSION in
// src/components/shared/QuickCapturePrompt.jsx: change both together.
const FIT_VERSION = 2;

// The same as fitKey in src/components/shared/QuickCapturePrompt.jsx: change
// both together.
function fitKey(u: any): string {
  return JSON.stringify([
    String(u?.about_me || '').trim(),
    u?.quiet_hours_enabled !== false,
    u?.quiet_hours_start || '22:00',
    u?.quiet_hours_end || '08:00',
    u?.work_schedule_mode || 'fixed',
    (Array.isArray(u?.work_fixed_days) ? u.work_fixed_days : [])
      .map((d: any) => [Number(d?.day), d?.arrive_by || '', d?.ends_at || '']),
  ]);
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const isHhmm = (s: any) => /^\d{1,2}:\d{2}$/.test(String(s || ''));
const clock = (s: string) => {
  const [h, m] = s.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

// Their work hours in words: the same days every week, or the dated shifts
// coming up (WorkShift) when their schedule varies.
async function workLines(base44: any, u: any): Promise<string[]> {
  if ((u?.work_schedule_mode || 'fixed') === 'varies') {
    const today = new Date().toISOString().slice(0, 10);
    const rows = await base44.asServiceRole.entities.WorkShift
      .filter({ created_by: u.email, shift_date: { $gte: today } }, 'shift_date', 14)
      .catch(() => []);
    return (rows || [])
      .filter((r: any) => isHhmm(r?.arrive_by))
      .map((r: any) => `${r.shift_date}: ${clock(r.arrive_by)}${isHhmm(r.ends_at) ? ` to ${clock(r.ends_at)}` : ''}`);
  }
  return (Array.isArray(u?.work_fixed_days) ? u.work_fixed_days : [])
    .filter((d: any) => isHhmm(d?.arrive_by))
    .map((d: any) => `${DAYS[Number(d.day)] || 'A day'}: ${clock(d.arrive_by)}${isHhmm(d.ends_at) ? ` to ${clock(d.ends_at)}` : ''}`);
}

// The hours every account starts with, never changed by them.
const startingHours = (u: any) => u?.quiet_hours_enabled !== false
  && (u?.quiet_hours_start || '22:00') === '22:00' && (u?.quiet_hours_end || '08:00') === '08:00';

// The clock times they put on their own tasks (time_stated: they said or
// picked that time) that fall inside their quiet hours, in words for the
// judge: "5:30 AM: a task that repeats daily", "6:27 AM: one task". Tasks they
// made in the app in the last 60 days, whatever their state; not calendar
// imports, steps or birthdays. Read only when they wrote something about
// themselves: a time alone moves nothing (the prompt says so).
async function ownTimes(base44: any, u: any): Promise<string[]> {
  if (!u?.email || u?.quiet_hours_enabled === false) return [];
  const start = parseHHMM(isHhmm(u?.quiet_hours_start) ? u.quiet_hours_start : '22:00');
  const end = parseHHMM(isHhmm(u?.quiet_hours_end) ? u.quiet_hours_end : '08:00');
  const inside = (min: number) => (start <= end ? min >= start && min < end : min >= start || min < end);
  const ms = (v: any) => {
    const s = String(v || '');
    return s ? Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`) : NaN;
  };
  const tz = userTimeZone(u);
  const since = Date.now() - 60 * 24 * 60 * 60 * 1000;
  const rows = await base44.asServiceRole.entities.Task
    .filter({ created_by: u.email, time_stated: true }, '-created_date', 100)
    .catch(() => []);
  const seen = new Map<number, { n: number; repeats: Set<string> }>();
  for (const t of rows || []) {
    if (!t || t.parent_task_id || t.google_event_id || t.birthday_person || t.classification === 'birthday') continue;
    const made = ms(t.created_date);
    if (Number.isFinite(made) && made < since) continue;
    let min = NaN;
    if (isHhmm(t.anchor_time)) min = parseHHMM(t.anchor_time);
    else if (Number.isFinite(ms(t.event_time))) min = localMinutesOfDay(new Date(ms(t.event_time)), tz);
    if (!Number.isFinite(min) || !inside(min)) continue;
    const at = seen.get(min) || { n: 0, repeats: new Set<string>() };
    at.n++;
    if (t.recurrence_pattern && t.recurrence_pattern !== 'none') at.repeats.add(String(t.recurrence_pattern).replace(/_/g, ' '));
    seen.set(min, at);
  }
  return [...seen.entries()].sort((a, b) => a[0] - b[0]).slice(0, 8).map(([min, at]) => {
    const hhmm = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
    const what = at.repeats.size ? `a task that repeats ${[...at.repeats].join(' / ')}` : at.n === 1 ? 'one task' : `${at.n} tasks`;
    return `${clock(hhmm)}: ${what}`;
  });
}

// own: whether these are hours they set themselves, and the clock times they
// put on their own tasks that fall inside them (ownTimes).
async function judge(aboutMe: string, quietLine: string, work: string[], own: { theirs: boolean; times: string[] } = { theirs: false, times: [] }) {
  const prompt = `ADHDone is a reminder app for people with ADHD. Its quiet hours are the hours it stays silent: no reminders and no alarms. Outside them its reminders can come at any time, and for many people they ring as full-screen alarms.

This person's quiet hours: ${quietLine}
${own.theirs ? 'They set these hours themselves.' : 'These are the hours every account starts with; they have not changed them.'}
What they told the app about themselves, in their own words: ${aboutMe ? `"${aboutMe}"` : 'nothing'}
Their work hours: ${work.length ? `\n${work.map((l) => `- ${l}`).join('\n')}` : 'none saved'}
Clock times they put on their own tasks that fall inside these quiet hours: ${own.times.length ? `\n${own.times.map((l) => `- ${l}`).join('\n')}` : 'none'}

Do these quiet hours fit the hours this person most likely sleeps? Judge it the way a thoughtful person would, from what they said and their work hours together. Someone who works nights or overnight shifts, or who otherwise sleeps during the day, usually doesn't fit quiet hours of 10 PM to 8 AM: the app then stays silent while they're awake and rings while they sleep. An ordinary daytime schedule fits. When nothing they said or saved tells you anything about when they work or sleep, it fits: never guess at a problem.

Quiet hours don't have to start when work ends. People stay up after work, and how long is theirs to decide: someone who works until 11 PM and keeps quiet hours of 3 AM to 10 AM fits. Hours they set themselves are their own answer to when they sleep. Those don't fit only when what they said or their work hours put them at work, or plainly awake, during a good part of those hours, or when they said outright that they sleep at other times.

Quiet hours can also be wrong the other way: they can cover hours this person told you they are up and want to use. Someone who says they get up early, or that early mornings are when they get the most done, doesn't fit quiet hours that run until 8 AM: the app stays silent through the hours they called their best. Someone who says they do their best work late at night doesn't fit quiet hours that start at 10 PM. This counts only when they said it plainly. Liking mornings, or calling themselves a morning person or a night owl and nothing more, says nothing about which hours they want to use: that fits.

The clock times they put on their own tasks show when they are really up, and nothing more. They never make quiet hours wrong by themselves: one early flight is not a morning person, and a time alone changes nothing. They count only once the person has plainly said they want to use those hours.

If it doesn't fit, and what they said or their work hours make it reasonably clear which hours are wrong, suggest quiet hours that would fit. For sleep at other hours (for example, the stretch after a night shift ends), suggest hours that cover it. For hours they are up and want to use, keep the rest of their quiet hours as they are and move only the end that is wrong. Move it to the hour they named. When they named none, go by the clock times on their own tasks: their usual time there (one that repeats, or that several tasks share; ignore a one-off far from the rest), though never later than 6:00 AM for early mornings and never earlier than midnight for late nights. With no such time, 6:00 AM for early mornings and midnight for late nights. Otherwise leave the suggestion empty.

Separately: from what they said, do they have a job, shifts, classes or another commitment with regular hours, the kind of hours they could enter as a work schedule? Someone who mentions a job they go to or work from, shift work or school counts. Occasional gigs, chores, hobbies, caring for family at home, being retired, or saying nothing about it do not. Judge what they actually said; never guess.

Answer in JSON only: {"fits": true or false, "why": "one short sentence on what you went by", "suggest_start": "HH:MM" in 24-hour time or null, "suggest_end": "HH:MM" or null, "has_set_hours": true or false}`;

  const openai = lean(new OpenAI({ apiKey: secrets.get('OPENAI_API_KEY') }), { name: 'checkQuietHoursFit' });
  const completion = await openai.chat.completions.create({
    model: 'gpt-6-astra',
    messages: [
      { role: 'system', content: 'You help a reminder app respect when its users sleep. Always respond with valid JSON only.' },
      { role: 'user', content: prompt },
    ],
    response_format: { type: 'json_object' },
    reasoning_effort: 'low',
    max_completion_tokens: 3000,
  });
  const out = JSON.parse(completion.choices?.[0]?.message?.content || '{}');
  const fits = out?.fits !== false;
  const start = isHhmm(out?.suggest_start) ? String(out.suggest_start).padStart(5, '0') : null;
  const end = isHhmm(out?.suggest_end) ? String(out.suggest_end).padStart(5, '0') : null;
  const both = !fits && start && end && start !== end;
  const why = String(out?.why || '').trim().slice(0, 240);
  return { fits, why, start: both ? start : null, end: both ? end : null, hasSetHours: out?.has_set_hours === true };
}

// Offer "Add my work hours" (Places) at the end of the welcome chat or the
// catch-up (Anna, Nov 2 2026, "idea 1"): only when what they said has work or
// school hours in it and no work hours are saved yet.
const offerWorkHours = (verdict: any, work: string[]) => verdict?.hasSetHours === true && work.length === 0;

async function aiHandledRequest(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const me = await base44.auth.me();
    if (!me) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const body: any = await req.json().catch(() => ({}));

    // Self-test (owner only): judge a made-up about-you text against the
    // starting quiet hours and no work hours; nothing is read or saved.
    if (me.role === 'admin' && typeof body?.tryAbout === 'string') {
      // Optional: tryQuiet ("3:00 AM to 10:00 AM", hours they set themselves),
      // tryWork and tryTimes (lines worded as workLines and ownTimes word them).
      const tryQuiet = typeof body?.tryQuiet === 'string' && body.tryQuiet.trim() ? body.tryQuiet.trim() : '';
      const lines = (x: any) => (Array.isArray(x) ? x.map((l: any) => String(l).slice(0, 80)).slice(0, 8) : []);
      const v = await judge(body.tryAbout.trim(), tryQuiet || '10:00 PM to 8:00 AM', lines(body?.tryWork), { theirs: !!tryQuiet, times: lines(body?.tryTimes) });
      return Response.json({ ...v, offer_work_hours: offerWorkHours(v, []) });
    }

    const previewEmail = me.role === 'admin' && typeof body?.previewEmail === 'string' ? body.previewEmail.trim() : '';
    const user = previewEmail
      ? (await base44.asServiceRole.entities.User.filter({ email: previewEmail }))?.[0]
      : me;
    if (!user) return Response.json({ error: 'No such account' }, { status: 404 });

    const key = fitKey(user);
    const prev = user.quiet_hours_fit;
    // An answer from before FIT_VERSION is asked for again once, unless they
    // answered the popup for these same words and hours, or had their hours
    // moved: those stand. An answer to the popup for OTHER words settles
    // nothing (Dec 12 2026; the note at the top).
    const settled = !!prev && prev.key === key && typeof prev.fits === 'boolean'
      && (prev.v === FIT_VERSION || prev.answered_key === prev.key || !!prev.applied);
    if (!previewEmail && settled) return Response.json(prev);

    const aboutMe = String(user.about_me || '').trim();
    const work = await workLines(base44, user);
    const quietLine = user.quiet_hours_enabled === false
      ? 'turned off, so reminders can come at any hour'
      : `${clock(isHhmm(user.quiet_hours_start) ? user.quiet_hours_start : '22:00')} to ${clock(isHhmm(user.quiet_hours_end) ? user.quiet_hours_end : '08:00')}`;
    const own = {
      theirs: !startingHours(user),
      times: aboutMe ? await ownTimes(base44, user) : [],
    };
    const verdict = !aboutMe && work.length === 0
      ? { fits: true, why: '', start: null, end: null, hasSetHours: false }
      : await judge(aboutMe, quietLine, work, own);
    const offer_work_hours = offerWorkHours(verdict, work);

    // Still the starting hours, and a clear answer about when they sleep: use it.
    const untouched = user.quiet_hours_enabled !== false
      && (user.quiet_hours_start || '22:00') === '22:00' && (user.quiet_hours_end || '08:00') === '08:00';
    if (verdict.fits === false && verdict.start && verdict.end && untouched) {
      const nowIso = new Date().toISOString();
      const moved = { ...user, quiet_hours_enabled: true, quiet_hours_start: verdict.start, quiet_hours_end: verdict.end };
      const appliedFit = {
        key: fitKey(moved),
        v: FIT_VERSION,
        fits: true,
        start: null,
        end: null,
        at: nowIso,
        why: verdict.why || null,
        // told: the popup has shown them the change (QuietHoursReviewPrompt).
        applied: { from_start: '22:00', from_end: '08:00', start: verdict.start, end: verdict.end, at: nowIso, told: false },
        answered_key: null,
        offer_work_hours,
      };
      if (previewEmail) return Response.json({ ...appliedFit, wouldApply: true, quietLine, aboutMe, work, times: own.times });
      await base44.asServiceRole.entities.User.update(user.id, {
        quiet_hours_enabled: true,
        quiet_hours_start: verdict.start,
        quiet_hours_end: verdict.end,
        quiet_hours_fit: appliedFit,
      });
      // Reminders already booked inside the new hours come down, the same as a
      // change in Settings.
      try {
        await base44.functions.invoke('applyQuietHours', { quietStart: verdict.start, quietEnd: verdict.end });
      } catch (e) {
        console.error('[checkQuietHoursFit] applyQuietHours failed:', e);
      }
      console.log(`[checkQuietHoursFit] ${user.email}: quiet hours moved to ${verdict.start}-${verdict.end}`);
      return Response.json(appliedFit);
    }

    // Unsure: it doesn't fit, but there is no clear stretch of sleep to offer.
    // They are not asked on a guess (Oct 19 2026: Tabby, who set 3 AM to 10 AM
    // herself and works 12:30 to 9:30 PM, was asked whether her hours suited
    // her, with nothing to suggest). The owner's health check tells Anna
    // instead (cronRefillReminders, check 9).
    const unsure = verdict.fits === false && !(verdict.start && verdict.end);
    const fit = {
      key,
      v: FIT_VERSION,
      fits: unsure ? true : verdict.fits,
      unsure,
      why: verdict.why || null,
      start: verdict.start,
      end: verdict.end,
      at: new Date().toISOString(),
      // The key they last answered the popup for (QuietHoursReviewPrompt).
      answered_key: prev?.answered_key || null,
      offer_work_hours,
    };
    if (!previewEmail) await base44.asServiceRole.entities.User.update(user.id, { quiet_hours_fit: fit });
    return Response.json(previewEmail ? { ...fit, quietLine, aboutMe, work, times: own.times } : fit);
  } catch (error) {
    console.error('[checkQuietHoursFit] Error:', error);
    return Response.json({ error: String((error as any)?.message || error) }, { status: 500 });
  }
}

// Whose AI calls this request makes (shared/aiPerson.ts, Nov 24 2026).
export default aiServe(aiHandledRequest);
