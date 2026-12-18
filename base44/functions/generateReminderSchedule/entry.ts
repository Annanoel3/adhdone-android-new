// Re-saved Dec 17 2026 (night, and again after the first try: one thing each, ID in capitals) so the bundled shared/prepNote.ts and prepThings.ts are picked up: the prep ask names two or three things that fit the appointment, chosen by the parser beside prep_worthy and saved as Task.prep_things (shared/prepThings.ts; Anna: "Yes to fitted hints i guess"). Callers send prepThings beside prepWorthy and prepNote; a caller that only names the task has it read off the task.
// Re-saved Dec 17 2026 (night) so the bundled shared/prepNote.ts is picked up: the prep ask is the plain question now ("Anything to get ready or bring first?"), with no "fasting, papers" named for every appointment (Anna: "You dont fast for carmax").
// Dec 3 2026: FLIGHTS (shared/flight.ts). Anna: "maybe if someone has a flight on their calendar, they dont get the one hour before notification. Instead they get a 3 hour before notification", then, with it stated back: "Yes flights". An event the model reads as a flight the person is taking (shared/flightJudge.ts; the answer is kept on the task as is_flight and handed back as `is_flight`) gets "3 hours before" in place of "1 hour before" / "leave now", marked their_time so it goes out inside quiet hours too; no drive is measured for it. A connection (another flight of theirs is not over 3 hours before it leaves) keeps the hour before. Also: a place more than 10 hours' drive away gets no "leave now" (the plain hour before), and one farther than the 3-hour head start no longer says "head out now to get there on time" (bundled shared/travelLead.ts).
// Re-saved Nov 25 2026 (night) so the bundled shared/claudeAi.ts and shared/aiCost.ts are picked up: Claude for everyone is ready and held off until the app's disclosures name Anthropic (CLAUDE_JOBS_LIVE, CLAUDE_EVERYONE), and when the Claude credit runs out calls go straight to OpenAI (CREDITS GONE). Nothing else in this file changes.
// Re-saved Nov 15 2026 (evening) so the bundled shared/taskParsePrompt.ts, runTaskParse.ts and captureToTasks.ts are picked up: the parser says when a task IS making a phone call (calls_someone, call_person). No reminder is booked or worded differently because of it.
// Re-saved Nov 15 2026 (afternoon) so the bundled shared/taskParsePrompt.ts, runTaskParse.ts and captureToTasks.ts are picked up: the parser says when a task IS sending someone a text and who it's to (texts_someone, text_person). Nothing here reads either; no reminder's time or words change.
// Re-saved Nov 15 2026 so the bundled shared/leaveOrigin.ts, taskParsePrompt.ts, runTaskParse.ts and captureToTasks.ts are picked up: when an event's "leave now" is timed, the event before it is taken to last as long as it really does: its own end time, else its length in the phone's calendar, else the parser's estimate for that kind of event (Task.event_guess_minutes), else one hour as before (Anna: "Wish we could tell which events lasted an hour vs which ones last like 5 hours").
// Re-saved Nov 14 2026 (night) so the bundled shared/leaveOrigin.ts is picked up: an event's "leave now" is timed from the event before it, or from work, only when that ended no more than ONE hour earlier (it was two; Anna: "Seems like too long").
// Re-saved Nov 14 2026 (afternoon; once more after shared/nthWeekday.ts gained the same-day-each-month math, unused here) so the bundled shared/runTaskParse.ts, captureToTasks.ts and nthWeekday.ts are picked up: "the second Tuesday of every month" is read and saved as a monthly repeat on that weekday (Task.recurrence_nth_weekday).
// Re-saved Nov 14 2026 so the bundled shared/runTaskParse.ts and captureToTasks.ts are picked up: the parser no longer invents a "next step" for a chore and none is saved on a task (Anna: "Remove it").
// Re-saved Nov 12 2026 (night) so the bundled shared/reminderBrief.ts is picked up: r44, a chore is only brought up when there is time to finish it before their bedtime (laundry at 10:29 PM, an hour before quiet hours; Anna: "Too late to be suggesting this").
// Re-saved Nov 10 2026 so the bundled shared/taskParsePrompt.ts is picked up: a shared or pasted confirmation gets a short calendar-style title (no order numbers, order dates, hours or fine print), and a dated visit for care or tests is an event.
// Re-saved Nov 7 2026 (night) so the bundled shared/reminderBrief.ts is picked up: r43, store runs wait for daytime or early evening (after about 7 PM, the next day).
// Re-saved Nov 6 2026 (night) so the bundled shared/aiCost.ts is picked up: AI token counts per feature (counting only, nothing else changes).
// Re-saved Oct 21 2026 (noon) so the bundled shared/reminderTitle.ts is picked up: alarms at a time they set in the same minute ring in the order alarmOrder.ts judged (alarm_order), each one marked theirTime with the bell.
// Re-saved Oct 17 2026 so the bundled shared/reminderTitle.ts is picked up: the at-the-time words are written by gpt-6-astra (was gpt-6-luna).
// Re-saved Oct 13 2026 (night) so the bundled shared/captureToTasks.ts is picked up: a captured event's pushes carry an event's buttons (Snooze only), not a task's.
// LLM-powered reminder schedule generator.
// Takes a task title + scheduled date/time and returns an optimal reminder
// schedule based on ADHD research principles. The LLM determines how many
// reminders to send and when, relative to the scheduled time.

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import OpenAI from 'npm:openai';
import { lean } from '../../shared/aiCost.ts';
import { setAiPerson, aiServe } from '../../shared/aiPerson.ts';
import { getTravelLead } from '../../shared/travelLead.ts';
import { getHomeOrigin } from '../../shared/homeOrigin.ts';
import { leaveOriginFor, fromWords, calendarLengths } from '../../shared/leaveOrigin.ts';
import { atTimeWords } from '../../shared/reminderTitle.ts';
import { applyPrepToPlan, nightBeforeWords } from '../../shared/prepNote.ts';
import { FLIGHT_LEAD_MINUTES, FLIGHT_LABEL, flightWords, connectionWords, isConnection, flightSpan } from '../../shared/flight.ts';
import { judgeFlight } from '../../shared/flightJudge.ts';
// (Re-saved Oct 13 2026 after shared/captureToTasks.ts: the reminder at a task's own time saves the words schedulePush sent it with.)

const openai = lean(new OpenAI({
  apiKey: Deno.env.get('OPENAI_API_KEY')
}), { name: 'generateReminderSchedule' });

// ── Deterministic EVENT schedule ───────────────────────────────────────────
// Events get a fixed, reliable ladder — night before, an hour before, at the
// time. This works and is deliberately not LLM-decided.
//
// This used to also cover "appointment" and "payment", chosen by scanning the
// title against ~40 regexes (/\bvisit\b/, /\bcleaning\b/, /\bpay \w/ …). That
// meant "Visit Grandma" and "Spring cleaning the garage" were handed the
// dentist-appointment ladder — including "time to head out 🚗" an hour before
// an all-day task with no time on it. A word in a title is not what a task IS,
// so the only signal now is the real `classification` field. Everything that
// isn't an event falls through to day-only handling and smart nudges, which is
// where non-event reminders were always meant to live.

// An event with a day but no clock time ("Bike Night at COTA, October 12"):
// the 9 AM it hangs on is only an anchor, so there is no "1 hour before" and no
// "It's time" — on Oct 12 2026 Anna's phone rang "It's time — Attend Bike
// Night at COTA" at 9 AM for an evening event. The day before, then the
// morning of, worded for a day (Anna: "just a reminder, bike night is later
// today"). "Is today", not "later today": with no time known, it may not be.
function getDayOnlyEventSchedule(title) {
  const t = title.length > 40 ? title.slice(0, 37) + '...' : title;
  return [
    { days_before: 1, hour: 20, minute: 0, relative_minutes_before: null, label: 'night before',
      notification_title: `Heads up 🌙 ${t}`, notification_body: `Just a heads up: "${t}" is tomorrow.` },
    { days_before: 0, hour: 9, minute: 0, relative_minutes_before: null, label: 'morning of',
      notification_title: `📅 ${t}`, notification_body: `Just a reminder: "${t}" is today.` },
  ];
}

// `afternoonOrLater`: the event starts at noon or after in the owner's zone.
// Then the morning of gets a reminder too (9 AM, moved past quiet hours if
// need be), because the night before and "in about an hour" leave the whole
// day in between with nothing — Anna, Oct 13 2026, on a 5 PM Bike Night:
// "I should have gotten a reminder way earlier in the day reminding me it was
// happening today … now it's too late for me to decide to go." A morning
// event already has its hour-before in the morning.
// `flight` (shared/flight.ts; Anna, Dec 3 2026: "Yes flights"): the heads-up
// is 3 hours before the flight leaves, in place of the hour before or the
// drive-time "leave now", and it is marked their_time so every booking path
// sends it at that time even inside quiet hours (a 7 AM flight's at 4 AM).
function getEventSchedule(lead, afternoonOrLater, flight = false) {
  return [
    { days_before: 1, hour: 20, minute: 0, relative_minutes_before: null, label: 'night before' },
    ...(afternoonOrLater ? [{ days_before: 0, hour: 9, minute: 0, relative_minutes_before: null, label: 'morning of' }] : []),
    flight
      ? { days_before: null, hour: null, minute: null, relative_minutes_before: FLIGHT_LEAD_MINUTES, label: FLIGHT_LABEL, their_time: true }
      : { days_before: null, hour: null, minute: null, relative_minutes_before: lead ? lead.leadMinutes : 60, label: lead ? 'leave now' : '1 hour before' },
    { days_before: null, hour: null, minute: null, relative_minutes_before: 0, label: 'at the time' },
  ];
}

// The "leave now" wording. Only claims traffic was accounted for when Google
// actually returned a traffic-adjusted duration — otherwise it's a plain drive
// time and saying "with traffic" would be a lie. It's measured when the
// reminders are made, often a day ahead, from the traffic Google EXPECTS for
// that hour, so it never says "right now" (those words came from a Sep 13
// 2026 demo). Commute Watch re-checks it on live traffic for the last 3 hours
// and brings these words up to date before it goes (cronCommuteWatch, 3.).
// `lead.fromWords` names where the drive starts when it isn't home ("from
// work", from the event before it: shared/leaveOrigin.ts, Nov 4 2026).
function leaveNowBody(t, lead) {
  if (!lead) return `Time to head out for "${t}". 🚗`;
  const from = lead.fromWords ? ` ${lead.fromWords}` : ' away';
  // Farther than the 3-hour head start it rings at: leaving then is already
  // late, so it must not say "to get there on time" (shared/travelLead.ts).
  if (lead.pastHeadStart) return `"${t}" is about ${lead.driveMinutes} min${from}. Leave as soon as you can. 🚗`;
  return lead.inTraffic
    ? `"${t}" is about ${lead.driveMinutes} min${from} with expected traffic, so head out now to get there on time. 🚗`
    : `"${t}" is about ${lead.driveMinutes} min${from}, so head out now to get there on time. 🚗`;
}

// ── Events worth recording ─────────────────────────────────────────────────
// For someone whose phone can record notes (app build 36+, User.notes_can_record),
// an event where they'll be told things worth keeping — a doctor's visit, a
// meeting, a class — gets its night-before reminder turned into "anything you
// want to ask?" and its at-the-time one into "want notes?". The reminder page
// (TaskNotification) and the Notes page offer the buttons for these; they spot
// them by these labels, so keep the labels in step with NOTES_LABELS there.
const NOTES_LABELS = {
  'night before': 'night before · questions',
  'at the time': 'at the time · record notes',
};

// Judged by what the event is, never by words in its name. No answer in time,
// or any doubt, means the plain reminders.
async function notesWouldHelp(title, location) {
  try {
    const openai = lean(new OpenAI({ apiKey: Deno.env.get('OPENAI_API_KEY') }), { name: 'generateReminderSchedule' });
    // gpt-6-luna, the cheaper model: a yes/no on whether notes would help
    // (astra on Oct 17 2026). Anna, Oct 18 2026: "switch whatever wont be negatively affected to the cheaper one".
    const ask = openai.chat.completions.create({
      model: 'gpt-6-luna',
      reasoning_effort: 'low',
      response_format: { type: 'json_object' },
      max_completion_tokens: 2000,
      messages: [
        { role: 'system', content: 'You decide whether someone with ADHD would want to record an event on their calendar and get notes from it afterward. Answer with JSON only.' },
        { role: 'user', content: `Event: "${String(title).slice(0, 200)}"${location ? `, at ${String(location).slice(0, 200)}` : ''}.

Would they likely want a recording of this and notes from it? Yes when it's the kind of event where someone will tell them things they need to remember or act on afterward: instructions, information, decisions, plans or next steps. No when it's something they just attend, do or enjoy, where nothing said needs keeping. If you can't tell what the event is, answer no.

Return {"notes": true} or {"notes": false}.` },
      ],
    });
    // 6 seconds (was 4), so a slow answer still counts.
    const late = new Promise((resolve) => setTimeout(() => resolve(null), 6000));
    const res = await Promise.race([ask, late]);
    if (!res) return false;
    return JSON.parse(res.choices?.[0]?.message?.content || '{}')?.notes === true;
  } catch (e) {
    console.log('[generateReminderSchedule] notes check failed, plain reminders:', e?.message || e);
    return false;
  }
}

function notesText(label, title) {
  const t = title.length > 40 ? title.slice(0, 37) + '...' : title;
  // The words live in shared/prepNote.ts (nightBeforeWords), where the
  // prep ask merges with them for an appointment that has no prep note yet.
  if (label === 'night before') return nightBeforeWords(title, { questions: true });
  if (label === 'at the time') {
    return { title: `🎙️ ${t}`, body: `It's time for "${t}". Want notes from it? Tap here, then tap Record notes.` };
  }
  return null;
}

function getEventNotificationText(label, title, lead, whenToday) {
  const t = title.length > 40 ? title.slice(0, 37) + '...' : title;

  const templates = {
    // One source for the night-before words: shared/prepNote.ts.
    'night before': nightBeforeWords(title),
    // Early enough in the day to still plan around it (see getEventSchedule).
    'morning of': { title: `📅 ${t}`, body: whenToday ? `Just a reminder: "${t}" is today at ${whenToday}.` : `Just a reminder: "${t}" is today.` },
    // Without a measured drive time we can't claim it's time to leave — that's
    // the whole reason a blanket "head out now" an hour ahead was wrong.
    '1 hour before': { title: `⏰ ${t}`, body: `Almost time! Your "${t}" is in about an hour. Start wrapping up ✨` },
    'leave now': {
      title: `🚗 Time to leave — ${t}`,
      body: leaveNowBody(t, lead),
    },
    'at the time': { title: `🔔 ${t}`, body: `It's time — "${t}". You've got this! 💪` },
    // A flight's heads-up (shared/flight.ts).
    [FLIGHT_LABEL]: flightWords(title),
  };

  return templates[label] || { title: `🎉 ${t}`, body: `Reminder: ${t}` };
}

async function aiHandledRequest(req) {
  try {
    const base44 = createClientFromRequest(req);
    // No user-specific data is read here — this only turns a title + date into a
    // reminder plan. It must therefore also answer service-role calls from other
    // backend functions (captureText), which have no end-user session.
    let user = null;
    try { user = await base44.auth.me(); } catch { /* service-role call */ }
    if (!user && !req.headers.get('Authorization')) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bodyText = await req.text();
    const parsedBody = JSON.parse(bodyText);
    // Whose AI calls these are (shared/aiPerson.ts), when another function
    // asks for someone (no sign-in on the request): the owner it names.
    if (!user?.email) {
      const named = parsedBody?.ownerEmail || parsedBody?.notesCheck?.ownerEmail;
      if (typeof named === 'string' && named.trim()) setAiPerson(named);
    }
    // { atTimeWords: { task, atISO, timezone } }: a look at the words the one
    // reminder at a task's own time would get (shared/reminderTitle.ts, atTimeWords), without
    // booking anything. The real rewording happens in schedulePush. Only the
    // facts passed in are used, nothing is read. { words: null } means the
    // plain words would stay.
    if (parsedBody?.atTimeWords && typeof parsedBody.atTimeWords === 'object') {
      const w = parsedBody.atTimeWords;
      const words = await atTimeWords(w.task || {}, new Date(w.atISO).getTime(), w.timezone || user?.timezone || '');
      return Response.json({ words });
    }
    // { notesCheck: { title, location } }: the same "would notes help?" yes/no
    // the event reminders ask (notesWouldHelp), for an event with no date or
    // time yet, which gets no reminders to carry the answer (onTaskUpdate, on
    // create). Anna, Oct 20 2026: a meeting captured with no time never showed
    // Record notes ("Its not telling me to record notes anymore").
    if (parsedBody?.notesCheck && typeof parsedBody.notesCheck === 'object') {
      const n = parsedBody.notesCheck;
      return Response.json({ notes: await notesWouldHelp(String(n.title || ''), String(n.location || '')) });
    }
    const { title, scheduledDateISO, urgency, dayOnly, classification, deadlineStyle, timezone, location, homeOrigin, avoidTolls, reminderWish, canRecord, noClockTime, ownerEmail, taskId } = parsedBody;
    // Prep (shared/prepNote.ts, Nov 4 2026): an appointment-type event
    // (prep_worthy) with no prep note gets its night-before turned into the
    // ask; one with a note gets "Prep: <note>" on every reminder. Callers
    // pass both; one that only names the task has them read off it, so no
    // booking path can forget the note.
    // The task as saved, when it is read here (for prep below, and for
    // whether it is a flight): read once.
    let ownRead: any;
    let prepWorthy = parsedBody.prepWorthy === true;
    let prepNote = typeof parsedBody.prepNote === 'string' ? parsedBody.prepNote : '';
    // What the ask names for this kind of appointment (shared/prepThings.ts).
    let prepThings: unknown = parsedBody.prepThings;
    if (classification === 'event' && parsedBody.prepWorthy === undefined && parsedBody.prepNote === undefined && typeof taskId === 'string' && taskId) {
      try {
        const own = await base44.asServiceRole.entities.Task.get(taskId);
        ownRead = own || null;
        prepWorthy = own?.prep_worthy === true;
        prepNote = typeof own?.prep_note === 'string' ? own.prep_note : '';
        prepThings = own?.prep_things;
      } catch { /* a task not found yet: no prep */ }
    }
    const prepTask = { title, classification, prep_worthy: prepWorthy, prep_note: prepNote, prep_things: prepThings };
    // An event with a date and no clock time (a day-only capture, an all-day
    // calendar event): callers that know say so with dayOnly or noClockTime.
    const timelessEvent = classification === 'event' && (!!dayOnly || noClockTime === true);
    // Can this person's phone record notes? Service-role callers (calendar sync,
    // captures, the refill cron) say so for the task's owner.
    const ownerCanRecord = canRecord === true || user?.notes_can_record === true;
    // The user's own instruction about reminding ("the night before and the
    // morning of", "just once"). When there is one, the fixed ladders below are
    // skipped and the planner is told to obey it over every rule of its own.
    const wish = typeof reminderWish === 'string' ? reminderWish.trim().slice(0, 200) : '';
    // FLIGHTS (shared/flight.ts; Anna, Dec 3 2026). Only a timed event with no
    // reminder instruction of their own is asked about. The answer comes from
    // the caller (`isFlight`), else from the task (Task.is_flight, read once
    // and kept), else from the model now. No answer is not a yes: the plain
    // plan, and `is_flight` goes back null so nothing saves a guess.
    // A caller holding the task says what it says (`isFlight`: true, false,
    // or null for not read yet); one that only names the task has it read here.
    const flightAsked = classification === 'event' && !timelessEvent && !dayOnly && !wish;
    let isFlight = typeof parsedBody.isFlight === 'boolean' ? parsedBody.isFlight : null;
    if (flightAsked && isFlight === null && !('isFlight' in parsedBody) && typeof taskId === 'string' && taskId) {
      if (ownRead === undefined) {
        try { ownRead = (await base44.asServiceRole.entities.Task.get(taskId)) || null; } catch { ownRead = null; }
      }
      if (typeof ownRead?.is_flight === 'boolean') isFlight = ownRead.is_flight;
    }
    // Asked now, and answered while the place the drive starts from is looked
    // up below, so the plan is not held up by it.
    const flightAnswer = flightAsked && isFlight === null
      ? judgeFlight(title, location, user?.email || (typeof ownerEmail === 'string' ? ownerEmail.trim() : '') || '', 'generateReminderSchedule')
      : Promise.resolve(isFlight);
    // A task with a real place attached gets a travel-aware "leave now" instead
    // of a blanket hour: measured drive time from the user's home circle center
    // + cushion. Service-role callers (captureToTasks) have no session, so they
    // pass the origin explicitly — and the toll answer with it.
    const noTolls = user?.commute_avoid_tolls === true || avoidTolls === true;
    // Where the drive starts: home, unless they'll be at an event just before
    // this one or at work (shared/leaveOrigin.ts; Anna, Nov 4 2026). The
    // owner's own record decides: the signed-in user, or for a service-role
    // call the `ownerEmail` the caller names (`taskId` keeps the event itself
    // out of the "event before it" look).
    let from = null;
    let origin = getHomeOrigin(user) || homeOrigin || '';
    // (Not for a known flight: its heads-up is 3 hours before, no drive is measured.)
    if (location && !dayOnly && !timelessEvent && isFlight !== true) {
      let owner = user;
      if (!owner && typeof ownerEmail === 'string' && ownerEmail.trim()) {
        try { owner = (await base44.asServiceRole.entities.User.filter({ email: ownerEmail.trim() }))?.[0] || null; } catch { owner = null; }
      }
      if (owner) {
        from = await leaveOriginFor(base44, owner, { id: taskId || undefined, location, event_time: scheduledDateISO });
        if (from?.origin) origin = from.origin;
      }
    }
    isFlight = await flightAnswer;
    const flight = flightAsked && isFlight === true;
    // A CONNECTION keeps the hour before (shared/flight.ts): 3 hours before it
    // leaves, another flight of theirs is not over yet. Neither kind of flight
    // gets a drive-time "leave now".
    let connection = false;
    if (flight) {
      const who = user?.email || (typeof ownerEmail === 'string' ? ownerEmail.trim() : '');
      if (who) {
        try {
          const theirs = ((await base44.asServiceRole.entities.Task.filter({ notification_recipient_email: who, status: 'active', is_flight: true })) || [])
            .filter((o) => o && o.id !== taskId && !o.silenced);
          // How long each runs in their calendar, where the task itself does not say.
          const lengths = theirs.length ? await calendarLengths(base44, theirs) : {};
          connection = isConnection(new Date(scheduledDateISO).getTime(), theirs.map((o) => flightSpan(o, lengths[String(o.id)])));
        } catch { connection = false; }
      }
    }
    // Added less than 3 hours before it leaves: that moment has gone, so the
    // hour before, as it had before this rule (never nothing in between).
    const lateForThree = flight && new Date(scheduledDateISO).getTime() - FLIGHT_LEAD_MINUTES * 60 * 1000 <= Date.now() + 2 * 60 * 1000;
    const flightHour = flight && (connection || lateForThree);
    if (flight) console.log(`[generateReminderSchedule] "${title}" is a flight: ${connection ? 'a connection, the hour before' : lateForThree ? 'less than 3 hours away, the hour before' : '3 hours before'}`);
    let lead = dayOnly || timelessEvent || flight || from?.samePlace
      ? null
      : await getTravelLead(location || '', origin, scheduledDateISO, { avoidTolls: noTolls });
    if (lead) {
      lead = { ...lead, fromWords: fromWords(from) };
      console.log(`[generateReminderSchedule] Travel lead for "${title}" → ${lead.leadMinutes} min (${lead.driveMinutes} min drive${lead.inTraffic ? ', in traffic' : ''}${from && from.from !== 'home' ? `, ${lead.fromWords}` : ''})`);
    } else if (from?.samePlace) {
      console.log(`[generateReminderSchedule] "${title}" is where they already are (${from.from}); no drive, the hour before stays`);
    }
    // The server runs in UTC. Without the user's zone, a 2:21 PM Chicago task
    // was described to the LLM as "7:21 PM", so its absolute clock-time
    // reminders landed hours after the task instead of before it.
    const tz = timezone || undefined;
    // "on Friday" (happens that day) vs "by Friday" (deadline — work can start
    // earlier). Only meaningful for day-only tasks, and they behave differently:
    // 'on' = night-before + day-of only, 'by' = lead-up reminders in advance.
    const isDeadline = dayOnly && deadlineStyle === 'by';

    if (!title || !scheduledDateISO) {
      return Response.json({ error: 'title and scheduledDateISO required' }, { status: 400 });
    }

    const priority = urgency || 'medium';

    const scheduled = new Date(scheduledDateISO);
    const now = new Date();

    // Determine if this is a same-day task (scheduled date is today).
    // We compute this ourselves rather than trusting the LLM, since the LLM
    // often misclassifies past-today scheduled times as "tomorrow."
    // Everything below reasons in the USER's wall clock, not the server's.
    const localParts = (d) => {
      const p = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, hourCycle: 'h23',
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit',
      }).formatToParts(d);
      const get = (t) => p.find((x) => x.type === t)?.value;
      return { date: `${get('year')}-${get('month')}-${get('day')}`, hour: Number(get('hour')) };
    };
    const scheduledLocal = localParts(scheduled);
    const nowLocal = localParts(now);

    const isSameDay = scheduledLocal.date === nowLocal.date;
    const hoursRemainingToday = 23 - nowLocal.hour;

    // ── Events: fixed ladder, no LLM ──────────────────────────────────────
    // Driven only by the real classification (set by the parser / calendar
    // sync), never by words in the title. Keeping this deterministic also
    // prevents "2 months before" reminders for far-future events.
    if (timelessEvent && !wish) {
      const reminders = applyPrepToPlan(getDayOnlyEventSchedule(title), prepTask);
      console.log(`[generateReminderSchedule] Event with no clock time "${title}": night before + morning of`);
      return Response.json({ reminders });
    }
    if (classification === 'event' && !wish) {
      const schedule = getEventSchedule(lead, scheduledLocal.hour >= 12, flight && !flightHour);
      // The event's own clock time, as the owner reads it ("5:00 PM").
      const whenToday = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(scheduled);
      const notes = ownerCanRecord && !dayOnly ? await notesWouldHelp(title, location) : false;
      const reminders = schedule.map(r => {
        const text = (notes && notesText(r.label, title))
          // A flight that keeps the hour before (a connection, or added too
          // late for the 3 hours): in a flight's words.
          || (flightHour && r.label === '1 hour before' ? connectionWords(title) : getEventNotificationText(r.label, title, lead, whenToday));
        return {
          days_before: r.days_before,
          hour: r.hour,
          minute: r.minute,
          relative_minutes_before: r.relative_minutes_before,
          label: (notes && NOTES_LABELS[r.label]) || r.label,
          notification_title: text.title,
          notification_body: text.body,
          // Goes out at this time, quiet hours or not (a flight's heads-up).
          ...(r.their_time === true ? { their_time: true } : {}),
        };
      });
      const withPrepPlan = applyPrepToPlan(reminders, prepTask, { when: whenToday });
      console.log(`[generateReminderSchedule] Event schedule for "${title}" — ${reminders.length} reminders${notes ? ', worded for recording notes' : ''}${prepNote.trim() ? ', with the prep note' : prepWorthy ? ', the night before asks for prep' : ''}`);
      return Response.json({ reminders: withPrepPlan, is_flight: isFlight });
    }

    // ── Day-only tasks ("remind me to do X on [day]") ──────────────────────
    // One "heads up, due tomorrow" the night before, then hourly nudges on the
    // day of based on priority. No reminders fire in the days leading up.
    if (dayOnly && !isDeadline && !wish) {
      // Day-only tasks get ONE night-before heads-up. The day-of hourly nudges
      // are handled by cronSmartTaskNudge, which looks at ALL the user's due-today
      // day-only tasks and uses the LLM to pick ONE to surface at a time — instead
      // of each task independently firing its own hourly notifications (which
      // floods the notification tray and causes ADHD paralysis).
      const t = title.length > 40 ? title.slice(0, 37) + '...' : title;
      const reminders = [
        {
          days_before: 1, hour: 20, minute: 0, relative_minutes_before: null,
          label: 'night before',
          notification_title: `Heads up 🌙 ${t}`,
          notification_body: `Just a heads up — "${t}" is due tomorrow. You've got this! ✨`,
        },
      ];
      console.log(`[generateReminderSchedule] Day-only schedule for "${title}" (${priority}) — ${reminders.length} reminder (night-before only; day-of handled by smart cron)`);
      return Response.json({ reminders });
    }

    // ── Deadlines ("do X by [day]") ────────────────────────────────────────
    // Nothing is pre-booked for a deadline. "By Friday" and "today" are the
    // Smart Reminders planner's alone: it reads the deadline, the hours, the
    // urgency and the rest of the day every run, and decides when and how
    // often to bring it up. The fixed "day before / deadline day" safety net
    // that used to be booked here made the planner stand down ("the app
    // already has one booked") — Saturday Oct 10 2026, a 9 AM "Deadline day"
    // push for cat food was the morning's only word while an urgent call to
    // a vet that closed at noon got nothing until its hour-before push. The
    // rule (Anna): a time the person named ("at 5") is pre-booked; a deadline
    // ("by 5", "by Friday", "today") is not. A reminder wish still falls
    // through to the ladder below, as before.
    if (isDeadline && !wish) {
      console.log(`[generateReminderSchedule] Deadline "${title}" (${priority}): nothing pre-booked — the Smart Reminders planner owns it`);
      return Response.json({ reminders: [] });
    }

    // ── Deadlines with a clock time ("have it in by 5 PM") ────────────────
    // Same as a "by [day]" deadline: nothing pre-booked, the planner owns it.
    // "By 5" names when it must be done, not when to be reminded; the planner
    // sees the time left and picks the moment. (The "one hour before" push
    // that used to live here is gone for the same reason as above.)
    const isClockDeadline = !dayOnly && deadlineStyle === 'by' && classification !== 'event';
    if (isClockDeadline && !wish) {
      console.log(`[generateReminderSchedule] Clock deadline "${title}" (${priority}): nothing pre-booked — the Smart Reminders planner owns it`);
      return Response.json({ reminders: [] });
    }

    const humanTime = (d) => d.toLocaleString('en-US', {
      timeZone: tz,
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true
    });
    const scheduledStr = humanTime(scheduled);
    const nowStr = humanTime(now);

    const prompt = `You are an ADHD productivity expert helping someone with ADHD manage their task reminders.
${wish ? `
THE USER'S OWN REMINDER WISH: "${wish}"
This is their explicit instruction about how, when or how often to be reminded. It OVERRIDES every rule and principle below about how many reminders to make and when: build exactly what they asked for ("just once" = one reminder at the time; "the night before and the morning of" = those two; "don't bug me before noon" = nothing earlier than 12:00). Where the wish is silent, fall back to the rules below.
` : ''}
TASK TITLE: "${title}"
TASK PRIORITY: ${priority}
TASK CLASSIFICATION: ${classification || 'task'}
SCHEDULED FOR: ${scheduledStr}
CURRENT TIME: ${nowStr}
TASK TIMING: ${isSameDay ? 'SAME-DAY TASK — this task is scheduled for TODAY. The scheduled time may have already passed, but the task is still owed today. Generate reminders for the remaining hours of today using days_before: 0.' : 'FUTURE TASK — this task is scheduled for a future date. Use days_before to schedule advance reminders.'}
${isSameDay ? `HOURS REMAINING TODAY: ~${hoursRemainingToday} hours until end of day. Spread reminders across these remaining hours.` : ''}
${isDeadline ? `CRITICAL DEADLINE RULE: The user said this must be done BY ${scheduledStr} — that is a DEADLINE, not an appointment. There is NO clock time; the work can be done any time before the deadline, so reminders MUST start IN ADVANCE and build toward the due day.
- YOU decide how far ahead to start, based on how much actual work this specific task takes:
  * Quick one-step things (pay a bill, send an email, make a call, order something): start 1-2 days before.
  * Errands or things that need a trip, a form, or another person (DMV, doctor's office, mail something, get a signature): start 3-5 days before.
  * Multi-step or heavy tasks (taxes, a report, a big cleanout, applications, packing for a trip, anything with paperwork or research): start 1-2 weeks before — long tasks need runway.
- Use ABSOLUTE reminders only (days_before + hour, typically hour 9 or 18). NEVER use relative_minutes_before — there is no clock time to be relative to.
- ALWAYS include a reminder the day before (days_before: 1) and one on the due day (days_before: 0).
- Every reminder spends some of the person's patience; the priority says how much of it this task is worth. A low one gets little beyond the day before and the due day; an urgent one can be reminded on every day of the run-up. Escalate the tone as the deadline gets close.
- The body should reference how much time is LEFT ("you've got about a week", "this is due tomorrow") and, for bigger tasks, nudge toward a small first step.
` : ''}${isClockDeadline ? `CLOCK DEADLINE: the user said this must be done BY ${scheduledStr} — the work fits anywhere before that time. Every reminder goes before it, leaving enough time to actually do it; none at the deadline itself.
` : ''}${classification === 'event' ? 'CRITICAL EVENT RULE: This is an EVENT (a scheduled occurrence the user attends — meeting, concert, appointment, party, class, meetup). NEVER schedule a reminder AFTER the event start time. The event is over once it starts — a "coming up in an hour" reminder 4 hours after the event is useless and confusing. All reminders must fire BEFORE the scheduled time. If the event time has already passed, do NOT schedule any reminders at all.' : ''}

Based on ADHD research and behavioral psychology, determine the optimal reminder schedule for this specific task.

KEY ADHD REMINDER PRINCIPLES:
- People with ADHD struggle with executive function — they often forget things, so multiple reminders help for important tasks
- BUT too many reminders can create anxiety and overwhelm — find the right balance (usually 1-4 reminders)
- "Just-in-time" reminders work well for time-sensitive tasks (right before the task)
- A HEADS-UP BEFORE THE TIME IS NOT AUTOMATIC. Add one only when a person would actually want it: an appointment, a meeting or a call with someone else, something they have to leave the house for, or something that needs prep first (packing, defrosting, charging, getting dressed up). A routine pinned to a clock time — coffee at 9:30, pills at 10, a chore at 6 — gets exactly one reminder, at the time; a "coming up in an hour" for making coffee is noise, and so is one for anything that repeats on a schedule.
- Externalizing future thoughts reduces cognitive load — a well-timed reminder is like a "body double"
- People with ADHD benefit from reminders that create a gentle sense of urgency without overwhelming

FIRST, DETERMINE IF THIS IS A SAME-DAY TASK OR A FUTURE TASK:
- SAME-DAY: The scheduled date is TODAY — the same calendar date as the current time. This includes tasks where the scheduled time has ALREADY PASSED today (e.g. it was scheduled for 9 AM but it's now 5 PM — the task is still owed today!). Same-day tasks are things like "drink water", "take medication", "call the doctor", "pick up groceries", "eat lunch", "cancel subscription", "pay a bill today", "drink coffee", "exercise", "check email", "take a shower".
- FUTURE: The scheduled date is tomorrow or further out — appointments, deadlines, events on other days.

IMPORTANT: If the scheduled date is TODAY, even if the scheduled time has already passed, this is a SAME-DAY task. Do NOT push it to tomorrow. Generate reminders for the remaining hours of today.

=== SAME-DAY TASKS (scheduled for today) ===
For same-day tasks, do NOT use days_before. Spread reminders across the REMAINING hours of today using ABSOLUTE times with days_before: 0 and specific hours, OR use RELATIVE reminders tied to the scheduled time.

ADHD PRINCIPLE FOR SAME-DAY TASKS: People with ADHD lose track of time during the day. They need reminders spread across the day at different intervals — not just one at 9 AM. A reminder at 9 AM does NOT guarantee the task gets done by 5 PM. Spread reminders across morning, afternoon, and evening to maximize the chance of actually completing the task.

SAME-DAY REMINDER SPACING BY PRIORITY:
- URGENT (same-day): 3-4 reminders spread across the day. E.g. if it's 10 AM now: one soon (e.g. 11 AM), one midday (1 PM), one afternoon (4 PM), one evening (6 PM). Use ABSOLUTE times with days_before: 0.
- HIGH (same-day): 2-3 reminders spread across the day. E.g. one soon, one midday, one evening.
- MEDIUM (same-day): 1-2 reminders. One at a well-chosen time, and optionally a second later in the day.
- LOW (same-day): Exactly 1 reminder at a single well-chosen time later today.

SAME-DAY TASK TYPE EXAMPLES:
- SELF-CARE (drink water, take medication, exercise, shower, eat lunch): Spread 2-3 reminders across the day — these are easy to forget during a busy day.
- QUICK ACTIONS (cancel subscription, call someone, send email, pay bill): 1-2 reminders; people often intend to do it "later" and forget.
- PICKUP / DELIVERY (pick up groceries, fetch package): 1-2 reminders, one ahead of time and one just-in-time.
- URGENT SAME-DAY (pay bill due today, call before closing): 3-4 reminders spread across remaining hours.

=== FUTURE TASKS (scheduled for tomorrow or later) ===

PRIORITY-BASED REMINDER PERSISTENCE (for future tasks):
- URGENT: 3-4 reminders spread across multiple days. Start further in advance (e.g. 3 days before) and escalate closer to the event. Include a just-in-time reminder.
- HIGH: 2-3 reminders. Start 1-2 days in advance, include a day-of morning reminder, and a just-in-time reminder.
- MEDIUM: 1-2 reminders (day-of morning and/or just-in-time).
- LOW: Exactly 1 reminder, well-timed shortly before the event.

FUTURE TASK TYPE GUIDELINES:
- DEADLINES (submissions, reports): 3 days before, 1 day before, morning of
- ROUTINE / HABIT: 1-2 reminders at the right time
- ONE-TIME SIMPLE (pickup, delivery, call): 1-2 reminders before the task time
- TIME-SENSITIVE / PERISHABLE: 2-3 reminders within a few hours of the task
- GENERAL: Use your judgment based on the task nature and priority

NOTE: Calendar events are handled by a separate deterministic system — you do not need to handle those. Everything else reaching you is a task, a deadline, or a one-time action, including things like appointments and bills.

GENERAL RULES:
- Always include at least 1 reminder
- Never schedule more than 4 reminders (overwhelming)
- Scale reminder count by priority: URGENT=3-4, HIGH=2-3, MEDIUM=1-2, LOW=1
- For "morning" = 9 (hour 9), "afternoon" = 13 (hour 13, 1 PM), "evening" = 18 (hour 18, 6 PM)
- CRITICAL: Only include reminders that would fire AFTER the current time (${nowStr}). If a reminder time would already be in the past, skip it or move it later.
- For same-day tasks: if it's already past morning, start reminders from the next available hour — don't schedule a 9 AM reminder at 2 PM.

Return a JSON object with a "reminders" array. Each reminder is either ABSOLUTE (tied to a specific clock time on a specific day) or RELATIVE (tied to the event time itself).

ABSOLUTE reminders use days_before + hour + minute:
- "days_before": integer (0 = day of the event, 1 = day before, 2 = two days before, etc.)
- "hour": integer (0-23, 24-hour format: 9 = 9 AM, 13 = 1 PM, 18 = 6 PM)
- "minute": integer (0-59)
- "relative_minutes_before": null

RELATIVE reminders use relative_minutes_before (minutes before the event time):
- "relative_minutes_before": integer (e.g. 60 = 1 hour before, 30 = 30 min before, 120 = 2 hours before)
- "days_before": null, "hour": null, "minute": null
- Use this for "1 hour before", "30 minutes before", etc. — NO math needed, just the number of minutes.

WORKED EXAMPLE — FUTURE TASK: If the event is at 1:00 PM on July 31:
- "2 days before at 9 AM" → ABSOLUTE: { days_before: 2, hour: 9, minute: 0, relative_minutes_before: null, label: "2 days before" }
- "1 day before at 9 AM" → ABSOLUTE: { days_before: 1, hour: 9, minute: 0, relative_minutes_before: null, label: "1 day before" }
- "morning of at 9 AM" → ABSOLUTE: { days_before: 0, hour: 9, minute: 0, relative_minutes_before: null, label: "morning of" }
- "1 hour before" → RELATIVE: { days_before: null, hour: null, minute: null, relative_minutes_before: 60, label: "1 hour before" }
- "evening at 6 PM" → ABSOLUTE: { days_before: 0, hour: 18, minute: 0, relative_minutes_before: null, label: "evening" }

WORKED EXAMPLE — SAME-DAY TASK: If the task is "Drink water" scheduled for today at 9 AM, and current time is 10 AM:
- "mid-morning" → ABSOLUTE: { days_before: 0, hour: 11, minute: 0, relative_minutes_before: null, label: "mid-morning nudge" }
- "midday" → ABSOLUTE: { days_before: 0, hour: 13, minute: 0, relative_minutes_before: null, label: "midday reminder" }
- "afternoon" → ABSOLUTE: { days_before: 0, hour: 16, minute: 0, relative_minutes_before: null, label: "afternoon reminder" }
- "evening" → ABSOLUTE: { days_before: 0, hour: 18, minute: 0, relative_minutes_before: null, label: "evening nudge" }
All with days_before: 0 because it's today.

RULES:
- For clock-time reminders (morning, afternoon, evening, X days before at Y AM): use ABSOLUTE
- For "N minutes/hours before" reminders: use RELATIVE with just the number of minutes
${lead
  ? `- TRAVEL: this task happens at a place that is a measured ${lead.driveMinutes} minute drive ${lead.fromWords || "from the user's home"}${lead.inTraffic ? ", measured against the traffic predicted for that time of day (you MAY say 'with expected traffic', but never 'right now': it is a forecast made ahead of time)" : " (free-flow estimate — do NOT mention traffic)"}. The "leave now" reminder is ${lead.leadMinutes} minutes before — use exactly that number, and do NOT add any other "time to head out" reminder.`
  : `- TRAVEL: no location is known for this task, so NEVER tell the user to leave or head out. Say "coming up" / "start wrapping up" instead.`}
- Only include reminders that would fire AFTER the current time (${nowStr})

NOTIFICATION TEXT:
For each reminder, also write a personalized, friendly notification title and body.
TONE: Warm, supportive, and encouraging — like a friend giving a gentle nudge. Never cold, dry, or demanding. Match the ADHD-friendly vibe of the app.
- notification_title: Short (2-6 words), warm, include a relevant emoji. Use the task name or a friendly reference.
  - EMOJI = ONLY WHAT THE WORDS SAY. Never guess what a name refers to: "feed Tabitha" could be a cat, a baby, or a sourdough starter — a wrong guess (🐱) feels like the app isn't listening. If the task's subject is a proper name or otherwise ambiguous, use a neutral emoji (📌 ⏰ ✨ 🔔) instead of a species, gender, or object emoji.
- notification_body: Supportive and encouraging. ALWAYS say which task it is in the body itself (by its name, or plainly enough that there is no doubt): the body is the line people read, and the spoken alarm reads ONLY the body out loud, so a body that never names the task tells them nothing. Reference the RELATIVE timing (e.g. "due today", "coming up in 2 days", "in about an hour") — do NOT mention the specific calendar date.
  - For advance reminders (future task, days before): be gentle and anticipatory ("Heads up!", "Don't forget", "Just a nudge")
  - For same-day reminders: be motivating and confident, as a supportive friend ("You got this!", "Hey, don't forget to...", "Quick nudge — time to...")
  - For just-in-time reminders: be action-oriented ("Time to head out!", "Almost time!")
Examples:
  - notification_title: "Carmax payment 💰" / notification_body: "This is your morning reminder — your CarMax payment is due today. You got this! 💧"
  - notification_title: "Therapist appointment 🏥" / notification_body: "Your therapist appointment is coming up in about an hour. Time to head out! 🚗"
  - notification_title: "Register microchips 🔬" / notification_body: "Heads up! You need to register those microchips today. You've got this! 💪"`;

    const schemaInstruction = `\n\nReturn ONLY valid JSON with this shape:
{
  "reminders": [
    {
      "days_before": number|null,
      "hour": number|null,
      "minute": number|null,
      "relative_minutes_before": number|null,
      "label": "string",
      "notification_title": "string",
      "notification_body": "string"
    }
  ]
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-6-astra',
      messages: [
        { role: 'system', content: 'You are an ADHD productivity expert. Always respond with valid JSON only.' },
        { role: 'user', content: prompt + schemaInstruction }
      ],
      response_format: { type: 'json_object' },
      reasoning_effort: 'medium',
      max_completion_tokens: 6000
    });

    const result = JSON.parse(completion.choices[0].message.content);

    let reminders = (result.reminders || []).map(r => ({
      days_before: r.days_before != null ? Number(r.days_before) : null,
      hour: r.hour != null ? Number(r.hour) : null,
      minute: r.minute != null ? Number(r.minute) : null,
      relative_minutes_before: r.relative_minutes_before != null ? Number(r.relative_minutes_before) : null,
      label: r.label,
      notification_title: r.notification_title || title,
      notification_body: r.notification_body || title,
    }));

    // Deadlines have no clock time, so a "45 minutes before" reminder is
    // meaningless — convert/drop anything relative and guarantee a day-before
    // heads-up so a deadline can never sneak up silently.
    if (isDeadline) {
      const t = title.length > 40 ? title.slice(0, 37) + '...' : title;
      reminders = reminders.filter(r => r.relative_minutes_before == null);
      if (!reminders.some(r => r.days_before === 1)) {
        reminders.push({
          days_before: 1, hour: 18, minute: 0, relative_minutes_before: null,
          label: 'day before deadline',
          notification_title: `Due tomorrow ⏳ ${t}`,
          notification_body: `Heads up — "${t}" needs to be done by tomorrow. Even a small start counts. ✨`,
        });
      }
      if (!reminders.some(r => r.days_before === 0)) {
        reminders.push({
          days_before: 0, hour: 9, minute: 0, relative_minutes_before: null,
          label: 'deadline day',
          notification_title: `Deadline day 🔔 ${t}`,
          notification_body: `Today's the deadline for "${t}". You've got this! 💪`,
        });
      }
    }

    // ── Time-specific tasks: nothing fires after the scheduled time ─────────
    // A task set for a specific clock time (not day-only) should only be
    // nudged BEFORE it happens. Reminders after the fact are noise — the
    // overdue system handles what happens once the time has passed.
    // Guarantee the two that actually matter: 1 hour before, and at the time.
    if (!dayOnly && !timelessEvent) {
      const t = title.length > 40 ? title.slice(0, 37) + '...' : title;
      const fireTime = (r) => {
        if (r.relative_minutes_before != null) {
          return new Date(scheduled.getTime() - r.relative_minutes_before * 60000);
        }
        // Absolute hour/minute are the USER's wall clock — resolve them in the
        // user's zone, otherwise a 7 PM reminder is compared as 7 PM UTC.
        const dayISO = localParts(new Date(scheduled.getTime() - (r.days_before || 0) * 86400000)).date;
        const hh = String(r.hour ?? 9).padStart(2, '0');
        const mm = String(r.minute ?? 0).padStart(2, '0');
        const naive = new Date(`${dayISO}T${hh}:${mm}:00Z`);
        const offsetMs = new Date(naive.toLocaleString('en-US', { timeZone: tz }))
          .getTime() - new Date(naive.toLocaleString('en-US', { timeZone: 'UTC' })).getTime();
        return new Date(naive.getTime() - offsetMs);
      };

      const before = reminders.length;
      reminders = reminders.filter(r => fireTime(r) <= scheduled);
      if (reminders.length < before) {
        console.log(`[generateReminderSchedule] Dropped ${before - reminders.length} reminder(s) scheduled after the task time`);
      }

      // The lead reminder: drive time + cushion when we know where this
      // happens. When we don't, there is no automatic heads-up any more — the
      // LLM decides whether this task deserves one (an appointment does, coffee
      // at 9:30 doesn't). Only the at-time reminder is guaranteed.
      const leadMinutes = lead ? lead.leadMinutes : 60;
      const hasLead = reminders.some(r => r.relative_minutes_before === leadMinutes);
      const hasAtTime = reminders.some(r => r.relative_minutes_before === 0);

      if (lead && !hasLead && new Date(scheduled.getTime() - leadMinutes * 60000) > now) {
        reminders.push({
          days_before: null, hour: null, minute: null, relative_minutes_before: leadMinutes,
          label: lead ? 'leave now' : '1 hour before',
          notification_title: lead ? `🚗 Time to leave — ${t}` : `⏰ ${t}`,
          notification_body: lead
            ? leaveNowBody(t, lead)
            : `Coming up in about an hour: "${t}". Time to start wrapping up! ✨`,
        });
      }
      // A clock deadline ("by 5") gets nothing AT the deadline — too late then.
      if (!hasAtTime && scheduled > now && !isClockDeadline) {
        reminders.push({
          days_before: null, hour: null, minute: null, relative_minutes_before: 0,
          label: 'at the time',
          notification_title: `🔔 ${t}`,
          notification_body: `It's time — "${t}". You've got this! 💪`,
        });
      }
    }

    // Safety cap for events: never schedule a reminder more than 1 day before.
    // The LLM sometimes generates "60 days before" reminders for far-future
    // events, which fires immediately and is completely useless.
    if (classification === 'event') {
      const maxAdvanceMinutes = 24 * 60; // 1 day
      const before = reminders.length;
      reminders = reminders.filter(r => {
        if (r.relative_minutes_before != null) return r.relative_minutes_before <= maxAdvanceMinutes;
        if (r.days_before != null && r.days_before > 1) return false;
        return true;
      });
      if (reminders.length < before) {
        console.log(`[generateReminderSchedule] Dropped ${before - reminders.length} event reminder(s) more than 1 day before`);
      }
    }

    // A timed event's "It's time" rings one minute before the start (Anna, Oct
    // 29 2026: "The 'it's time!' notification and alarm should be changed to
    // ring exactly one minute before an event"). Tasks keep their own minute.
    if (classification === 'event' && !timelessEvent) {
      reminders = reminders.map((r) => (r.relative_minutes_before === 0 ? { ...r, relative_minutes_before: 1 } : r));
    }

    // An event planned from the user's own reminder wish gets its prep the
    // same way as the fixed ladder.
    if (classification === 'event') reminders = applyPrepToPlan(reminders, prepTask);

    console.log(`[generateReminderSchedule] Generated ${reminders.length} reminders for "${title}"`);

    return Response.json({ reminders });
  } catch (error) {
    console.error('[generateReminderSchedule] Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

// Whose AI calls this request makes (shared/aiPerson.ts, Nov 24 2026).
export default aiServe(aiHandledRequest);
// Redeployed Nov 4 2026: shared/reminderTitle.ts lets the iPhone app ring (phoneCanRing).

// Redeployed Nov 5 2026: the parser now judges goes_somewhere (shared/runTaskParse.ts).

// Redeployed Nov 5 2026 (evening): shared/reminderTitle.ts tells the reminder-words model the task's corrected name beats the words it was first typed with.

// Re-saved Nov 12 2026: shared/reminderTitle.ts (the alarm of their own young child's birthday has no "Write a text" button; birthday_no_text).
