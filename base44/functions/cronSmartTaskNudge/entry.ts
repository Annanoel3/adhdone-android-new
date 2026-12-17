// Dec 17 2026 (afternoon): brief r53 is LIVE (shared/reminderBrief.ts; Anna's doc updated to match). Three sentences added after "What truly cannot wait still goes at its time.": the same thing put off again and again is about that thing, not a reason to go quiet about the rest of their day, and something written down today for today gets its first mention at its own good moment without waiting behind another task's come-back. Anna: "if you would have put it into the 1:10 p.m. gap, make it so that the app would have" (a task she added at 12:10 PM for today first rang at 2:29 PM, behind a daily reminder she had put off three times). Tried first as a candidate on owner replays of 12:49 PM and 12:10 PM on her own account. Same day: LAST LOOK gives a Later break the same one-minute grace as the check before it (see goneStale).
// Dec 15 2026 (night): brief r52 (shared/reminderBrief.ts; Anna's doc updated to match). One line added to "Things a reminder never does": "Call itself the last reminder, a last call or the final one. You look again after every reminder and may well send another, so you can't promise that." Her phone, that night: "Last call before bed: scoop the litter box." at 10:29 PM, Later, and another alarm about it at 10:59 PM. Tried first as a candidate on two owner replays of that evening. Nothing else in this file changed.
// Dec 12 2026: brief r51 (shared/reminderBrief.ts; Anna's doc updated to match). One sentence added to "What they told you about themselves is a schedule too": "When they said when they are at their best, put the things that take real effort there when the day allows." Anna: "Yes to both things. Just fix it....". No code change here: re-saved so it bundles the new text, and every plan made under r50 is made again on its next run.
// Dec 9 2026: WHAT THEY TAKE OFF A TASK NO LONGER HOLDS (shared/tookBack.ts). Anna: "I originally noted that the payment had to be done in person, but then I deleted that. But I've been getting notifications saying that I need to go in person to pay it." A task's line now says what they have since taken off it by hand (Task.took_back, written by onTaskUpdate), so a fact from their first words, or from the planner's own earlier reminders, is not said again. One fact on the line; the brief is unchanged.
// Dec 1 2026 (night): ONE TASK PER REMINDER (ONE_TASK_LIVE). Anna: "When an alarm combines 2 tasks and a user presses done, it seems like it just checks a random one off. ... either we need to find another solution, or we need to stop combining tasks", then, shown the two ways it could go: "Stop combining". What it was: a Smart Reminder that named two tasks was tied to one of them (the first the planner listed), so Done and Later answered for that one alone and the other was never told anything. On Dec 1 eight two-pill alarms rang on her phone, three tied to one task and five to the other, with the same kind of words; Done at 9:39 PM finished one and left the other open. Now the planner is told, as the app's rule that comes first, that a reminder is about exactly one task; the answer format asks for one task; and an answer that still names several goes out for one of them alone in the app's plain words (shared/oneTask.ts, getReminderContent), the rest noted as held back for ten minutes. The weekly roundup of parked tasks still lists several (it has no Done). The brief is unchanged (her doc, word for word), no version bump. An owner replay can leave the rule out with { "one_task": false } to compare.
// Nov 30 2026: RIGHT THEN (shared/rightThen.ts, RIGHT_THEN_LIVE). Anna: "if someone says later to a task that they put a certain time on, later probably means like in 5 minutes"; "if somebody's on normal notifications, we should assume that if they haven't checked it off ... later is just not checking it off"; and "it would be even better if smart reminders could read the actual task and determine if it's one of those last minute things". Each run, per person (rightThenPass): a task with a time they set coming up in the next six hours is read once by the model (right then, or any time around then) and the answer kept on it (Task.right_then); and for a right-then task that reaches them as regular notifications, two come-backs are booked just before its time, 5 minutes after it and 10 after that, cancelled like any of its reminders when it is checked off. Events, birthdays, steps and rhythms are never part of it. Someone on alarms gets theirs by pressing Later (cancelTaskNotifications). helping_preview lists where each such task stands under right_then. The brief is unchanged. Later that day, Anna: "its possible that a user told someone they would call at 10. If that was the case, 5 min later would be good. Idk if we can tell the difference between a phone call like that and a phone call that can wait an hour": the instructions (rightThenPrompt) now say how to read a phone call. A call to a person at an exact time is right then unless the words show the time is loose; a call to a place that stays open is not, unless a time was arranged or it is about to close.
// Nov 29 2026: DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts; REMINDED_DAYS_LIVE, STILL_WANT_LIVE). Anna: "Yes on the fix for a billion notifications ... on day 3, it becomes one reminder a day until day 7 when it asks if they still want it. Make sure this doesnt accidentally apply to something someone wanted to do long term. .. on day 7, it can ask to go to back burner"; "Marked urgent makes sense. Id want someone to have something urgent in their face"; "High should be treated differently too. On day 3, high priority turns into 2 reminders a day and on day 7 they get asked if its still high priority. If they say yes, continue with 2 a day. If they say no, go down to 1 a day or ask them to put on back burner."; and "Idk if pressing later or snooze should bring things back on normal reminders. I actually think it should maybe always follow the rules we just set until the task is checked off or put on the back burner.. or deleted." Per task: Smart Reminders about it on 2 of their days and still not done (whatever was pressed on them) = at most ONE Smart Reminder about it a day from then on, TWO for a high-priority task, checked when planning and again right before a send, and the planner is told (a fact on the task's line; the brief is unchanged, no version bump). Six such days behind it, one of that day's goes out as a question instead, a regular notification with two buttons: "Is this still high priority?" Yes / No for a high-priority task (No = medium priority and one a day, with the Back Burner offered), "Still want to do this?" Keep reminding me / Back Burner for any other. Asked once per task, and only on a phone whose app can answer it (User.still_want_ready; the stillWant function records the answer). It stays that way until the task is done, parked or deleted; an edit or a step checked off starts the count over; Later, a snooze or any other press does not. Left alone entirely: urgent tasks, repeating tasks, goal steps, tasks with their own reminder wish, and any task while its date is ahead or today. Times they set, rhythms, snoozes they pick, events and birthdays are not Smart Reminders and are untouched. An owner replay can leave it out with { "reminded_rule": false } and try it with { "reminded_days": { "<task id>": ["YYYY-MM-DD", ...] } }; helping_preview lists each task's count.
// Nov 27 2026 (midday): ANNA'S RULE ON COMBINING (MEDS_APART_LIVE). Anna: "You already know meds shouldnt be bundled with chores. We have had this conversation in the past" (on Claude, her own planner had put vitamins and the litter box in one reminder, and three tasks in one before bed). Her rule, said as her rule in the planner's facts like her rule on waiting: medication, pills and vitamins included, never goes in the same reminder as a chore; only things that truly go together are combined, very different things never, three in one should be rare. The brief is unchanged, no version bump. An owner replay can leave it out with { "meds_rule": false } to compare.
// Nov 27 2026: PUSHES BACK. A phone that signed itself up for pushes again (its background check, OneSignal "subscribed") ends the day's rest that followed a "not subscribed" answer, without waiting for an app open.
// Nov 25 2026 (night): A DAILY CEILING AFTER THREE DAYS AWAY (shared/awayCeiling.ts). Anna: "Fix", to "I can add a daily ceiling for people who haven't opened the app in a few days. That would cut reminders" (one person, away since Nov 19, had 11 Smart Reminders and 5 other notifications that day). No sign of them for 3 days (the week-away pause's signs) = at most 6 Smart Reminders in their day, checked before planning and right before each send, and the planner is told how many are left (AWAY N DAYS, a fact line; the brief is unchanged, no version bump). Times they set, events, birthdays, the week-away heads-up and pause, and how anything rings are untouched. Later that night: ONE A DAY FOR SOMEONE NOT BACK SINCE THEIR FIRST DAY (same file) and THE LAST 7 DAYS (WEEK_LINE_LIVE); the bundled shared/claudeAi.ts holds Claude for everyone off (CLAUDE_JOBS_LIVE, CLAUDE_EVERYONE) and goes straight to OpenAI once the Claude credit runs out (CREDITS GONE).
// Nov 22 2026 (3 PM), three things Anna asked for. (1) WAITING, as she then worked it through on a real pile-up: "For anyone who has tasks that piled up, give them one of each reminder today. UNLESS its something that can be saved for tomorrow", and of a gift-planning task for a holiday still weeks away, "could have waited quite a while". So "not more than a day" is no longer flat: what a thing's own nature gives room may wait for a moment that suits it, and on a pile-up each task gets ONE reminder that day, the ones that matter most first, unless it can honestly be saved for tomorrow (TASKS WITH NO DATE and the list under it). (2) SPOKEN ALARMS: "the most recent alarm I got was wayyy to many words. For those that have the speaking alarm noise, long ass sentences are really annoying" (hers had run to 38 words, read aloud). Someone whose alarm sound is the one that speaks (User.alarm_sound_url 'speak:') now has that said to the planner, with her rule: one short sentence (THEIR ALARMS ARE READ OUT LOUD). (3) COST: "Cheaper smart reminders is fine so long as it doesnt get dumber". The call goes out through lean() (shared/aiCost.ts) like every other feature's: the brief is marked as the part to reuse, so the rest of each look is no longer billed as a cache write (a quarter more than plain). The words sent are the same, so are the answers; if OpenAI ever refuses the marking, the call is sent exactly as before. The brief is unchanged, no version bump.
// Nov 22 2026 (afternoon): the other half of Anna's rule on waiting, the part that comes before a day is lost. Her words: "There are a lot of medium tasks without a date that the user wanted to get done that day. I dont think we can afford to wait on anything medium and above for more than a day. But it really should depend on the smart reminders being SMART and reading the task to determine if it sounds like something that can wait or not." Said once under OPEN TASKS whenever a task there has no date (TASKS WITH NO DATE): what plainly is meant for today or soon gets its reminder today; only what its own words show can wait may wait, and never more than a day unless low priority. No examples in it: reading the task is the planner's job. The brief is unchanged, no version bump.
// Nov 22 2026 (midday): Anna's rule on waiting, in her words: "nothing should be deferred multiple days unless it is low priority" (she had read that the planner's own note said "three deferred days make this a priority"). The NO DATE AND STILL WAITING list now says it (WAITED_RULE_LIVE below): a task there that is not low priority gets its reminder today. Her rule, said as a rule, the same way as her put-off rule; the brief is unchanged, no version bump.
// Re-saved Nov 22 2026 so the bundled shared/testBudget.ts is picked up: an owner look that asks the model is counted at 14 cents against the daily test cap (it was 9; the 5 looks that tried the change below came to 13.8 cents each on Anna's account). Nothing a person gets changes.
// Nov 22 2026: a task with no date that the planner held back day after day is told so on its line (WAITED_LINE_LIVE below). Anna, Nov 21 2026, on the daily read of everyone's reminders ("Skipped chores are still happening": her laundry had nothing for 4 days, 11 of 22 owed tasks got nothing on Nov 20; one task got 6 Smart Reminders that day): "Fix......". Until now a task's line only said when it was last brought up; that the planner had left it for "tomorrow" on each of the days since was on the line at the day's first look and gone after it, and a task never brought up at all had no line saying so. Two facts on the task's line and the same tasks in one short list under OPEN TASKS ("NO DATE AND STILL WAITING"), no instruction; the brief is unchanged, no version bump. Live since about 1 AM CST Nov 22. Off (the switch), nothing the planner is shown changes by a character; an owner replay with candidate: true shows the facts either way.
// Nov 20 2026: owner-run looks that ask the model (a preview, a replay that is not dry, "re-plan now") ask the daily cap on test spending first (shared/testBudget.ts; Anna: "Cap it"), and a plain preview is owner only like the other owner tools (it hands back a person's whole plan and it costs a model call; until now anyone who could call the function could ask for one). Scheduled runs and the re-plan after someone changes a task never go through either check.
// Nov 19 2026: Anna's put-off rule (a task put off 3 or more times stops getting the same reminder) is measured against the last few reminders, not the whole week, so a task can't run out of times of day and go silent (her laundry did: nothing after Tue Nov 17 10:29 AM). One fact line; the brief is unchanged, no version bump.
// Nov 18 2026 (evening): the planner is told how a person's reminders reach them. On regular notifications nothing is ever reported back, and every reminder read "sent; they have not opened the app since", which the planner took for nobody looking and held back (a daily task due that day got nothing by 7 PM; Anna: "everyone with normal notifications has been having a REALLY DUMB smart reminder experience"). New fact line HOW REMINDERS REACH THEM for anyone on regular notifications (onPlainNotifications), and each such reminder reads "sent as a regular notification". How to read the silence (Anna, same evening: "it should assume the user sees every notification and is just pressing later until it gets done"): the line says to read each one the way Later on an alarm is read, seen and put off, coming back until the task is checked off. Nothing changes for someone on alarms. The brief is unchanged. No new AI call.
// Nov 16 2026 (late): a nudge that rings as an alarm about a task that IS sending someone a text carries the words for the alarm's button that opens it ("Send the text" / "Write the text", shared/alarmScreen.ts). The phone's new alarm screen (build 49: a big round Done, a Later bar that has to be held; Anna: "Your design is good too") only shows that button when the alarm has words for it, and a text task's Send button lives on its page. Nothing about what Smart Reminders plans or sends changes; no plan is redone.
// Nov 16 2026 (7:38 PM): brief r50 is LIVE, pacing (shared/reminderBrief.ts, Anna's doc updated to match). On r49's first evening the planner sent her one alarm every 30 minutes (5:29, 5:59, 6:29 PM), each put off with Later inside a minute. Anna: "users should not get too much or too little. So you should be figuring it out since you already have my direction". Three additions to the brief, no code change here: one thing after another put off in a short stretch is about the moment, so leave them alone for a good while and come back with the one thing that matters most; when several things wait at once, don't hand each one a turn; a time the planner gave is a time to look again, not a booking. Tried first as the candidate on owner replays of her Monday (after two Laters: 66 quiet minutes, then one thing; r49 came back in 40; a morning with nothing put off still got a reminder at once). The candidate file is back to its one line.
// Nov 16 2026 (late): re-saved so the bundled shared/reminderBriefCandidate.ts (the r50 candidate: room after one thing after another is put off) is picked up for owner replays (third wording). Nothing live changes.
// Nov 16 2026 (night): PLANNER V2 is LIVE with brief r49 (the switch PLANNER_V2_LIVE below; it was tried first on owner replays with the candidate brief, and with the switch off the planner is shown exactly what it was shown before, checked character for character on two real moments). Five things Anna approved after the planner passed the same tasks look after look with the same excuse: every answer of the day is shown with its seconds (not just the newest per task); reminders they set themselves are listed apart from Smart Reminders' own; every task held back gets a time it comes back (back_in_minutes) and the planner is shown what it said at its earlier looks; the one-a-day cap on a task put off on 3 days becomes a fact on its line; and "they saw it" is no longer said of a Later, Home or Back. See PLANNER V2 below.
// Nov 16 2026: each sent reminder's line now says how FAST it was answered, when the answer came while it was still ringing ("they saw it and got out of its alarm with Later about 2 seconds after it went out"; until now only the minute, "..., 9:59 PM"). Anna: "I keep pressing later without even reading the alarm. Pure adhd.", then "smart reminders seeing the amount of time it takes for someone to swipe away is a great idea". On her own account, Nov 13 to 16: 26 alarms answered, 25 with Later and 1 with Home, half of them within about 5 seconds of ringing and 10 within 3. A fact on the line and nothing else: the brief is unchanged (its wording is hers), nothing is removed, no plan is redone. See answeredIn in briefData.
// Nov 15 2026 (10:30 PM): brief r48, the lists are out (shared/reminderBrief.ts, Anna's doc updated to match). Anna: "The brief shouldnt have to have hour-sense for specific things ... It should be too smart for a dumb list of things with hour-sense", then "Ok do it". The two judgment sections are the job and the judgment only; every list of specific things and hours added since rev 40 is gone, with one general paragraph on timing and one on the end of the day in their place (her own Oct 9 paragraph, "There is no fixed limit on pings", stays word for word). Checked first on owner replays of six real moments with the new replay extras here (candidate, dry, task_overrides: see "Replay extras" in the handler). Two things the planner is SHOWN changed in this file because they were untrue as worded and were making it wrong: a task family's timer minutes no longer read "usually takes them about N min" (it sent laundry at 10:10 PM because "their usual 24-minute laundry task fits"), and the parser's stock phrase for a bare "asap" is no longer shown as their own reminder wish (it sent "Buy body wash now" at 9:09 PM on "Explicit start-now wish").
// Nov 15 2026 (9:30 PM): brief r46 and r47 (shared/reminderBrief.ts, Anna's doc updated to match). r46: Later is a way out of an alarm, counted the same as Home or Back (Anna: "later should be counted the same as home presses and back presses to get out of an alarm"), so the lines below say "got out of its alarm with Later" / "with Home" in the same words and never "answered". r47: no date never means it doesn't matter (Anna: "things without a date are probably things the user still wants to get done in the near future unless they say otherwise ... weigh PRIORITY, DATE, WHAT THE TASK IS, ALL OF IT"); the planner had passed over her no-date text four runs in a row with "no known deadline". No code changed for r47, only the brief.
// Nov 15 2026 (night): one Later no longer ends a task's day. Brief r45 (shared/reminderBrief.ts, Anna's doc updated to match): "One Later is a pause, not a no"; when the break ends the task is owed its next mention today. Three facts the planner was missing are now on its lines: how each notification was answered on the phone ("they saw it and tapped Later, 3:29 PM": an answer is proof they saw it, app opened or not), a Later break that has ENDED ("that break ended at 6:29 PM"; the line used to go silent the moment it was over), and each finished task's own set time ("Take heart pill (the one set for 10:00 AM)", so finishing one of three same-named pill tasks doesn't silence the others). Anna, after a Sunday with 2 Smart Reminders by 8 PM against 8 the day before: "Smart reminders is being dumb as fuck. It is not being smart. I never said that ONE later press means forgrt it on a medium task. This counts as it leaving things out and that is a HUGE NO". Nothing is removed: this only brings mentions back. Also: tasks that share a name are said to be separate tasks, each with its own time (the planner had been reading her 3 PM pill as a copy of the 10 AM one), and alerts to the owner about the app (kind owner_*) are no longer counted in a person's day of reminders.
// Re-saved Nov 15 2026 (evening) so the bundled shared/taskParsePrompt.ts and runTaskParse.ts are picked up: the parser says when a task IS making a phone call (calls_someone, call_person). Smart Reminders does not read those and nothing about reminders changes.
// Nov 15 2026 (later; bundled shared/taskParsePrompt.ts and runTaskParse.ts picked up too): a task that IS sending someone a text (Task.texts_someone, the parser's call) shows the planner one fact on its line: not typed yet (the app has a spot on the task to type the text ahead of time, and one reminder may offer that in passing, once) or already typed and ready to send. Anna: "mention drafting the text in one of the reminders. (But not the actual reminder at the time of)", then "i meant for the drafting a text mention to go in smart reminders". A fact on the line, like FIRST WIN: the planner still decides everything; the brief (her doc) is unchanged, and the reminder at a time they set is booked elsewhere and never sees it.
// Re-saved Nov 15 2026 so the bundled shared/taskParsePrompt.ts and runTaskParse.ts are picked up: the parser reads an event's end when the person gave one ("from 2 to 5") and, for a timed event with none, estimates how long that kind of event usually runs (never shown; read only by shared/leaveOrigin.ts). Nothing here reads either.
// Re-saved Nov 14 2026 (afternoon; once more after shared/nthWeekday.ts gained the same-day-each-month math, unused here) so the bundled shared/runTaskParse.ts and nthWeekday.ts are picked up: the parser reads "the second Tuesday of every month" as a monthly repeat on that weekday (nothing about Smart Reminders changes).
// Re-saved Nov 14 2026 so the bundled shared/runTaskParse.ts is picked up: the parser no longer invents a "next step" for a chore (Anna: "Remove it"). Nothing about Smart Reminders changes.
// Re-saved Nov 12 2026 (night) so the bundled shared/reminderBrief.ts is picked up: r44, a chore is only brought up when there is time to finish it before their bedtime (laundry at 10:29 PM, an hour before quiet hours; Anna: "Too late to be suggesting this").
// Nov 11 2026: the lowest eased plan (a low-stakes repeating task put off on 3 days) gets one regular notification every other day (Anna: "once every other day", "ok build it"). It was "morning summary only" until the summary went away.
// Re-saved Nov 11 2026 so the bundled shared/easeOff.ts is picked up: with the morning summary gone, the eased plans are the one alarm or notice a day alone, and no task is put on the lowest plan until its new rhythm is decided.
// Nov 11 2026: the morning summary is gone (Anna: "ok get rid of it"). Smart Reminders no longer wait for it in the hour after wake-up, and no longer tell the planner about it.
// Re-saved Nov 11 2026 so the bundled shared/sendLedger.ts is picked up: reminder history is filed by what OneSignal says happened (sent, reached no phone, or cancelled and not kept).
// Re-saved Nov 10 2026 so the bundled shared/taskParsePrompt.ts is picked up: a shared or pasted confirmation gets a short calendar-style title (no order numbers, order dates, hours or fine print), and a dated visit for care or tests is an event.
// Re-saved Nov 9 2026 (night) so the bundled shared/easeOff.ts is picked up: a one-time task is never put on the morning-summary-only plan.
// Re-saved Nov 7 2026 (night) so the bundled shared/reminderBrief.ts is picked up: r43, store runs wait for daytime or early evening (after about 7 PM, the next day).
// Re-saved Nov 6 2026 (night) so the bundled shared/aiCost.ts is picked up: AI token counts per feature (counting only, nothing else changes).
// Re-saved Nov 4 2026 (night) so the bundled shared/sendLedger.ts is picked up: event_heads_up, event_conflict and first_task_nudge count as soft pushes in the ledger.
// Re-saved Nov 1 2026 (5 PM): picks up shared/reminderBrief.ts r41 (Judge the day, not just the ping).
// Oct 31 2026: ARE THEY HELPING? (asked once, one a day after a No, a pause only an app open ends; RULES.md §10).
// Re-saved Oct 17 2026 so the bundled shared/runTaskParse.ts and shared/taskParsePrompt.ts are picked up: the parser and its helpers run on gpt-6-astra (was gpt-5.4), the parser's calendar beats the real date astra is given, and "tomorrow morning" / "Sunday night" get a time.
// Smart nudges — the app's reminders for nearly every task.
//
// Smart nudges own every task EXCEPT: birthdays, events, a one-time task pinned
// to a clock time the user said it happens AT ("call mom at 5") while that time
// is still ahead, and a task where the user asked for their own repeat rhythm
// ("every 20 minutes", "keep reminding me until I finish"), which the refill
// cron sends. Everything else — a time or no time, a date or no date — is
// here: "by 5 PM" deadlines, "by Friday" deadlines, day-only tasks, dateless
// tasks, and an "at" task whose time went by without it being done (from that
// moment it's overdue, and more pressing, not less).
//
// The LLM acts as a personal assistant to a disorganized ADHD boss: it sees
// the whole list with everything known about each task and about the person,
// looks at the week ahead, and decides what to surface TODAY, when, and what
// to say. No caps, no rigid formulas.
//
// Everyone is planned from Anna's brief (base44/shared/reminderBrief.ts): the
// brief is the system message, and the planner is shown facts only — no
// rules, scores or "must nudge" labels. (OLD_PROMPT_ACCOUNTS below is the
// one-person fallback to the old prompt.)
//
// ONE NUDGE AT A TIME (Anna's design from the start; restored Oct 11 2026).
// Smart Reminders never books a day of nudges ahead. Each time it looks, the
// AI decides only the NEXT nudge (or none yet, and when to look again), from
// everything known at that moment. It looks again right after that nudge goes
// out (or is skipped), when the time it asked to look again comes, and
// whenever something it reads changes: a task added or edited (onTaskUpdate
// marks that and asks for a look right away: a request naming one person,
// which only plans), a choice made on an alarm, or an "at" task's time going
// by. Only the scheduled runs SEND (every 10 minutes), one nudge per person
// per run, checked against completion at send time.
//
// DO NOT turn this into a daily schedule, a batch of nudges booked ahead, or
// fewer looks to save credits. On Aug 21 2026 Base44's AI did exactly that
// ("Switch to daily smart nudge scheduling"), without Anna asking, the day
// after she built it; for seven weeks the day's nudges were booked hours ahead
// instead of decided when the time came. Any change to how or when Smart
// Reminders decides needs Anna's explicit request first (RULES.md §10).

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import OpenAI from 'npm:openai';
import { localMinutesOfDay, isInQuietHours, adjustForQuietHours, resolveQuietHours, userTimeZone, theirDayKey, wakeWaitMinutes } from '../../shared/quietHours.ts';
import { getProximity, formatProximityNotes, lookupBusinessHours, businessHoursLine, businessQuery, BUSINESS_HOURS_MAX_AGE_MS } from '../../shared/mapsDistance.ts';
import { ledgerCheck, ledgerRecord } from '../../shared/sendLedger.ts';
import { getHomeOrigin } from '../../shared/homeOrigin.ts';
import { listAll, filterAll } from '../../shared/listAll.ts';
// Bundles reminderBrief.ts r40 (saved after the brief landed; Oct 13 2026: nothing during an appointment or
// meeting on their calendar; a chore they keep putting off keeps its daily
// mention, something that doesn't have to happen yet gets space).
import { REMINDER_BRIEF, REMINDER_BRIEF_VERSION } from '../../shared/reminderBrief.ts';
import { REMINDER_BRIEF_CANDIDATE } from '../../shared/reminderBriefCandidate.ts';
import { assignTaskFamilies } from '../../shared/runTaskParse.ts';
import { easeNow, easeStep, easeTooSoon } from '../../shared/easeOff.ts';
import { textTaskOpenLabel } from '../../shared/alarmScreen.ts';
import { lean } from '../../shared/aiCost.ts';
import { setAiPerson, setAiTest, aiServe } from '../../shared/aiPerson.ts';
import { testGate } from '../../shared/testBudget.ts';
import { awayCeiling as awayCeilingOf, awayDays, smartSentOn } from '../../shared/awayCeiling.ts';
import { alarmStillUp } from '../../shared/liveAlarm.ts';
import { tookBackLine } from '../../shared/tookBack.ts';
import { remindedState, judgeRun, firstRun, readRun, leftAlone, editPrint, dailyCap, questionRings, REMINDED_CAP_AFTER } from '../../shared/remindedDays.ts';
import { leftOut as leftOutOfRightThen, ownTimeNear, chainAt, silentRings, heldUntil, rightThenAnswer, judgeDue, RIGHT_THEN_KIND, RIGHT_THEN_WINDOW_MS, RIGHT_THEN_JUDGE_AHEAD_MS, RIGHT_THEN_STEPS_MIN } from '../../shared/rightThen.ts';
import { judgeRightThen, bookRing, dropRings, ringWords } from '../../shared/rightThenJudge.ts';
import { taskRingsAsAlarm, getReminderContent } from '../../shared/reminderTitle.ts';
import { oneTaskOnly, ONE_TASK_NEXT_MS } from '../../shared/oneTask.ts';
import { nextRoundIds, countsOnDayOne, nextRoundNote } from '../../shared/nextRound.ts';

// lean (shared/aiCost.ts) counts tokens per feature and marks the brief as
// the part of the request OpenAI keeps and reuses (Anna, Nov 22 2026:
// "Cheaper smart reminders is fine so long as it doesnt get dumber"). Until
// then this was countUsage: counting only, the request untouched (Oct 28
// 2026, "Smart Reminders is not to be touched"), which left OpenAI's own
// automatic caching to write the whole changing request to its cache on
// every look, at a quarter more than plain input. The model, the brief and
// every word shown to it are the same; if OpenAI refuses the marking, lean
// sends the call exactly as written.
const openai = lean(new OpenAI({ apiKey: Deno.env.get('OPENAI_API_KEY') }), { name: 'cronSmartTaskNudge' });

const DAY_MS = 24 * 60 * 60 * 1000;
// PLANNER V2 (Anna, Nov 16 2026: "Our goal is for it to not leave things out
// that should have happened, not to overload with notifications, and to
// actually do what we say it does"). On her own day the planner passed two
// tasks at five looks in a row with "already raised this morning", sat on a
// chore for "its one daily mention", and counted the reminders she set
// herself as its own flood. What changes when this is on:
//  1. ANSWERS: every answer the phone reported today is on that reminder's
//     line with how many seconds it took, not only each task's newest
//     (AppEvent 'alarm_choice', the same rows ARE THEY HELPING? reads).
//  2. WHOSE REMINDER: what Smart Reminders sent is listed apart from the
//     reminders they set themselves and from the app's other messages.
//  3. COMING BACK: every numbered task it doesn't pick goes in "passed" with
//     back_in_minutes (or null = not today, and why). Kept on the person
//     (smart_nudge_passed, one row per task per day with a count), shown back
//     on the task's line at the next look, and the next look comes at the
//     earliest of those times.
//  4. PUT OFF ON 3 DAYS: the one-mention-a-day cap is gone (the line says the
//     fact, and how its reminders are delivered now); the every-other-day
//     plan for a low-stakes repeating task (Anna, Nov 11 2026) stays a cap.
//  5. "they saw it" is gone from Later, Home and Back (Anna: "A home or back
//     press means they probably didn't read it").
// Off: nothing the planner is shown or asked changes by a single character
// (checked on two replayed moments before it went live), so setting this
// back to false is the way out if V2 misbehaves. An owner replay with
// candidate: true runs V2 with the candidate brief either way.
// Until Anna's next Publish, the copy onTaskUpdate calls for a re-plan is the
// older one (RULES.md, "An older copy of the planner must not answer"): what
// it writes to smart_nudge_passed is in the old shape (no back_at) and is
// folded in at the next scheduled look.
const PLANNER_V2_LIVE = true;
// HELD BACK DAY AFTER DAY (Nov 22 2026; Anna: "Fix......" on "Skipped
// chores are still happening"). Under V2 a task's line says when it was last
// brought up, and what the planner answered about it at its LAST look. So the
// promise it made at bedtime ("review tomorrow at 11") is on the line at the
// next day's first look and gone from the second on, replaced by that day's
// own "held back, come back at 2"; and a task it has never brought up has no
// line saying so. Each look, a no-date chore lost to whatever had a time on
// it, the day ended with "tomorrow" again, and nothing on the page said this
// was the fourth such day (Anna's laundry: nothing from Tue Nov 17 10:29 AM to
// Sat Nov 21 2:09 PM; on Fri Nov 20, 11 of 22 owed tasks across everyone got
// nothing while one task of hers got 6 Smart Reminders). On: the line of a
// task with NO DATE carries two more facts, all day: on how many days in a
// row, counting back from yesterday, it was held back with nothing going out
// about it (its own "passed" rows, kept 3 days), and, when nothing went out
// about it in the week's history at all, that. Facts only: whether and when
// it comes up is still the brief's judgment. Off: nothing the planner is
// shown changes by a single character. An owner replay with candidate: true
// shows them either way (that is how it was tried before it went live).
// The same tasks are also listed in one place under OPEN TASKS ("NO DATE AND
// STILL WAITING"): with the fact only on the task's own long line, a replayed
// look gave the same reasons as before; with the short list, its reasons
// named the wait ("this task should not slip another day", "Three deferred
// days make this a daylight priority today").
// LIVE since Nov 22 2026, about 1 AM CST. Before: with this off, two replayed
// moments were shown the same text as before the change, character for
// character; 5 replayed looks on Anna's own account (Sat Nov 21 12:30 PM, Sun
// Nov 22 2:00 PM); a dry look at everyone else reachable found one other
// person with any such task (5 of them).
const WAITED_LINE_LIVE = true;
// ANNA'S RULE ON WAITING (Nov 22 2026, midday): "nothing should be deferred
// multiple days unless it is low priority". The facts above made the planner
// say "three days without a mention should not become another silent
// deferral" in its notes, and still left when to act to its own judgment;
// she read "three deferred days" and said three is already wrong. So the
// list now carries her rule as a rule (like her put-off rule on a task's
// line, RULES.md §10 point 4): a task on it that is not low priority has had
// its one day of waiting and gets a reminder today. Each row shows the
// task's priority. What still stands above the rule is the person's own
// word on the task (a tag that parks it, a reminder wish) and anything the
// app itself holds (a Later break, quiet hours, one-a-day). Off: the list
// reads as it did before, character for character. An owner replay with
// candidate: true shows it either way.
// LIVE since Nov 22 2026, about 11:30 AM CST. Tried first on one look at
// Anna's own account at that moment: its notes on her two waiting tasks read
// "Must get a mention today after three days held back" and "Must get a
// fresh mention today after two days held back", each with a time that day.
const WAITED_RULE_LIVE = true;
// THE LAST 7 DAYS (Anna, Nov 25 2026, on one person's 95 notifications in 7
// days, 60 of them Smart Reminders, with no app open and nothing finished
// since Nov 19: "if someone's getting 95 in 7 days, they are definitely
// annoyed... The AI should be way smarter than to let that happen"). The
// planner only ever saw TODAY's notifications and when they last opened the
// app; for someone on regular notifications it is also told that not opening
// the app says nothing (HOW REMINDERS REACH THEM). So 9 to 11 a day with
// nothing back never showed to it as a week of it. It now sees each of their
// last 7 days: how many notifications the whole app sent, how many were its
// own, and every sign of them that day (an app open, a task finished, a
// reminder answered), and how many have gone out since the last sign of them.
// Facts only, no instruction; the brief is unchanged, no version bump. An
// owner replay can leave it out with { "week_line": false } to compare.
const WEEK_LINE_LIVE = true;
// ANNA'S RULE ON COMBINING (Nov 27 2026): "You already know meds shouldnt
// be bundled with chores. We have had this conversation in the past." The
// brief's "Combining tasks" lets two quick chores at home share one ping,
// and once Smart Reminders ran on Claude for her own account (Nov 25) it
// read vitamins as one of those: "Vitamins and litter box" (Nov 26, 9:37
// PM), then three tasks in one before bed. Her rule from before (only
// things that go together, very different things never, three in one
// rare) was never written where the planner sees it. Now it is, once, as
// her rule, next to OPEN TASKS. No keyword list: telling a medication
// from a chore is the planner's reading. Off: the facts read as before,
// character for character.
const MEDS_APART_LIVE = true;
// ONE TASK PER REMINDER (Anna, Dec 1 2026: "Stop combining"; the note at the
// top of the file has what led to it). A reminder's Done and Later answer
// for the one task it is tied to, so a reminder that names two leaves one
// of them unanswered, and which one was whichever the planner listed first.
// With this on the planner is told so as the app's rule (in place of the
// meds line above, which it covers), is asked for one task per reminder,
// and an answer that still names several is cut to one task
// (shared/oneTask.ts; docs/smart-reminders/oneTask.test.ts checks it for
// free). The roundup of parked tasks is left alone: it has no Done. Off: the
// facts, the answer format and the entries are as before, character for
// character.
const ONE_TASK_LIVE = true;
const ONE_TASK_RULE = "ONE TASK PER REMINDER, A RULE OF THE APP'S THAT COMES FIRST: a reminder is about exactly one task. Its buttons (Done, Later) answer for that one task only, so a reminder that asks for two things leaves one of them unanswered. Two tasks never share a reminder, however well they go together: pick one now, and the other gets its own reminder after it. Something else can be mentioned for context (an appointment coming up, something already finished), but a reminder asks for one task. The only message about several tasks is the weekly roundup of parked ones.";
// DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts has the rule and
// her words; Anna, Nov 29 2026). What led to it: under PLANNER V2 a task put
// off on 3 days lost its one-mention-a-day cap (point 4 above), and since Nov
// 18 silence on a regular notification reads as "saw it, put it off, bring
// it back". Nothing was left to stop one task getting several Smart
// Reminders a day, day after day, without getting done. On: a task with 2
// reminded days behind it (Smart Reminders went out, still not done, whatever
// was pressed on them) gets at most one Smart Reminder a day, or two when it
// is high priority (the planning filter, the send loop's check, and a fact
// on its line), until it is done, edited or parked. Urgent tasks are never
// held. Off: nothing is counted, held or said, and the planner is shown the
// same text as before, character for character.
const REMINDED_DAYS_LIVE = true;
// The day-7 question, in place of one of that day's reminders: "Is this
// still high priority?" (Yes / No) for a high-priority task, "Still want to
// do this?" (Keep reminding me / Back Burner) for any other. Only ever sent
// to someone whose app has told the server it can answer it
// (User.still_want_ready, set by the app once it carries the buttons'
// handler and the popup; the stillWant function records the answer), so
// nobody gets buttons that do nothing. It reaches them the way their
// reminders do: an alarm for someone on alarms, a notification for anyone
// else (questionRings, STILL_WANT_ALARM_FROM_BUILD). Off: day 7 is one more
// held day.
const STILL_WANT_LIVE = true;
const STILL_WANT_TITLE = 'Still want to do this?';
const STILL_HIGH_TITLE = 'Is this still high priority?';
// RIGHT THEN (shared/rightThen.ts has the rule and Anna's words, Nov 30
// 2026): a task with a time they set, that the model has read and judged has
// to happen at that time, comes back in 5 minutes and then 10 when it isn't
// done. This file's part (rightThenPass): the reading, once per task, and
// the two come-backs for someone on regular notifications, where not
// checking it off is the Later. Off: nothing is read or booked here.
const RIGHT_THEN_LIVE = true;
// The model reads at most this many tasks per person in one run.
const RIGHT_THEN_READS_PER_RUN = 3;
// "passed" rows kept under V2: one per task per day.
const PASSED_MAX_V2 = 150;
// A planned nudge held (by the spacing rules or the morning summary) this
// long past its send time is dropped and planned again, not sent stale.
const HELD_STALE_MS = 30 * 60 * 1000;
// Smart Reminders pause for someone who hasn't been around in a week, after a
// heads-up the day before (Anna, Oct 30 2026: "ease off after a week. But give
// warnings at the end of the week"; it was 19 days with a notice at the pause,
// Oct 18 2026). See PAUSED AFTER A WEEK AWAY in the main loop.
const SMART_WARN_AFTER_MS = 6 * DAY_MS;
const SMART_PAUSE_AFTER_MS = 7 * DAY_MS;
// The pause comes at least this long after the heads-up, so the heads-up is
// always a real "tomorrow".
const PAUSE_AFTER_WARNING_MS = 20 * 60 * 60 * 1000;
const PAUSE_TITLE = 'Your reminders pause tomorrow';
// ARE THEY HELPING? (Anna, Oct 31 2026; see the main loop). Presses on Smart
// Reminders are looked at over the last week; asked at most once in 30 days;
// after a No, one a day, and a week of that with nothing finished pauses them.
const HELP_LOOKBACK_MS = 7 * DAY_MS;
const HELP_ASK_REST_MS = 30 * DAY_MS;
const HELP_TRIAL_MS = 7 * DAY_MS;
// A Later, snooze or Home/Back this soon after a Smart Reminder about the same
// task, with none of the task's own reminders in between, was a press on it.
const HELP_PRESS_WINDOW_MS = 3 * 60 * 60 * 1000;
const HELP_ASK_TITLE = 'Are your reminders helping?';
const HELP_ASK_BODY = "Tap No and you'll only get one a day.";
const HELP_PAUSE_TITLE = 'Reminders paused';
const HELP_PAUSE_BODY = "Your reminders are paused for now. Just open ADHDone anytime and they'll start back up.";
// Nobody is asked before this: the app's side (the Yes / No buttons, the popup,
// recording the answer) only reaches phones once it's published, and an answer
// tapped before then would be lost with the question counted as asked.
const HELP_ASK_FROM = Date.parse('2026-10-31T18:00:00Z');
// Nobody who opened the app in the last 2 days is paused: their next open
// would only start them again, so all they'd get is a weekly "paused" push.
const HELP_PAUSE_IF_AWAY_MS = 2 * DAY_MS;
// The question rings as a full-screen alarm with Yes / No for people on
// alarms whose phone runs this build or later (PushFilter.ringOnArrival reads
// the push's own buttons from build 44); everyone else gets the push.
const HELP_ALARM_FROM_BUILD = 44;
// The day-7 question (DAYS OF REMINDERS, STILL NOT DONE) rings the same way
// for someone on alarms, so from the same build: its two answers are read off
// the notification the same way.
const STILL_WANT_ALARM_FROM_BUILD = HELP_ALARM_FROM_BUILD;
// No answer this long after the question: asked once more (a plain push).
const HELP_ASK_AGAIN_MS = 3 * DAY_MS;
// Sent nudges are kept this long (for "last nudged 3 days ago"), then dropped.
const HISTORY_KEEP_MS = 7 * DAY_MS;
// A nudge already queued to go out this soon survives a re-plan. Edits can
// re-plan every run; without this a nudge planned "in 40 minutes" could be
// pushed back again and again and never go out.
const QUEUED_KEEP_MS = 35 * 60 * 1000;

// Base44 timestamps can come back without a zone marker; they are UTC.
function utcMs(v: any): number {
  if (!v) return NaN;
  const s = String(v);
  return Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
}

// Everyone is planned with the brief (base44/shared/reminderBrief.ts, r42 since
// Nov 3 2026: what someone says about their own busy hours is a schedule the
// planner keeps out of) instead of the old rulebook prompt. Anna tried it on her phone account first (Oct 9
// 2026) and switched everyone over the next day ("some of the reminders on the
// old system are just worded so badly"). The old prompt and the useBrief
// checks are still here only as a fallback switch: put an email in
// OLD_PROMPT_ACCOUNTS to send one person back to it. Delete both once nobody
// has needed that for a while — don't keep two planners side by side for long.
const OLD_PROMPT_ACCOUNTS = new Set<string>([]);
const usesBrief = (email: string) => !OLD_PROMPT_ACCOUNTS.has(String(email || '').trim().toLowerCase());

const RECURRING_INTERVALS = new Set(['10min', '20min', '30min', '1hour', '2hours', '4hours', 'daily', 'every_other_day']);

// The clock moment a one-time task is set for: its reminder time (what the
// user picked; it wins over a stale event time), else its event time.
function pinnedMoment(t: any): number {
  const ms = utcMs(t.next_reminder || t.event_time);
  return Number.isFinite(ms) ? ms : NaN;
}
// "By 5 PM" / "before noon Friday": a deadline with a clock time.
function isClockDeadline(t: any): boolean {
  return t.reminder_interval === 'once' && !t.day_only_task && t.deadline_style === 'by';
}
// "At 5 PM": a one-time task that happens at a clock time.
function isAtTime(t: any): boolean {
  return t.reminder_interval === 'once' && !t.day_only_task && t.deadline_style !== 'by';
}

// The refill cron sends a user-asked rhythm ("every hour") — except for a
// dateless one made before 2026-09-24, which it leaves alone (keep in step
// with cronRefillReminders' rhythmOwnedHere), and a task with no recipient.
// Those would get nothing from anyone, so they're smart nudges.
const RHYTHM_OWNED_SINCE = Date.parse('2026-09-24T00:00:00Z');
function refillSendsRhythm(t: any): boolean {
  if (!t.notification_recipient_email) return false;
  const dateless = !t.due_date && !t.event_time && !t.start_date && !t.day_only_task;
  if (!dateless) return true;
  const created = utcMs(t.created_date);
  return Number.isFinite(created) && created >= RHYTHM_OWNED_SINCE;
}

// Whose task it is. Completing a task clears its recipient and un-completing
// it used to leave it cleared, so an active top-level task with no recipient
// falls back to the account that made it.
function recipientOf(t: any): string | null {
  if (t.notification_recipient_email) return t.notification_recipient_email;
  if (t.status === 'active' && !t.parent_task_id && t.created_by) return t.created_by;
  return null;
}

Deno.serve(aiServe(async (req) => {
  try {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    // REPLAY (preview only, owner only): { email, preview: true, as_of: ISO,
    // last_active_at?: ISO, first_win_pick?: { pick, at, text } } plans as if
    // it were that moment: tasks made after
    // it are left out, ones finished after it count as open, Smart Reminders
    // sent after it never went out, and they last opened the app at
    // last_active_at. To check the planner's judgment against a real day
    // (Anna, Nov 1 2026: "Wouldn't the real fix be in making the smart
    // reminder ai not be stupid" — arcticwolf444's 8 on Oct 30). Saves and
    // sends nothing.
    let body: any = null;
    try { body = await req.clone().json(); } catch { body = null; }
    const asOfMs = body?.preview === true && typeof body?.email === 'string' && typeof body?.as_of === 'string' ? Date.parse(body.as_of) : NaN;
    const replay = Number.isFinite(asOfMs);
    // Replay extras (owner only, like every replay; nothing saved or sent).
    // candidate: true = plan with shared/reminderBriefCandidate.ts instead of
    // the live brief. dry: true = build what the planner would be shown and
    // hand it back WITHOUT asking the model (free: to check a replayed moment
    // is set up right before paying for the real look). task_overrides:
    // { "<task id>": { field: value } } = put fields a replay cannot rewind
    // (a Later pressed since, an alarm answered since) back to what they were.
    const useCandidate = replay && body?.candidate === true;
    const dryRun = replay && body?.dry === true;
    // PLANNER V2 (top of file): live for everyone, or on for this replay.
    const plannerV2 = PLANNER_V2_LIVE || useCandidate;
    const taskOverrides: Record<string, any> | null = replay && body?.task_overrides && typeof body.task_overrides === 'object' ? body.task_overrides : null;
    if (replay) {
      const me = await base44.auth.me().catch(() => null);
      if (me?.role !== 'admin') return Response.json({ error: 'Not allowed' }, { status: 403 });
    }
    const now = replay ? new Date(asOfMs) : new Date();
    const nowMs = now.getTime();

    // A request naming one person comes from onTaskUpdate right after they
    // changed something: re-plan just them, now, if their plan is out of
    // date. It never sends — sending stays with the scheduled runs (which
    // send no body), so two runs can never send the same nudge.
    let onlyEmail = '';
    // preview: true (with an email) = build that person's plan right now and
    // hand it back — what the planner was shown and what it chose — without
    // saving or sending anything. For checking the planner from the
    // dashboard's Test Function.
    let previewOnly = false;
    // as_new: true (preview only) = plan as if they joined today, to check
    // the NEW HERE rule on a test account without making a new one.
    let previewAsNew = false;
    // helping_preview: true (with an email; owner only) = what ARE THEY
    // HELPING? (main loop) sees for that person right now: the presses it
    // counts, what got finished, whether it would ask or pause. Saves and
    // sends nothing, and makes no AI call.
    let helpingPreview = false;
    // replan: true (with an email; owner only) = plan this one person again
    // right now, even when their plan is still current, and save it (the
    // scheduled runs send it). For putting a planner change in front of
    // someone the same day (Nov 2 2026: EARLY DAYS for three people on their
    // second day, whose next looks were hours away).
    let replanNow = false;
    try {
      const body = await req.json();
      if (body && typeof body.email === 'string') onlyEmail = body.email.trim();
      previewOnly = !!onlyEmail && body?.preview === true;
      previewAsNew = previewOnly && body?.as_new === true;
      helpingPreview = !!onlyEmail && body?.helping_preview === true;
      replanNow = !!onlyEmail && !previewOnly && body?.replan === true;
    } catch { /* scheduled run: no body */ }
    if (replanNow) {
      const me = await base44.auth.me().catch(() => null);
      if (me?.role !== 'admin') return Response.json({ error: 'Not allowed' }, { status: 403 });
    }
    if (helpingPreview) {
      const me = await base44.auth.me().catch(() => null);
      if (me?.role !== 'admin') return Response.json({ error: 'Not allowed' }, { status: 403 });
    }
    // A plain preview (no as_of) hands back everything the planner is shown
    // about one person and costs a model call: owner only, like the replay,
    // "re-plan now" and the helping preview above. Nothing in the app asks
    // for one (onTaskUpdate sends { email } alone).
    if (previewOnly && !replay) {
      const me = await base44.auth.me().catch(() => null);
      if (me?.role !== 'admin') return Response.json({ error: 'Not allowed' }, { status: 403 });
    }
    // WHICH AI ANSWERS AN OWNER'S LOOK (Nov 24 2026, the switch to Claude):
    // { ai_provider: "claude" | "openai", ai_model?: "<Claude model id>" } on
    // a preview or replay, to compare the two on the same moment. Owner only;
    // a look sent to Claude is booked on the Claude credits' own test count
    // (shared/testBudget.ts).
    if (previewOnly && (body?.ai_provider === 'claude' || body?.ai_provider === 'openai' || typeof body?.ai_model === 'string')) {
      const me = await base44.auth.me().catch(() => null);
      if (me?.role !== 'admin') return Response.json({ error: 'Not allowed' }, { status: 403 });
      setAiTest({ provider: body?.ai_provider === 'openai' ? 'openai' : 'claude', model: typeof body?.ai_model === 'string' ? body.ai_model : undefined });
    }
    // THE DAILY CAP ON TEST SPENDING (shared/testBudget.ts): an owner-run look
    // that asks the model is one call at full price. A dry replay asks
    // nothing and is free. Scheduled runs (no body) and onTaskUpdate's
    // { email } never come through here.
    if ((previewOnly && !dryRun) || replanNow) {
      const gate = await testGate(base44, 'planner', 1, body);
      if (!gate.ok) return Response.json(gate.refusal, { status: 429 });
    }

    // 1. Users
    const allUsers = onlyEmail
      ? await base44.asServiceRole.entities.User.filter({ email: onlyEmail })
      : await listAll(base44.asServiceRole.entities.User);
    const userMap: Record<string, any> = {};
    for (const u of allUsers) if (u && u.email) userMap[u.email] = u;
    if (replay) {
      for (const u of allUsers) {
        if (!u) continue;
        if (typeof body?.last_active_at === 'string') u.last_active_at = body.last_active_at;
        u.smart_nudge_sent_log = (u.smart_nudge_sent_log || []).filter((l: any) => !(utcMs(l?.at) > nowMs));
        u.smart_nudge_schedule = (u.smart_nudge_schedule || []).filter((e: any) => !(utcMs(e?.sent_at || e?.send_at) > nowMs));
        u.smart_nudge_one_a_day = false;
        u.smart_nudge_paused_at = null;
        // first_win_pick?: { pick, at, text } plans as if they had picked that
        // in the welcome chat (FIRST WIN), to check it on a test account.
        if (body?.first_win_pick && typeof body.first_win_pick === 'object') u.first_win_pick = body.first_win_pick;
      }
    }

    // 2. Tasks — EVERY task, paged (completed ones too: completedTaskIds and
    // the done-today context below need them).
    let allTasks = onlyEmail
      ? await filterAll(base44.asServiceRole.entities.Task, { created_by: onlyEmail })
      : await listAll(base44.asServiceRole.entities.Task);
    if (replay) {
      allTasks = allTasks
        .filter((t: any) => !(utcMs(t?.created_date) > nowMs))
        .map((t: any) => {
          const doneMs = utcMs(t?.completed_at || t?.updated_date);
          // DAYS OF REMINDERS, STILL NOT DONE: days counted since that moment,
          // and a question asked since, hadn't happened yet.
          const asOfDay = new Date(nowMs).toISOString().slice(0, 10);
          const runThen = t?.reminded_run && Array.isArray(t.reminded_run.days)
            ? { ...t.reminded_run, days: t.reminded_run.days.filter((d: any) => typeof d === 'string' && d < asOfDay) }
            : t?.reminded_run;
          const askThen = utcMs(t?.still_want?.asked_at) > nowMs ? null : t?.still_want;
          return t?.status === 'completed' && doneMs > nowMs
            ? { ...t, status: 'active', completed_at: null, put_off_days: [], ease_plan: null, reminded_run: null, still_want: null }
            : { ...t, put_off_days: (t.put_off_days || []).filter((d: string) => d <= asOfDay), reminded_run: runThen, still_want: askThen };
        });
      if (taskOverrides) allTasks = allTasks.map((t: any) => (t?.id && taskOverrides[t.id] && typeof taskOverrides[t.id] === 'object' ? { ...t, ...taskOverrides[t.id] } : t));
    }
    const taskById = new Map<string, any>();
    for (const t of allTasks) if (t && t.id) taskById.set(t.id, t);
    const tasksByUser: Record<string, any[]> = {};
    // Fixed appointments per user — never nudged here (they have their own
    // reminders), but the planner sees today's and the coming week's.
    const eventsByUser: Record<string, any[]> = {};
    // Open tasks that already have their own reminders (an "at" time still
    // ahead, a rhythm they asked for): never nudged here, but the brief planner
    // sees them so it can plan around them.
    const fixedByUser: Record<string, any[]> = {};
    const completedTaskIds = new Set<string>();
    const silencedTaskIds = new Set<string>();
    // A REPEATING TASK'S NEXT ROUND IS NOT A FIRST-DAY TASK (shared/nextRound.ts):
    // the tasks that are a next round, made when the round before was checked off.
    const roundIds = nextRoundIds(allTasks);
    // Finished top-level tasks per user: when (for her rule that a person's
    // own history only shapes their reminders after 10 finished tasks spread
    // over at least a week) and what (today's, as context).
    const completionsByUser: Record<string, { at: number; title: string; anchor?: string }[]> = {};

    // Work shifts (for people whose schedule changes week to week), from
    // yesterday on.
    const shiftsByUser: Record<string, any[]> = {};
    try {
      const since = new Date(nowMs - DAY_MS).toISOString().slice(0, 10);
      const shifts = await filterAll(base44.asServiceRole.entities.WorkShift,
        onlyEmail ? { created_by: onlyEmail, shift_date: { $gte: since } } : { shift_date: { $gte: since } });
      for (const s of shifts) {
        if (!s?.created_by) continue;
        (shiftsByUser[s.created_by] ||= []).push(s);
      }
    } catch (e) {
      console.error('[SMART NUDGE] Work shifts unavailable:', e);
    }

    // Smart nudges own everything EXCEPT birthdays, events and a user-asked
    // rhythm the refill cron sends (see the notes at the top). An "at" task is
    // theirs too before its time: its reminder AT that time is booked by the
    // app, and the brief decides whether anything comes before it (a drive, a
    // window that closes, prep). The AI heads-ups the app used to book for
    // every timed task are gone (Anna, Oct 12 2026), so without this nothing
    // could ever say "leave now" for a timed errand that isn't an event. A 'once' task is pinned only while its time
    // is ahead: once that passes and it isn't done, it's overdue and it's
    // ours. A "by" clock deadline is never pinned — its whole run-up is ours.
    // (This used to exclude any 'once' task with an event_time forever, and a
    // task captured from outside the app gets an event_time for any clock
    // time, so those were never handed over.)
    const isSmartNudgeTask = (t: any) =>
      t.status === 'active' &&
      !t.silenced &&
      !t.parent_task_id && // sub-tasks are context for their parent, not independent nudges
      t.classification !== 'birthday' && t.classification !== 'event' &&
      !t.birthday_person &&
      (!RECURRING_INTERVALS.has(t.reminder_interval) || !refillSendsRhythm(t));

    // Sub-task map: parent_id → [sub-tasks]. Sub-tasks are NOT nudged
    // independently — they're context for the parent task's wording so the LLM
    // can acknowledge where the user is in a multi-step task (e.g. "you're
    // stuck on the dryer part of laundry").
    const subtasksByParent: Record<string, any[]> = {};
    for (const task of allTasks) {
      if (task.parent_task_id) {
        if (!subtasksByParent[task.parent_task_id]) subtasksByParent[task.parent_task_id] = [];
        subtasksByParent[task.parent_task_id].push(task);
      }
    }

    // REPLAY: { reminded_days: { "<task id>": ["YYYY-MM-DD", ...] } } plans
    // as if those were that task's reminded days (DAYS OF REMINDERS, STILL
    // NOT DONE, shared/remindedDays.ts), to try the rule on a real moment for
    // free.
    if (replay && body?.reminded_days && typeof body.reminded_days === 'object') {
      for (const [id, list] of Object.entries(body.reminded_days)) {
        const t = taskById.get(String(id));
        if (!t || !Array.isArray(list)) continue;
        const days = (list as any[]).filter((d) => typeof d === 'string').sort();
        t.reminded_run = { days, print: editPrint(t, subtasksByParent[t.id] || []), through: days[days.length - 1] || '', at: new Date(nowMs).toISOString() };
      }
    }

    // The last time each person did anything with ADHDone, opened or not (for
    // PAUSED AFTER A WEEK AWAY below; Anna, Oct 31 2026: "if they check a task
    // off in an alarm, that counts etc. Things that interact with the app
    // without opening it"): finishing a task (an alarm's or notification's
    // Done, the widget), answering an alarm or reminder (snooze, Later,
    // closing it; not one that just rang out), or adding something from
    // outside the app (share sheet, widget, the pinned notification's reply
    // box: captures carry capture_id). Calendar imports don't count. A finish
    // is dated by completed_at, not updated_date: a later bulk edit of old
    // finished tasks (one on Oct 16 2026 touched every one) would make
    // everyone look active. The pinned notification's silence buttons and
    // wake-up detection aren't counted: they don't say the reminders helped.
    const lastSignByUser: Record<string, number> = {};
    const noteSign = (email: string | undefined, ms: number) => {
      if (!email || !Number.isFinite(ms) || ms > nowMs + 60 * 60 * 1000) return;
      if (!(lastSignByUser[email] >= ms)) lastSignByUser[email] = ms;
    };
    // The last thing each person's PHONE reported about any alarm, a ring-out
    // included. A ring-out is no sign of the person (above), but it does say
    // the phone is on and reporting, which is what ONE LIVE ALARM PER TASK
    // needs to know (below, shared/liveAlarm.ts).
    const phoneHeardByUser: Record<string, number> = {};
    const noteHeard = (email: string | undefined, ms: number) => {
      if (!email || !Number.isFinite(ms) || ms > nowMs + 60 * 60 * 1000) return;
      if (!(phoneHeardByUser[email] >= ms)) phoneHeardByUser[email] = ms;
    };
    for (const task of allTasks) {
      const owner = task?.created_by;
      if (task?.status === 'completed') {
        const doneAt = utcMs(task.completed_at);
        noteSign(owner, Number.isFinite(doneAt) ? doneAt : utcMs(task.updated_date));
      }
      const choice = task?.last_alarm_choice;
      if (choice && choice.choice !== 'ignored') noteSign(owner, utcMs(choice.at));
      if (choice) noteHeard(owner, utcMs(choice.at));
      if (task?.capture_id) noteSign(owner, utcMs(task.created_date));
    }
    try {
      const since = new Date(nowMs - 8 * DAY_MS).toISOString();
      const ideas = await filterAll(base44.asServiceRole.entities.ParkingLotIdea,
        onlyEmail ? { created_by: onlyEmail, created_date: { $gte: since } } : { created_date: { $gte: since } });
      for (const idea of ideas) if (idea?.capture_id) noteSign(idea.created_by, utcMs(idea.created_date));
    } catch (e) {
      console.error('[SMART NUDGE] Parking Lot captures unavailable for the away check:', e);
    }

    // Track completed/silenced IDs BEFORE the email guard — onTaskUpdate clears
    // notification_recipient_email on completion, so a completed task has no email
    // and would be skipped here, leaving completedTaskIds empty and letting
    // pre-scheduled smart nudges fire for tasks the user already finished.
    for (const task of allTasks) {
      if (task.status === 'completed') {
        completedTaskIds.add(task.id);
        if (!task.parent_task_id && task.created_by) {
          // updated_date is the server's own clock; completed_at is written by
          // the phone in more than one format (some local time marked UTC).
          const at = utcMs(task.updated_date || task.completed_at);
          if (Number.isFinite(at)) (completionsByUser[task.created_by] ||= []).push({ at, title: task.title || '', anchor: task.anchor_time || '' });
        }
      }
      if (task.silenced) {
        silencedTaskIds.add(task.id);
      }
      const email = recipientOf(task);
      if (!email) continue;
      if (
        task.status === 'active' &&
        !task.silenced &&
        !task.parent_task_id &&
        task.classification === 'event' &&
        (task.event_time || task.next_reminder)
      ) {
        if (!eventsByUser[email]) eventsByUser[email] = [];
        eventsByUser[email].push(task);
      }
      if (isSmartNudgeTask(task)) {
        if (!tasksByUser[email]) tasksByUser[email] = [];
        tasksByUser[email].push(task);
      } else if (
        task.status === 'active' && !task.silenced && !task.parent_task_id &&
        task.classification !== 'birthday' && task.classification !== 'event' && !task.birthday_person
      ) {
        (fixedByUser[email] ||= []).push(task);
      }
    }

    let nudgesSent = 0;
    let schedulesGenerated = 0;
    const results: any[] = [];
    const runStartIso = now.toISOString();

    // Her rule: a person's long-term patterns only shape their reminders once
    // they have finished 10 tasks spread over at least a week, so the planner
    // never reads trends into a few days of data. It was wrongly applied to
    // the short-term signal too: how a task's reminders are being received
    // right now (snoozed, swiped away, rung out) is shown for everyone, from
    // day one, because a brand-new person getting the same alarm nine times
    // is exactly who it's for.
    const hasEnoughHistory = (email: string) => {
      const list = completionsByUser[email] || [];
      if (list.length < 10) return false;
      let first = Infinity;
      let last = -Infinity;
      for (const c of list) {
        if (c.at < first) first = c.at;
        if (c.at > last) last = c.at;
      }
      return last - first >= 7 * DAY_MS;
    };

    // Every choice made on a reminder this past week, from the phone's own
    // reports (AppEvent 'alarm_choice', one row per Later, snooze, Home/Back or
    // ring-out: cancelTaskNotifications). Read once a run, only when someone
    // could be asked (ARE THEY HELPING? below). A failed read counts as no
    // presses: nobody is asked from missing data.
    let choiceRows: Map<string, any[]> | null = null;
    const choicesFor = async (who: string): Promise<any[]> => {
      if (!choiceRows) {
        choiceRows = new Map();
        try {
          const since = new Date(nowMs - HELP_LOOKBACK_MS - DAY_MS).toISOString();
          const rows = await filterAll(base44.asServiceRole.entities.AppEvent, onlyEmail
            ? { event: 'alarm_choice', user_email: onlyEmail.toLowerCase(), created_date: { $gte: since } }
            : { event: 'alarm_choice', created_date: { $gte: since } });
          for (const r of rows) {
            const k = String(r?.user_email || '').toLowerCase();
            if (!k) continue;
            if (!choiceRows.has(k)) choiceRows.set(k, []);
            choiceRows.get(k)!.push(r);
          }
        } catch (e) {
          console.error('[SMART NUDGE] Reminder choices unavailable for ARE THEY HELPING?:', e);
        }
      }
      return choiceRows.get(String(who || '').toLowerCase()) || [];
    };

    // DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts): a task moved
    // to the Back Burner starts over when it comes back. Parking it sets its
    // priority to low and bringing it back restores it (onTaskUpdate), so the
    // task would read as unchanged and return straight to one a day. Its
    // counted days are cleared here once, while it is parked.
    if (REMINDED_DAYS_LIVE && !onlyEmail && !previewOnly) {
      for (const t of allTasks) {
        if (!t?.id || !t.silenced || t.status !== 'active') continue;
        const run = readRun(t);
        if (!run || !run.days.length) continue;
        const cleared = { ...run, days: [], at: now.toISOString() };
        try {
          await base44.asServiceRole.entities.Task.update(t.id, { reminded_run: cleared });
          t.reminded_run = cleared;
        } catch (e: any) {
          console.error('[SMART NUDGE] Could not clear the reminded days of a parked task:', e?.message || e);
        }
      }
    }

    for (const email of Object.keys(tasksByUser)) {
      const user = userMap[email];
      if (!user) continue;
      // Every AI call from here to the next person is this person's: Claude
      // or OpenAI by shared/claudeAi.ts (Nov 24 2026). Each turn sets its own.
      setAiPerson(email);

      // The shared fallback when no timezone is saved (it was UTC here, which
      // put a US user's "quiet hours" in the middle of their afternoon).
      const timeZone = userTimeZone(user);

      // Quiet hours — skip if the user is in their quiet window
      // Quiet hours are PER USER and default to ON (RULES.md hard rule 4): a
      // profile that never touched the setting gets the overnight window, and
      // only an explicit "off" in Settings removes it. With it off there is no
      // quiet window at all — a 0/0 window makes isInQuietHours /
      // adjustForQuietHours no-ops, so someone who works until midnight and
      // turned quiet hours off still gets same-day nudges.
      const quiet = resolveQuietHours(user);
      const quietEnabled = quiet.enabled;
      const startMin = quietEnabled ? quiet.startMin : 0;
      const endMin = quietEnabled ? quiet.endMin : 0;
      if (helpingPreview) {
        const dayOfP = (ms: number) => theirDayKey(new Date(ms), timeZone, startMin, endMin);
        const logP = pruneSentLog(user.smart_nudge_sent_log || [], nowMs);
        const scheduleP = applySentLog(pruneHistory(user.smart_nudge_schedule || [], nowMs), logP);
        results.push({
          email,
          ...helpingLook({
            user,
            schedule: scheduleP,
            sentLog: logP,
            rows: await choicesFor(email),
            taskById,
            timeZone,
            dayOf: dayOfP,
            nowMs,
            completions: completionsByUser[email] || [],
          }),
          // SILENT PUT-OFFS: the days each open task would gain (nothing written).
          silent_put_offs: onPlainNotifications(user)
            ? silentPutOffDays(tasksByUser[email] || [], plainSends(scheduleP, logP), dayOfP, dayOfP(nowMs))
              .map((x) => ({ task_id: x.task.id, title: String(x.task.title || '').slice(0, 60), had: x.had, adds: x.adds }))
            : [],
          // DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts): every
          // open task with a count kept, and where it stands today (nothing
          // written).
          reminded_days: (tasksByUser[email] || []).filter((t: any) => readRun(t)).map((t: any) => ({
            task_id: t.id,
            title: String(t.title || '').slice(0, 60),
            ...remindedState(t, subtasksByParent[t.id] || [], { todayStr: dayOfP(nowMs), dayOf: dayOfP, dateMs: taskDateMs(t) }),
            kept: readRun(t),
            // How its day-7 question would reach them: the way their reminders do.
            question_as: questionRings(t, user, STILL_WANT_ALARM_FROM_BUILD) ? 'alarm' : 'notification',
          })),
          can_be_asked_still_want: STILL_WANT_LIVE && user.still_want_ready === true,
          // RIGHT THEN (shared/rightThen.ts): every open task with a time
          // they set in the last two hours or the next day, and where it
          // stands (nothing written, nothing read by the model).
          right_then: (tasksByUser[email] || []).filter((t: any) => t?.time_stated === true).map((t: any) => {
            const T = ownTimeNear(t, timeZone, nowMs, 2 * 60 * 60 * 1000, DAY_MS);
            const chain = chainAt(t, T, nowMs);
            const at = (ms: number) => new Date(ms).toISOString();
            return {
              task_id: t.id,
              title: String(t.title || '').slice(0, 60),
              left_out: leftOutOfRightThen(t) || null,
              their_time: Number.isFinite(T) ? at(T) : null,
              answer: rightThenAnswer(t),
              why: t.right_then?.why || null,
              arrives_as: taskRingsAsAlarm(t, user) ? 'alarm' : 'notification',
              gone: chain.fired.map(at),
              booked: chain.pending.map((p: any) => at(p.at)),
            };
          }).filter((x: any) => x.their_time || x.booked.length),
          right_then_live: RIGHT_THEN_LIVE,
          note: 'Preview only: nothing was saved or sent.',
        });
        continue;
      }
      if (isInQuietHours(now, startMin, endMin, timeZone)) continue;

      // No phone has ever opened this account (no app build or platform on
      // file: a browser-only sign-in, the owner's editor account, a test
      // account). Pushes reach only the phone app (the web build never loads
      // OneSignal's browser SDK), so there is nothing to plan (an AI call every
      // run) or send. The phone writes app_build about 12 seconds after it
      // opens (WidgetTaskSync), so this picks up the moment one does. Nov 3
      // 2026 (Anna: "skip planning for accounts with no phone linked"): the
      // owner's editor account was being planned all day for pushes that
      // could never land. Previews above still work for any account.
      if (!user.app_platform && !user.app_build) continue;

      // Notifications are off for ADHDone on their phone (as the app saw it the
      // last time it was open): nothing sent can reach them, so there's nothing
      // to plan (an AI call every run) or send. The app re-checks every time it
      // opens, so this picks up again as soon as they turn them back on.
      if (user.alarm_permissions?.notifications === false) continue;
      // OneSignal answered the last nudge with "not subscribed" (the app was
      // removed, or the phone signed out of pushes): every run went on planning
      // a nudge (an AI call) and sending it into nothing, every 10 minutes all
      // day (Oct 16 2026: four accounts). Nothing more until they're back in
      // the app (opening it signs the phone up again), or a day has gone by.
      // (A REPLAY of a moment before the mark was made ignores it: the phone
      // was still reachable then.)
      // PUSHES BACK (Nov 27 2026): the phone's own background check (builds
      // after 47, User.phone_push_state) signing up again and OneSignal saying
      // "subscribed" after that "not subscribed" ends the rest too. One
      // person's pushes went off at 1:15 PM Thanksgiving Day and the phone
      // fixed them itself at 11:30 PM (Anna was told "pushes are back"), but
      // Smart Reminders kept resting until 1:15 PM the next day because she
      // hadn't opened the app. Same test as cronRefillReminders' pushFixed.
      const unreachableAt = utcMs(user.push_unreachable_at);
      const pushesBack = user.phone_push_state?.server_enabled === true && utcMs(user.phone_push_state?.at) > unreachableAt;
      if (Number.isFinite(unreachableAt) && unreachableAt <= nowMs && nowMs - unreachableAt < DAY_MS && !(utcMs(user.last_active_at) > unreachableAt) && !pushesBack) continue;

      // PAUSED BECAUSE THEY WEREN'T HELPING (ARE THEY HELPING? below; Anna,
      // Oct 31 2026). Unlike the week-away pause, only opening the app ends
      // it: a Later or a snooze is a sign of them, but it's the very thing that
      // said the reminders weren't helping. Opened since the pause: Smart
      // Reminders start again, still one a day (their answer was still No),
      // with a fresh week to see whether that helps. Not yet: nothing is
      // planned or sent, and no week-away heads-up goes on top of it.
      if (user.smart_nudge_paused_reason === 'not_helping' && Number.isFinite(utcMs(user.smart_nudge_paused_at))) {
        const openedMs = utcMs(user.last_active_at);
        if (!(Number.isFinite(openedMs) && openedMs > utcMs(user.smart_nudge_paused_at))) continue;
        if (!previewOnly) {
          const restart = {
            smart_nudge_paused_at: null,
            smart_nudge_paused_reason: null,
            smart_nudge_one_a_day_since: now.toISOString(),
            smart_nudge_schedule_dirty: true,
          };
          try {
            await base44.asServiceRole.entities.User.update(user.id, restart);
            Object.assign(user, restart);
            console.log(`[SMART NUDGE] ${email}: opened the app after a not-helping pause, Smart Reminders back on (one a day)`);
          } catch (e: any) {
            // Tried again next run; nothing goes out until it's recorded.
            console.error(`[SMART NUDGE] Could not restart ${email} after the not-helping pause:`, e?.message || e);
            continue;
          }
        }
      }

      // PAUSED AFTER A WEEK AWAY (Anna, Oct 30 2026, replacing the Oct 18
      // 19-day pause): someone who hasn't been around for a week stops getting
      // Smart Reminders and the morning summary. A one-time task they never
      // came back to ("pills, remind me tomorrow at 9") had been asking "did
      // you take your pills?" every day for two weeks. "Around" is opening the
      // app, finishing a task (a notification's Done counts) or answering an
      // alarm (snooze, Later, closing it; one that just rang out doesn't). On
      // day 6 they get one heads-up naming what will pause; at least 20 hours
      // later, from day 7, nothing is planned or sent for them. Any sign of
      // them moves past the pause and the next run plans again. Only Smart
      // Reminders and the summary stop: times they set, events and birthdays
      // still come.
      let awayFromMs = utcMs(user.last_active_at || user.signed_up_at || user.created_date);
      if (lastSignByUser[email] > awayFromMs || !Number.isFinite(awayFromMs)) awayFromMs = lastSignByUser[email] ?? awayFromMs;
      const pausedAtMs = utcMs(user.smart_nudge_paused_at);
      const pausedNow = Number.isFinite(pausedAtMs) && Number.isFinite(awayFromMs) && pausedAtMs > awayFromMs;
      // Back after a pause (even just a Done on a notification): the morning
      // summary goes back on too (cronDailyDigest reads this field).
      if (Number.isFinite(pausedAtMs) && !pausedNow && !previewOnly) {
        await base44.asServiceRole.entities.User.update(user.id, { smart_nudge_paused_at: null, smart_nudge_paused_reason: null })
          .catch((e: any) => console.error(`[SMART NUDGE] Could not clear the pause for ${email}:`, e?.message || e));
        user.smart_nudge_paused_at = null;
      }
      if (Number.isFinite(awayFromMs) && nowMs - awayFromMs >= SMART_WARN_AFTER_MS) {
        if (pausedNow) continue;
        const warnedAtMs = utcMs(user.smart_nudge_pause_warned_at);
        const warned = Number.isFinite(warnedAtMs) && warnedAtMs > awayFromMs;
        if (!warned) {
          if (!previewOnly) {
            // Nothing Smart Reminders has been mentioning: nothing they'd
            // notice goes quiet (times they set keep ringing), so no heads-up,
            // just the pause on schedule.
            const body = pauseNoticeBody(user, tasksByUser[email] || []);
            const notice = body ? await sendPauseNotice(email, body) : 'none needed';
            // Not sent for a passing reason (OneSignal down): tried again next run.
            if (notice) {
              await base44.asServiceRole.entities.User.update(user.id, {
                smart_nudge_pause_warned_at: now.toISOString(),
              }).catch((e: any) => console.error(`[SMART NUDGE] Could not record the pause heads-up for ${email}:`, e?.message || e));
              if (body && notice !== UNSUBSCRIBED) {
                await ledgerRecord(base44, { email, kind: 'general', source: 'smart_pause', notificationId: notice, title: PAUSE_TITLE });
              }
            }
            console.log(`[SMART NUDGE] ${email}: ${Math.round((nowMs - awayFromMs) / DAY_MS)} days away, pause heads-up ${notice ? 'sent' : 'not sent, will retry'}`);
          }
          // The heads-up is this run's one push for them.
          continue;
        }
        if (nowMs - awayFromMs >= SMART_PAUSE_AFTER_MS && nowMs - warnedAtMs >= PAUSE_AFTER_WARNING_MS) {
          if (!previewOnly) {
            await base44.asServiceRole.entities.User.update(user.id, {
              smart_nudge_paused_at: now.toISOString(),
              // Any sign of them ends this one (a not-helping pause waits for an app open).
              smart_nudge_paused_reason: 'away',
              // A fresh plan when they're back, never a week-old one.
              smart_nudge_schedule_dirty: true,
            }).catch((e: any) => console.error(`[SMART NUDGE] Could not record the pause for ${email}:`, e?.message || e));
            console.log(`[SMART NUDGE] ${email}: ${Math.round((nowMs - awayFromMs) / DAY_MS)} days away, Smart Reminders paused`);
          }
          continue;
        }
        // Day 6 after the heads-up: planned as usual until the pause.
      }

      // Their day, not the calendar's: it turns over in the middle of their
      // quiet hours (Oct 12 2026), so a night-shift worker is still on Monday
      // at 2 AM. Plans, "today", and what was already sent today all go by it.
      const dayOf = (ms: number) => theirDayKey(new Date(ms), timeZone, startMin, endMin);
      const todayStr = dayOf(now.getTime());
      const pool = tasksByUser[email];
      const openTaskIds = new Set(pool.map((t: any) => t.id));

      // The plan (written only by planners) and the log of what was sent or
      // skipped (written only by the sending run). What was sent is read from
      // the log, so a re-plan written at the same moment as a send can never
      // make a sent nudge look unsent and go out twice. Sent nudges older
      // than a week are dropped; the rest is history.
      const sentLog = pruneSentLog(user.smart_nudge_sent_log || [], nowMs);
      let schedule: any[] = applySentLog(pruneHistory(user.smart_nudge_schedule || [], nowMs), sentLog);

      // SILENT PUT-OFFS (Anna, Nov 1 2026: "how do we fix arcticwolf's
      // experience and make sure other people aren't bombarded"). A plain
      // notification reports nothing back: no Later, no swipe, no ring-out.
      // So for someone on plain notifications, ignoring Smart Reminders left no
      // trace, and her put-off rule (point 6 in RULES §10: put off on 3
      // different days = a lighter plan) and ARE THEY HELPING? could never see
      // it. arcticwolf444 got 8 on Fri Oct 30 and one callback was mentioned 7
      // times Oct 26-30, none answered, still open. Now: a day (theirs) on
      // which a Smart Reminder about a task went out as a plain notification,
      // and the task is still open after that day ended, is a put-off day for
      // it, like a ring-out on an alarm. Light mentions and roundups don't
      // count. Alarm users are untouched: the phone reports every alarm's
      // answer already.
      if (!onlyEmail && !previewOnly && onPlainNotifications(user)) {
        for (const x of silentPutOffDays(pool, plainSends(schedule, sentLog), dayOf, todayStr)) {
          const fields: any = { put_off_days: x.days };
          try {
            Object.assign(fields, await easeStep({ ...x.task, put_off_days: x.days }, user, nowMs));
          } catch (e: any) {
            console.error(`[SMART NUDGE] Could not judge the eased plan for ${email}:`, e?.message || e);
          }
          try {
            await base44.asServiceRole.entities.Task.update(x.task.id, fields);
            Object.assign(x.task, fields);
            console.log(`[SMART NUDGE] ${email}: "${x.task.title}" got plain Smart Reminders and stayed open on ${x.adds.join(', ')}: put off on ${x.days.length} day(s)${fields.ease_plan ? `, now on the eased plan (${fields.ease_plan.plan})` : ''}`);
          } catch (e: any) {
            console.error(`[SMART NUDGE] Could not record silent put-offs for ${email}:`, e?.message || e);
          }
        }
      }

      // DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts; Anna, Nov 29
      // 2026): each of their days that is over is judged once, for every
      // open task that has a snapshot (taken when its first Smart Reminder
      // went out). A day a Smart Reminder about it went out, and it is still
      // open, is a reminded day, whatever was pressed on the reminder. An
      // edit or a step checked off since the snapshot starts the count over.
      // Nothing is written when nothing changed; a write that fails is tried
      // again next run.
      if (REMINDED_DAYS_LIVE && usesBrief(email) && !onlyEmail && !previewOnly) {
        const sendsByTask = smartSendsByTask(schedule, sentLog);
        for (const t of pool) {
          const had = readRun(t);
          if (!had) continue;
          const sendDays = [...new Set((sendsByTask.get(t.id) || []).map((ms: number) => dayOf(ms)))];
          const dateMs = taskDateMs(t);
          const judged = judgeRun(t, subtasksByParent[t.id] || [], sendDays, todayStr, Number.isFinite(dateMs) ? dayOf(dateMs) : '', now.toISOString());
          if (!judged) continue;
          if (judged.print === had.print && judged.days.join() === had.days.join()) continue;
          try {
            await base44.asServiceRole.entities.Task.update(t.id, { reminded_run: judged });
            t.reminded_run = judged;
            console.log(`[SMART NUDGE] ${email}: "${t.title}" ${judged.days.length
              ? `has had Smart Reminders on ${judged.days.length} day(s) and still isn't done${judged.days.length >= REMINDED_CAP_AFTER ? `, so ${dailyCap(t)} a day from here` : ''}`
              : 'was edited, or a step of it was checked off: its reminded days start over'}`);
          } catch (e: any) {
            console.error(`[SMART NUDGE] Could not record reminded days for ${email}:`, e?.message || e);
          }
        }
      }

      // RIGHT THEN (shared/rightThen.ts; Anna, Nov 30 2026): tasks with a
      // time they set coming up are read once by the model, and for someone
      // on regular notifications a right-then task's two come-backs are
      // booked just before its time (rightThenPass). Only in the scheduled
      // run, so two runs can never book the same one. A failure here costs
      // only the come-backs, never the run.
      if (RIGHT_THEN_LIVE && !onlyEmail && !previewOnly && !replay) {
        try {
          await rightThenPass(base44, user, email, pool, timeZone, nowMs, {
            // No sign of them in 3 days (the away ceiling's own test): nothing is read or added for them.
            away: awayCeilingOf(awayFromMs, nowMs, utcMs(user.signed_up_at || user.created_date), dayOf) !== null,
            // They answered that reminders aren't helping (one a day): no extra come-backs.
            oneADay: user.smart_nudge_one_a_day === true,
          });
        } catch (e: any) {
          console.error(`[SMART NUDGE] Right-then pass failed for ${email}:`, e?.message || e);
        }
      }

      // The brief: a plan made under anything else (the old rulebook prompt, or
      // an older copy of the brief) is thrown out — every nudge it still had
      // waiting is dropped and a new plan is made this run. Only what already
      // went out stays, as history.
      const useBrief = usesBrief(email);
      const briefChanged = useBrief && user.smart_nudge_brief_version !== REMINDER_BRIEF_VERSION;
      if (briefChanged) {
        const dropped = schedule.filter((e: any) => !e.sent).length;
        schedule = schedule.filter((e: any) => e.sent);
        console.log(`[SMART NUDGE] ${email}: plan was not made with the current brief — dropped ${dropped} waiting nudge(s), re-planning`);
        // AN OLDER COPY ANSWERED THEIR LAST "RE-PLAN NOW" (found Nov 15 2026).
        // onTaskUpdate asks this function to re-plan one person the moment a
        // task of theirs changes (kickPlanner), and a function called by
        // another function runs the copy from the last Publish, not the
        // newest one. After a brief change that copy still has the old brief:
        // it threw out the plan made here, made its own under the old wording
        // (never sent: a one-person request doesn't send, and this run drops
        // it), and this run then plans again. Two AI calls per task change
        // instead of one, and old-brief reasons in their saved notes (Anna's
        // account, 9:29:51 and 9:32:02 PM: brief r44 against r47 here). So
        // when the plan being thrown out was made by such a request (planned
        // within a minute after smart_nudge_kick_at), those requests are
        // held off for this person for 6 hours by moving smart_nudge_kick_at
        // ahead: onTaskUpdate only asks when the last ask is over 2 minutes
        // old, so until then a change just marks the plan out of date and
        // the next scheduled run (always the newest copy, 10 minutes at most)
        // plans it. Nothing reaches them later than it did: the old copy's
        // plan was being replaced at that same run anyway. After 6 hours one
        // request goes through again; if the copies match by then (a Publish)
        // it stays on, if not it is held off again. Scheduled runs only.
        const kickMs = utcMs(user.smart_nudge_kick_at);
        const plannedMs = utcMs(user.smart_nudge_planned_at);
        if (!onlyEmail && user.smart_nudge_brief_version && Number.isFinite(kickMs) && Number.isFinite(plannedMs)
          && plannedMs >= kickMs && plannedMs - kickMs <= 60 * 1000) {
          try {
            await base44.asServiceRole.entities.User.update(user.id, { smart_nudge_kick_at: new Date(nowMs + 6 * 60 * 60 * 1000).toISOString() });
            console.log(`[SMART NUDGE] ${email}: an older copy (${user.smart_nudge_brief_version}) answered their last re-plan request — holding those requests for 6 hours`);
          } catch (e: any) {
            console.error(`[SMART NUDGE] Could not hold re-plan requests for ${email}:`, e?.message || e);
          }
        }
      }

      // ARE THEY HELPING? (Anna, Oct 31 2026: some people keep pressing Later
      // or snooze on Smart Reminders without ever finishing, and never open
      // the app, so nobody could tell whether the reminders help them or are
      // just noise; "helping" = the task got finished that same day.) Someone
      // with a week of Smart Reminders who, in the last 7 days, put them off
      // (Later, a snooze, Home/Back) on 4 or more different days and finished
      // fewer than a quarter of those tasks the day they put them off, is asked
      // once: "Are your reminders helping?" Yes / No, a push with two buttons,
      // or on full-screen alarms from build 44 an alarm with Yes / No (the app
      // records the answer: remindersHelping). Not within 30
      // days of the last ask or answer, not on one a day, not while paused.
      // No answer 3 days after it (a ring-out, a swipe, anything): asked once
      // more, always as a plain push, if all of the above still holds; no
      // answer to that either, and the 30 days count from the second ask.
      // Yes changes nothing. No = ONE A DAY (below). If a week of one a day
      // still gets none of the reminded tasks finished the same day (3 or more
      // went out), one plain push says they're paused and opening the app
      // starts them again (PAUSED BECAUSE THEY WEREN'T HELPING, above). Not
      // anyone who opened the app in the last 2 days: they stay on one a day.
      // Scheduled runs only, never during a week away (that has its own
      // heads-up), never in the morning summary's hour, through the send
      // ledger's spacing. Either push is this run's one push for them.
      const oneADay = user.smart_nudge_one_a_day === true;
      const awayNow = Number.isFinite(awayFromMs) && nowMs - awayFromMs >= SMART_WARN_AFTER_MS;
      if (!onlyEmail && !previewOnly && !awayNow) {
        const askStage = helpAskStage(user, nowMs);
        const sentDays = new Set(sentLog.filter((l: any) => l && !l.skip).map((l: any) => dayOf(utcMs(l.at))));
        const mayAsk = !oneADay && nowMs >= HELP_ASK_FROM && !!askStage && sentDays.size >= 4;
        const trialMs = utcMs(user.smart_nudge_one_a_day_since);
        const mayPause = oneADay && Number.isFinite(trialMs) && nowMs - trialMs >= HELP_TRIAL_MS;
        if (mayAsk || mayPause) {
          const look = helpingLook({
            user, schedule, sentLog, rows: mayAsk ? await choicesFor(email) : [],
            taskById, timeZone, dayOf, nowMs,
            completions: completionsByUser[email] || [],
          });
          const which: 'ask' | 'pause' | '' = mayAsk && look.would_ask ? 'ask' : mayPause && look.trial?.would_pause ? 'pause' : '';
          // (Until Nov 11 2026 this also waited out the hour after they woke
          // up, for the morning summary. The summary is gone.)
          const morningHold = waitingForWake(user, now, timeZone, todayStr, quiet.endMin, dayOf);
          if (which && !morningHold) {
            // As it is now, not as the run read it: answered, asked, put back
            // to normal or opened the app in the meantime.
            const fresh = await freshUser(base44, user);
            const openedMs = utcMs(fresh?.last_active_at);
            const openedLately = Number.isFinite(openedMs) && nowMs - openedMs < HELP_PAUSE_IF_AWAY_MS;
            const stillSo = !!fresh && (which === 'ask'
              ? fresh.smart_nudge_one_a_day !== true && helpAskStage(fresh, nowMs) === askStage
              : fresh.smart_nudge_one_a_day === true && !Number.isFinite(utcMs(fresh.smart_nudge_paused_at)) && !openedLately);
            const gate = stillSo ? await ledgerCheck(base44, { email, kind: 'general' }) : { allowed: false };
            if (stillSo && gate.allowed) {
              const nowIso = now.toISOString();
              // Recorded BEFORE the push goes, so a save that fails can never
              // send the same question or pause notice again on the next run;
              // undone if the push doesn't go.
              // The second ask (no answer to the first) keeps the first's time and
              // stamps its own; a new first ask starts the pair over.
              const again = which === 'ask' && askStage === 'again';
              const mark: any = which === 'ask'
                ? (again ? { smart_nudge_help_reasked_at: nowIso } : { smart_nudge_help_asked_at: nowIso, smart_nudge_help_reasked_at: null })
                : { smart_nudge_paused_at: nowIso, smart_nudge_paused_reason: 'not_helping', smart_nudge_schedule_dirty: true };
              const undo: any = which === 'ask'
                ? (again
                  ? { smart_nudge_help_reasked_at: fresh.smart_nudge_help_reasked_at || null }
                  : { smart_nudge_help_asked_at: fresh.smart_nudge_help_asked_at || null, smart_nudge_help_reasked_at: fresh.smart_nudge_help_reasked_at || null })
                : { smart_nudge_paused_at: null, smart_nudge_paused_reason: null };
              let marked = false;
              try {
                await base44.asServiceRole.entities.User.update(user.id, mark);
                marked = true;
              } catch (e: any) {
                console.error(`[SMART NUDGE] Could not record ${which === 'ask' ? 'the helping question' : 'the not-helping pause'} for ${email}, not sending it:`, e?.message || e);
              }
              // On full-screen alarms, on a build whose alarm screen shows the
              // push's Yes / No: the first ask rings. Everyone else, and the
              // second ask always: the push.
              const ringIt = which === 'ask' && !again && fresh.alarm_mode === 'alarm' && fresh.app_platform === 'android' &&
                Number(fresh.app_build) >= HELP_ALARM_FROM_BUILD;
              const outcome = marked ? await sendHelpPush(email, which, nowIso, ringIt) : false;
              if (outcome) {
                if (outcome === UNSUBSCRIBED) {
                  // Nothing reaches this phone: the account rests until they're
                  // back (push_unreachable_at). The question waits for then (it
                  // wasn't seen); the pause stays.
                  await base44.asServiceRole.entities.User.update(user.id, { push_unreachable_at: nowIso, ...(which === 'ask' ? undo : {}) })
                    .catch((e: any) => console.error(`[SMART NUDGE] Could not mark ${email} unreachable:`, e?.message || e));
                } else {
                  await ledgerRecord(base44, { email, kind: 'general', source: 'smart_helping', notificationId: outcome, title: which === 'ask' ? HELP_ASK_TITLE : HELP_PAUSE_TITLE });
                  // Kept for counting (Anna, Nov 1 2026: "keep tabs on how many
                  // times the 'are your reminders helping' alarms happen"); the
                  // ledger is pruned after 3 days. The owner's daily note counts
                  // the alarms (cronRefillReminders).
                  await base44.asServiceRole.entities.AppEvent.create({
                    event: 'reminders_helping_sent',
                    user_email: String(email || '').toLowerCase(),
                    props: { as: ringIt ? 'alarm' : 'push', stage: which === 'pause' ? 'pause' : (again ? 'again' : 'first'), at: nowIso },
                  }).catch((e: any) => console.error(`[SMART NUDGE] Could not log the helping send for ${email}:`, e?.message || e));
                }
                console.log(`[SMART NUDGE] ${email}: ${which === 'ask' ? `asked "${HELP_ASK_TITLE}"${again ? ' again (no answer to the first)' : ''} (put off on ${look.press_days} days, ${look.finished_pairs} of ${look.pairs} finished that day)` : `paused, not helping (${look.trial?.reminders_in_window} sent this week, none finished that day)`}${outcome === UNSUBSCRIBED ? ' — phone not reachable' : ''}`);
                continue;
              }
              // OneSignal failed for a passing reason: undone, tried again next run.
              if (marked) {
                await base44.asServiceRole.entities.User.update(user.id, undo)
                  .catch((e: any) => console.error(`[SMART NUDGE] Could not undo ${which} for ${email}:`, e?.message || e));
              }
            }
          }
        }
      }
      // ONE A DAY (they answered No to ARE THEY HELPING?): one Smart Reminder a
      // day, in all, enforced here and again right before a send, not left to
      // the planner (it's told, and picks the single most worthwhile one).
      // Once today's has gone out, nothing more is planned or sent until their
      // next day. Times they set, events and birthdays aren't Smart Reminders
      // and aren't touched.
      if (oneADay && !previewOnly && sentLog.some((l: any) => l && !l.skip && dayOf(utcMs(l.at)) === todayStr)) continue;
      // A DAILY CEILING AFTER THREE DAYS AWAY (shared/awayCeiling.ts; Anna,
      // Nov 25 2026: "Fix"): no sign of them for 3 days (the same signs as the
      // week-away pause above: awayFromMs) = at most AWAY_DAILY_CEILING Smart
      // Reminders in their day, enforced here and again right before a send,
      // and told to the planner (AWAY N DAYS in briefData), which spends them
      // on what matters most. Once today's are out, nothing more is planned
      // or sent until their next day. Not on one a day (that is fewer
      // already). Times they set, events and birthdays aren't Smart Reminders
      // and aren't touched.
      // ONE A DAY FOR SOMEONE NOT BACK SINCE THEIR FIRST DAY (same file; Anna,
      // Nov 25 2026: "uh well fix that"): no sign of them since the day they
      // joined = at most one Smart Reminder a day from their second day on.
      const joinedMs = utcMs(user.signed_up_at || user.created_date);
      const ceiling = oneADay ? null : awayCeilingOf(awayFromMs, nowMs, joinedMs, dayOf);
      const awayCeiling = ceiling ? ceiling.cap : null;
      const smartSentToday = smartSentOn(sentLog, dayOf, todayStr);
      if (awayCeiling !== null && !previewOnly && smartSentToday >= awayCeiling) continue;

      // Is the plan out of date? Something the planner reads changed after it
      // was made: onTaskUpdate marked it (the flag, or a newer mark time), a
      // task was added after it, or an "at" task's time went by without it
      // being done — it just joined the pool as overdue and has to be planned
      // now, not tomorrow.
      const plannedAtMs = utcMs(user.smart_nudge_planned_at) || 0;
      const dirtyAtMs = utcMs(user.smart_nudge_dirty_at);
      const joinedSincePlan = pool.some((t: any) => {
        if (isAtTime(t)) {
          const at = pinnedMoment(t);
          if (Number.isFinite(at) && at > plannedAtMs && at <= nowMs) return true;
        }
        const created = utcMs(t.created_date);
        return Number.isFinite(created) && created > plannedAtMs;
      });
      // …or something the planner reads on a task (or its steps) is different
      // from what the plan was made from, however it changed — a date moved on
      // the task card never tells onTaskUpdate, for one. Each plan stores a
      // short fingerprint of every task it saw; bookkeeping (booked pushes,
      // swipe counters, a rhythm's next ping) isn't part of it.
      const prints = currentPrints(pool, subtasksByParent);
      const storedPrints = user.smart_nudge_plan_prints && typeof user.smart_nudge_plan_prints === 'object'
        ? user.smart_nudge_plan_prints : null;
      const changedSincePlan = !!storedPrints && Object.entries(prints).some(([id, fp]) => storedPrints[id] !== fp);
      const stale = !!user.smart_nudge_schedule_dirty ||
        (Number.isFinite(dirtyAtMs) && dirtyAtMs > plannedAtMs) ||
        joinedSincePlan || changedSincePlan || briefChanged;
      // When it asked to look again (ONE NUDGE AT A TIME, top of file): set by
      // each look, and set to "now" whenever its nudge goes out or is skipped.
      const lookAtMs = utcMs(user.smart_nudge_look_at);
      const lookSet = Number.isFinite(lookAtMs) && user.smart_nudge_schedule_date === todayStr;
      // A few seconds' grace: a look asked for "an hour from now" is stamped
      // an exact number of minutes after the run that asked, and each run
      // starts a few hundredths of a second apart, so the run it was meant
      // for could find it 0.1 seconds in the future and leave it to the next
      // one, ten minutes on (Nov 16 2026: a look due 5:09:19.564 PM missed
      // the run that started at 5:09:19.422).
      const lookDue = lookSet && lookAtMs <= nowMs + 5 * 1000;
      const hasValidSchedule = user.smart_nudge_schedule_date === todayStr && !stale && !lookDue &&
        (schedule.length > 0 || lookSet);

      // A one-person request only re-plans an out-of-date plan.
      if (onlyEmail && hasValidSchedule && !previewOnly && !replanNow) continue;

      // A second look. The day's plan is made once, so when every nudge in it
      // has gone out and a task it nudged is still open, nothing else came for
      // the rest of the day — the planner never found out its nudge didn't do
      // the job (a new user's "take my Zoloft" got one morning nudge, then
      // silence). So once today's plan has run out, a task it nudged is still
      // open, the last nudge went out at least an hour ago and there's an hour
      // or more before quiet hours, the planner is asked again. It sees those
      // tasks as already nudged and decides for itself whether a check-in is
      // worth it, and when. At most once every 90 minutes. (It was 3 hours
      // after the last nudge, which put a missed morning pill's check-in in
      // the afternoon.)
      const SINCE_LAST_NUDGE = 60 * 60 * 1000;
      const SINCE_LAST_LOOK = 90 * 60 * 1000;
      const todaysEntries = schedule.filter((e: any) =>
        e.send_at && dayOf(utcMs(e.send_at)) === todayStr);
      const planRanOut = todaysEntries.length > 0 && todaysEntries.every((e: any) => e.sent);
      const nudgedStillOpen = todaysEntries.some((e: any) =>
        e.sent && !e.skipped_reason && entryTaskIds(e).some((id: string) => openTaskIds.has(id)));
      const lastSentMs = Math.max(0, ...todaysEntries
        .filter((e: any) => e.sent_at && !e.skipped_reason)
        .map((e: any) => utcMs(e.sent_at) || 0));
      const nowLocalMin = localMinutesOfDay(now, timeZone);
      // Minutes until quiet hours start, even when they start after midnight
      // (1 AM, or 8 AM for someone who sleeps days). Counting only to midnight
      // read 11 PM as "an hour left" for someone up until 8 AM (Oct 12 2026).
      const minsBeforeQuiet = startMin === endMin
        ? 24 * 60 - nowLocalMin
        : isInQuietHours(now, startMin, endMin, timeZone) ? 0 : (startMin - nowLocalMin + 24 * 60) % (24 * 60);
      const secondLook = !onlyEmail && !lookSet && hasValidSchedule && planRanOut && nudgedStillOpen &&
        nowMs - lastSentMs >= SINCE_LAST_NUDGE &&
        nowMs - plannedAtMs >= SINCE_LAST_LOOK &&
        minsBeforeQuiet >= 60;

      // Are they landing? The day's plan was made expecting its nudges to be
      // seen. When two of today's have gone out since they last looked at the
      // app and more are still planned, the rest aren't sent blind: the
      // planner looks again, now knowing they haven't been seen, and decides
      // what (if anything) is still worth their attention today. Once per
      // unseen nudge: after the new plan, it takes another one going unseen.
      const seenMs = utcMs(user.last_active_at);
      const unseenSentMs = todaysEntries
        .filter((e: any) => e.sent && !e.skipped_reason)
        .map((e: any) => utcMs(e.sent_at || e.send_at))
        .filter((ms: number) => Number.isFinite(ms) && !(Number.isFinite(seenMs) && ms <= seenMs));
      const lastUnseenMs = unseenSentMs.length ? Math.max(...unseenSentMs) : NaN;
      const notLanding = !onlyEmail && hasValidSchedule &&
        todaysEntries.some((e: any) => !e.sent) &&
        unseenSentMs.length >= 2 && Number.isFinite(lastUnseenMs) && plannedAtMs < lastUnseenMs;
      if (notLanding) {
        console.log(`[SMART NUDGE] ${email}: ${unseenSentMs.length} of today's nudges went out since they last looked — re-planning before sending more`);
      }

      if (!hasValidSchedule || secondLook || notLanding || previewOnly || replanNow) {
        // Everything the app sends them today, from every sender (the send
        // ledger keeps three days), and how much has gone out since they last
        // looked at the app: the planner budgets their attention for the whole
        // day, not just its own nudges.
        const localMin = localMinutesOfDay(now, timeZone);
        const dayStartMs = nowMs - localMin * 60 * 1000;
        const dayPushes: { at: number; title: string; mine: boolean; taskId?: string; kind?: string; answer?: { choice: string; at: number; how?: string }; answers?: { choice: string; at: number; how?: string; minutes?: number }[] }[] = [];
        let sentSinceSeen = 0;
        try {
          const ledgerFrom = Math.min(dayStartMs, Number.isFinite(seenMs) ? Math.max(seenMs, nowMs - 3 * DAY_MS) : dayStartMs);
          const rows = await filterAll(base44.asServiceRole.entities.NotificationLedger, {
            user_email: email,
            send_at: { $gte: new Date(ledgerFrom).toISOString() },
          });
          for (const r of rows) {
            const at = utcMs(r.send_at);
            if (!Number.isFinite(at)) continue;
            // Alerts to the owner about the app itself (cronRefillReminders,
            // kind owner_*) are not reminders: on Anna's own phone account they
            // were being counted in her day ("five notifications have gone
            // out since the last app opening", two of them owner alerts) and
            // helped talk the planner into stopping for the day (Nov 15 2026).
            if (String(r.kind || '').startsWith('owner_')) continue;
            // REPLAY: a Smart Reminder after that moment hadn't been picked yet.
            if (replay && at > nowMs && r.kind === 'smart_nudge') continue;
            if (at <= nowMs && Number.isFinite(seenMs) && at > seenMs) sentSinceSeen++;
            if (at >= dayStartMs && at < dayStartMs + DAY_MS) {
              dayPushes.push({ at, title: String(r.title || r.kind || 'a notification').slice(0, 80), mine: r.kind === 'smart_nudge', taskId: r.task_id ? String(r.task_id) : '', kind: String(r.kind || '') });
            }
          }
          dayPushes.sort((a, b) => a.at - b.at);
          // What they did with each one, as their phone reported it (the task's
          // last_alarm_choice): the newest notification for that task at or
          // before the answer carries it. An answer is proof they saw it, app
          // opened or not. Until Nov 15 2026 the planner was only told "they
          // have not opened the app since", so a day of alarms each answered
          // with Later within seconds read as nobody looking, and it stopped
          // for the day (Anna: "Smart reminders is being dumb as fuck").
          {
            const withTask = new Set(dayPushes.map((p) => p.taskId).filter(Boolean));
            for (const t of allTasks) {
              if (!t?.id || !withTask.has(String(t.id))) continue;
              const c = t.last_alarm_choice;
              const cAt = utcMs(c?.at);
              if (!c?.choice || !Number.isFinite(cAt)) continue;
              let hit: any = null;
              for (const p of dayPushes) {
                if (p.taskId === String(t.id) && p.at <= nowMs && p.at <= cAt + 60 * 1000 && cAt - p.at < 6 * 60 * 60 * 1000) hit = p;
              }
              if (hit) hit.answer = { choice: String(c.choice), at: cAt, how: c.how ? String(c.how) : '' };
            }
          }
          // PLANNER V2, 1: every answer of the day, each on the reminder it
          // answered (the newest one about that task at or before it), in the
          // order they came. A replay only sees answers made by its moment.
          if (plannerV2) {
            const seenKeys = new Set<string>();
            const answers: { taskId: string; choice: string; at: number; how: string; minutes: number }[] = [];
            for (const r of await choicesFor(email)) {
              const pr = r?.props || {};
              const cAt = utcMs(pr.at || r?.created_date);
              const taskId = String(pr.task_id || '');
              const choice = String(pr.choice || '');
              if (!taskId || !choice || !Number.isFinite(cAt) || cAt < dayStartMs - 60 * 1000 || cAt > nowMs + 60 * 1000) continue;
              const key = pr.report_id ? `r:${pr.report_id}` : `${taskId}|${choice}|${cAt}`;
              if (seenKeys.has(key)) continue;
              seenKeys.add(key);
              answers.push({ taskId, choice, at: cAt, how: pr.how ? String(pr.how) : '', minutes: Number(pr.minutes) || 0 });
            }
            answers.sort((a, b) => a.at - b.at);
            for (const c of answers) {
              let hit: any = null;
              for (const p of dayPushes) {
                if (p.taskId === c.taskId && p.at <= nowMs && p.at <= c.at + 60 * 1000 && c.at - p.at < 6 * 60 * 60 * 1000) hit = p;
              }
              if (hit) (hit.answers = hit.answers || []).push({ choice: c.choice, at: c.at, how: c.how, minutes: c.minutes });
            }
          }
        } catch (e) {
          console.error(`[SMART NUDGE] ${email}: today's notifications unavailable:`, e);
        }

        // THE LAST 7 DAYS (WEEK_LINE_LIVE, top of file): what the whole app
        // sent them on each of their last 7 days, how much of it was Smart
        // Reminders' own, and every sign of them on each day; and the count
        // since the last sign of them (awayFromMs, the week-away pause's own
        // measure). The send ledger keeps 3 days; older pushes are its
        // AppEvent 'reminder_sent' rows (shared/sendLedger.ts, ledgerPrune).
        // A replay sees only what came before its moment.
        let weekLines: string[] | null = null;
        let weekSince = '';
        if (WEEK_LINE_LIVE && plannerV2 && useBrief && !(replay && body?.week_line === false)) {
          try {
            const weekFrom = nowMs - 7 * DAY_MS;
            const sends = new Map<string, { at: number; mine: boolean }>();
            let unnamed = 0;
            const addSend = (id: string, at: number, kind: string) => {
              if (!Number.isFinite(at) || at < weekFrom || at > nowMs || kind.startsWith('owner_')) return;
              sends.set(id || `n${unnamed++}`, { at, mine: kind === 'smart_nudge' });
            };
            const ledgerWeek = await filterAll(base44.asServiceRole.entities.NotificationLedger, {
              user_email: email,
              send_at: { $gte: new Date(weekFrom).toISOString() },
            });
            for (const r of ledgerWeek) addSend(String(r?.notification_id || ''), utcMs(r?.send_at), String(r?.kind || ''));
            const evWeek = await filterAll(base44.asServiceRole.entities.AppEvent, {
              user_email: email,
              event: { $in: ['reminder_sent', 'session_start'] },
              created_date: { $gte: new Date(weekFrom - DAY_MS).toISOString() },
            });
            const opens: number[] = [];
            for (const ev of evWeek) {
              const p = ev?.props && typeof ev.props === 'object' ? ev.props : {};
              if (ev?.event === 'reminder_sent') {
                const id = String(p.id || '');
                if (id && sends.has(id)) continue;
                addSend(id, utcMs(p.send_at) || utcMs(ev?.created_date), String(p.kind || ''));
              } else {
                const at = utcMs(ev?.created_date);
                if (Number.isFinite(at) && at >= weekFrom && at <= nowMs) opens.push(at);
              }
            }
            if (Number.isFinite(seenMs) && seenMs >= weekFrom && seenMs <= nowMs) opens.push(seenMs);
            const done = (completionsByUser[email] || []).map((c) => c.at).filter((at) => at >= weekFrom && at <= nowMs);
            const answered = (await choicesFor(email))
              .filter((r: any) => String(r?.props?.choice || '') && String(r?.props?.choice) !== 'ignored')
              .map((r: any) => utcMs(r?.props?.at || r?.created_date))
              .filter((at: number) => Number.isFinite(at) && at >= weekFrom && at <= nowMs);
            const days: string[] = [];
            for (let i = 6; i >= 0; i--) { const k = dayOf(nowMs - i * DAY_MS); if (!days.includes(k)) days.push(k); }
            const label = (k: string) => {
              try { return new Date(`${k}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }); } catch { return k; }
            };
            const sendList = [...sends.values()];
            weekLines = days.map((k) => {
              const onDay = sendList.filter((s) => dayOf(s.at) === k);
              const mine = onDay.filter((s) => s.mine).length;
              const opened = opens.some((at) => dayOf(at) === k);
              const fin = done.filter((at) => dayOf(at) === k).length;
              const ans = answered.filter((at: number) => dayOf(at) === k).length;
              const signs = [opened ? 'they opened the app' : '', fin ? `finished ${fin}` : '', ans ? `answered ${ans}` : ''].filter(Boolean);
              return `- ${k === todayStr ? 'Today so far' : label(k)}: ${onDay.length} notification${onDay.length === 1 ? '' : 's'} (${mine} from you); ${signs.length ? signs.join(', ') : 'no sign of them'}`;
            });
            if (Number.isFinite(awayFromMs) && awayFromMs <= nowMs) {
              const since = sendList.filter((s) => s.at > awayFromMs);
              let when = '';
              try { when = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(awayFromMs)); } catch { when = new Date(awayFromMs).toISOString(); }
              weekSince = awayFromMs < weekFrom
                ? `No sign of them in more than 7 days (the last was ${when}): all of the above went out since.`
                : `Since the last sign of them (${when}): ${since.length} notification${since.length === 1 ? '' : 's'}, ${since.filter((s) => s.mine).length} of them from you.`;
            }
          } catch (e) {
            weekLines = null;
            weekSince = '';
            console.error(`[SMART NUDGE] ${email}: the last 7 days unavailable:`, e);
          }
        }

        // Nudges from today already queued to go out within the next half
        // hour stay queued (the planner is told about them), as long as every
        // task they name is still open and still ours. Anything left over from
        // an earlier day is dropped, as before. Not when they aren't being
        // seen: then nothing goes out unless this new plan says so.
        const queued = (notLanding || briefChanged) ? [] : schedule.filter((e: any) => {
          if (e.sent) return false;
          const at = utcMs(e.send_at);
          const ids = entryTaskIds(e);
          return Number.isFinite(at) && at <= nowMs + QUEUED_KEEP_MS &&
            dayOf(at) === todayStr &&
            ids.length > 0 && ids.every((id: string) => openTaskIds.has(id));
        });

        // The brief planner is told when a business named in a task is open
        // (mapsDistance.ts, Business hours). Looked up once per task, near
        // home, and saved on it; a few per run so a big list can't stall it.
        if (useBrief) {
          let looked = 0;
          for (const t of [...pool, ...(fixedByUser[email] || [])]) {
            if (looked >= 3) break;
            if (!t.business_name) continue;
            // With the address they gave, when there is one (businessQuery);
            // hours found with a different search are looked up again.
            const wanted = businessQuery(t.business_name, t.location);
            const age = nowMs - (utcMs(t.business_hours?.checked_at) || 0);
            const lookedWith = t.business_hours?.query || t.business_name;
            if (t.business_hours && age < BUSINESS_HOURS_MAX_AGE_MS && lookedWith === wanted) continue;
            looked++;
            const hours = await lookupBusinessHours(wanted, getHomeOrigin(user));
            if (!hours) continue;
            t.business_hours = hours;
            try { await base44.asServiceRole.entities.Task.update(t.id, { business_hours: hours }); }
            catch (e) { console.error(`[BUSINESS HOURS] could not save hours for ${t.id}:`, e); }
          }
        }

        // Families and time estimates (Anna, Oct 10 2026; see
        // logTaskCompletion.recordCompletionHabit). Every open task gets its
        // family, the same chore however it's worded or whose it is, so "Put
        // away my laundry" and "Put away Antonio's laundry" share one time
        // estimate and one habit. Only tasks without one yet, at most 25 a
        // run. Then, when a timed session (Sprints / Launchpad) has ended
        // since the last look, the middle session per family becomes the time
        // estimate on that family's open tasks (the card shows it; the planner
        // reads it).
        if (useBrief) {
          const mine: any[] = [...pool, ...(fixedByUser[email] || [])];
          const habitsNow: Record<string, any> = user.task_habits || {};
          const unlabeled = mine.filter((t: any) => !t.task_family && !t.parent_task_id && String(t.title || '').trim());
          if (unlabeled.length) {
            try {
              const existing = [...new Set([
                ...Object.keys(habitsNow).filter((k) => !k.startsWith('_')),
                ...mine.map((t: any) => t.task_family).filter(Boolean),
              ])].slice(0, 80) as string[];
              const got = await assignTaskFamilies(unlabeled.map((t: any) => ({ id: t.id, title: t.title, said: t.original_input })), existing);
              for (const t of unlabeled) {
                const fam = got[t.id];
                if (!fam) continue;
                const mins = Number(habitsNow[fam]?.minutes) || 0;
                t.task_family = fam;
                if (mins) t.typical_minutes = mins;
                await base44.asServiceRole.entities.Task.update(t.id, mins ? { task_family: fam, typical_minutes: mins } : { task_family: fam }).catch(() => {});
              }
            } catch (e) {
              console.error(`[FAMILIES] could not sort ${email}'s tasks:`, e);
            }
          }
          try {
            const latest = await base44.asServiceRole.entities.FocusSessionLog.filter({ user_email: email }, '-completed_at', 1);
            const latestMs = utcMs(latest?.[0]?.completed_at);
            const seenMs = utcMs(habitsNow._minutes_at);
            if (Number.isFinite(latestMs) && !(Number.isFinite(seenMs) && seenMs >= latestMs)) {
              const logs = await base44.asServiceRole.entities.FocusSessionLog.filter({ user_email: email }, '-completed_at', 300);
              const done = await base44.asServiceRole.entities.Task.filter({ created_by: email, status: 'completed' }, '-updated_date', 300);
              const famById: Record<string, string> = {};
              const famByTitle: Record<string, string> = {};
              for (const t of [...(done || []), ...mine]) {
                if (!t?.task_family) continue;
                famById[t.id] = t.task_family;
                famByTitle[String(t.title || '').trim().toLowerCase()] = t.task_family;
              }
              // Sessions on tasks finished before families existed ("Do laundry"
              // in August) get their family from the model too, so old timed
              // sessions count. At most 25 different titles a run.
              const loose = [...new Set((logs || [])
                .filter((l: any) => Number(l.duration_seconds) >= 60 && !famById[l.task_id]
                  && !famByTitle[String(l.task_title || '').trim().toLowerCase()])
                .map((l: any) => String(l.task_title || '').trim()).filter(Boolean))].slice(0, 25) as string[];
              if (loose.length) {
                const known = [...new Set([
                  ...Object.keys(habitsNow).filter((k) => !k.startsWith('_')),
                  ...Object.values(famByTitle),
                ])].slice(0, 80) as string[];
                const got = await assignTaskFamilies(loose.map((title, i) => ({ id: `s${i}`, title })), known)
                  .catch(() => ({} as Record<string, string>));
                loose.forEach((title, i) => { if (got[`s${i}`]) famByTitle[title.toLowerCase()] = got[`s${i}`]; });
              }
              const secsByFam: Record<string, number[]> = {};
              for (const l of logs || []) {
                const fam = famById[l.task_id] || famByTitle[String(l.task_title || '').trim().toLowerCase()];
                // Under a minute is a session started by mistake, not the task.
                if (!fam || !(Number(l.duration_seconds) >= 60)) continue;
                (secsByFam[fam] ||= []).push(Number(l.duration_seconds));
              }
              const fresh = (await base44.asServiceRole.entities.User.filter({ email }, '-created_date', 1))?.[0] || user;
              const habits: Record<string, any> = { ...(fresh.task_habits || {}) };
              for (const [fam, secs] of Object.entries(secsByFam)) {
                const s = [...secs].sort((a, b) => a - b);
                const mid = Math.floor(s.length / 2);
                const middle = s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
                habits[fam] = { ...(habits[fam] || {}), minutes: Math.max(1, Math.round(middle / 60)) };
              }
              habits._minutes_at = new Date(latestMs).toISOString();
              await base44.asServiceRole.entities.User.update(user.id, { task_habits: habits });
              user.task_habits = habits;
              for (const t of mine) {
                const mins = Number(habits[t.task_family]?.minutes) || 0;
                if (mins && Number(t.typical_minutes) !== mins) {
                  t.typical_minutes = mins;
                  await base44.asServiceRole.entities.Task.update(t.id, { typical_minutes: mins }).catch(() => {});
                }
              }
            }
          } catch (e) {
            console.error(`[FAMILIES] could not update ${email}'s time estimates:`, e);
          }
        }

        // This call's own answers (passed, prompt, look-again, hold end):
        // never read from the module-level variables, which another request
        // in the same isolate can overwrite meanwhile (PlanOut).
        const planOut = newPlanOut();
        const newEntries = await generateDailySchedule(pool, {
          out: planOut,
          nowMs,
          localMin,
          timeZone,
          quietStartMin: startMin,
          quietEndMin: endMin,
          subtasksByParent,
          events: eventsByUser[email] || [],
          homeOrigin: getHomeOrigin(user),
          aboutMe: user.about_me || '',
          avoidTolls: user.commute_avoid_tolls === true,
          nudgeHistory: nudgeHistoryFor(schedule, todayStr, dayOf),
          pastNudges: pastNudgesFor(schedule),
          // FIRST WIN (top of firstWinFor). Never allowed to stop a plan.
          firstWin: (() => {
            try {
              return firstWinFor(user, pool, schedule, nowMs, timeZone, startMin, endMin);
            } catch (e) {
              console.error(`[SMART NUDGE] first win check failed for ${email}:`, e);
              return null;
            }
          })(),
          queued,
          // Nudges that went out in the last 45 minutes: new ones keep their distance.
          recentSent: schedule
            .filter((e: any) => e.sent && !e.skipped_reason)
            .map((e: any) => utcMs(e.sent_at || e.send_at))
            .filter((ms: number) => Number.isFinite(ms) && nowMs - ms < 45 * 60 * 1000),
          work: workContext(user, shiftsByUser[email] || [], now, timeZone),
          doneToday: (completionsByUser[email] || [])
            .filter((c) => dayOf(c.at) === todayStr)
            .sort((a, b) => a.at - b.at)
            // With its own set time when it has one: three tasks all named
            // "Take heart pill" (10 AM, 3 PM, 8 PM) read as one, and after
            // one was checked off the planner wrote "which dose is unclear;
            // avoid prompting an additional dose" and never brought the 3 PM
            // one back (Anna, Nov 15 2026: "leaving things out ... is a HUGE NO").
            .map((c) => (c.title && c.anchor && hhmmLabel(c.anchor) ? `${c.title} (the one set for ${hhmmLabel(c.anchor)})` : c.title))
            .filter(Boolean),
          showReactions: hasEnoughHistory(email),
          dayPushes,
          lastSeenMs: seenMs,
          dayStart: dayStartLine(user, now, timeZone, todayStr, seenMs, quiet.endMin, dayOf),
          // Joined in the last day and nothing from Smart Reminders has reached
          // them yet (Anna, Oct 22 2026: a dateless first task gets a reminder
          // the same day; Becky's first task went 25 days without one).
          newAccount: previewAsNew || (() => {
            const made = utcMs(user.signed_up_at || user.created_date);
            return Number.isFinite(made) && nowMs - made < DAY_MS && !sentLog.some((l: any) => l && !l.skip);
          })(),
          // The open tasks NEW HERE does not count (shared/nextRound.ts; Anna,
          // Dec 8 2026: "Quiet next round"): a repeating task's next round
          // whose day is still ahead. Never allowed to stop a plan.
          laterRounds: (() => {
            try {
              return new Set<string>(pool.filter((t: any) => {
                const ms = taskDateMs(t);
                return !countsOnDayOne(t, roundIds, Number.isFinite(ms) ? dayOf(ms) : '', todayStr);
              }).map((t: any) => String(t.id)));
            } catch (e) {
              console.error(`[SMART NUDGE] next rounds could not be worked out for ${email}:`, (e as any)?.message || e);
              return new Set<string>();
            }
          })(),
          // Joined in the last 3 days, past their first day, and not back in
          // the app since that first day (Anna, Nov 2 2026, yes to "someone who
          // joined in the last 3 days and hasn't been back should get one
          // well-timed mention today, aimed at getting them to open the app
          // and finish one small thing"). On Nov 2 the planner left Jordan,
          // Connie and Caterina alone on their second day: no deadline, "no
          // cost of waiting", or their own 9 AM reminder had already gone out.
          earlyDays: (() => {
            const made = utcMs(user.signed_up_at || user.created_date);
            if (!Number.isFinite(made) || nowMs - made >= 3 * DAY_MS) return false;
            const firstDay = dayOf(made);
            if (firstDay === todayStr) return false; // still day one: NEW HERE
            return !Number.isFinite(seenMs) || dayOf(seenMs) <= firstDay;
          })(),
          sentSinceSeen,
          plainNotifications: onPlainNotifications(user),
          // Their alarms ring with the sound that reads the reminder aloud
          // (THEIR ALARMS ARE READ OUT LOUD, in briefData).
          spokenAlarm: !onPlainNotifications(user) && String(user.alarm_sound_url || '').trim() === 'speak:',
          oneADay,
          awayCeiling: ceiling === null ? null : { days: awayDays(awayFromMs, nowMs), cap: ceiling.cap, sent: smartSentToday, why: ceiling.why, joinedMs },
          weekLines,
          weekSince,
          seenCountIsFloor: Number.isFinite(seenMs) && seenMs < nowMs - 3 * DAY_MS,
          laterLook: todaysEntries.some((e: any) => e.sent && !e.skipped_reason),
          // When the parked-list roundup last went out (the sent log keeps a week).
          useBrief,
          briefText: useCandidate ? REMINDER_BRIEF_CANDIDATE : null,
          v2: plannerV2 && useBrief,
          // HELD BACK DAY AFTER DAY (WAITED_LINE_LIVE, top of file).
          waitedLine: (WAITED_LINE_LIVE || useCandidate) && plannerV2 && useBrief,
          waitedRule: (WAITED_RULE_LIVE || useCandidate) && plannerV2 && useBrief,
          // ANNA'S RULE ON COMBINING (MEDS_APART_LIVE, top of file).
          medsApart: MEDS_APART_LIVE && useBrief && !(replay && body?.meds_rule === false),
          // ONE TASK PER REMINDER (ONE_TASK_LIVE, top of file).
          oneTask: ONE_TASK_LIVE && useBrief && !(replay && body?.one_task === false),
          // DAYS OF REMINDERS, STILL NOT DONE (REMINDED_DAYS_LIVE, top of file).
          remindedRule: REMINDED_DAYS_LIVE && useBrief && !(replay && body?.reminded_rule === false),
          stillWantAsk: STILL_WANT_LIVE && user.still_want_ready === true,
          // How many Smart Reminders went out about each task today, from
          // the sent log (it has each one even when a re-plan left it out of
          // the plan, and the day-7 question, which is one of the day's).
          sentTodayCount: (() => {
            const counts = new Map<string, number>();
            for (const l of sentLog) {
              if (!l || l.skip || !l.task_id || dayOf(utcMs(l.at)) !== todayStr) continue;
              counts.set(String(l.task_id), (counts.get(String(l.task_id)) || 0) + 1);
            }
            return counts;
          })(),
          // What it held back at its earlier looks (PLANNER V2, 3).
          passedBefore: plannerV2 && Array.isArray(user.smart_nudge_passed) ? user.smart_nudge_passed : [],
          dryRun,
          fixed: fixedByUser[email] || [],
          habits: user.task_habits || {},
          lastRoundupMs: (() => { const ms = sentLog.filter((l: any) => l?.type === 'roundup' && !l.skip).map((l: any) => utcMs(l.at)).filter((x: number) => Number.isFinite(x)); return ms.length ? Math.max(...ms) : NaN; })(),
        });

        if (previewOnly) {
          results.push({
            email,
            planner: useCandidate ? 'candidate (shared/reminderBriefCandidate.ts)' : useBrief ? REMINDER_BRIEF_VERSION : 'old prompt',
            dry_run: dryRun,
            // Which text the planner had in front of it, as a length: a quick
            // way to see that a re-saved candidate is the one that ran.
            brief_chars: (useCandidate ? REMINDER_BRIEF_CANDIDATE : REMINDER_BRIEF).length,
            one_a_day: oneADay,
            shown: planOut.prompt,
            nudges: newEntries,
            passed: planOut.passed,
            note: 'Preview only: nothing was saved or sent.',
          });
          continue;
        }

        // null = the planner failed: change nothing, send what's already
        // planned, and try again next run (the plan is still out of date).
        if (newEntries !== null) {
          // Write the new plan without losing anything another run did in the
          // meantime: re-read the person, keep their sent history, and step
          // aside if someone planned from newer information than ours.
          const fresh = await freshUser(base44, user);
          const freshLog = pruneSentLog(fresh?.smart_nudge_sent_log || sentLog, nowMs);
          const freshSchedule = applySentLog(pruneHistory(fresh?.smart_nudge_schedule || schedule, nowMs), freshLog);
          const freshPlannedMs = utcMs(fresh?.smart_nudge_planned_at);
          const firstPlanToday = user.smart_nudge_schedule_date !== todayStr;
          if (Number.isFinite(freshPlannedMs) && freshPlannedMs > utcMs(runStartIso)) {
            console.log(`[SMART NUDGE] ${email}: a newer plan was written meanwhile — keeping it`);
            schedule = freshSchedule;
          } else if (!useBrief && newEntries.length === 0 && secondLook) {
            // Nothing more today: note the look so it isn't asked again every run.
            try {
              await base44.asServiceRole.entities.User.update(user.id, {
                smart_nudge_planned_at: runStartIso,
                smart_nudge_passed: mergePassed(fresh?.smart_nudge_passed ?? user.smart_nudge_passed, planOut.passed, nowMs),
              });
            } catch (e) {
              console.error(`[SMART NUDGE] Failed to note second look for ${email}:`, e);
            }
          } else if (!useBrief && newEntries.length === 0 && firstPlanToday && !briefChanged) {
            // Nothing planned for a new day: as before, ask again next run.
          } else {
            // A re-plan that adds nothing still replaces the old plan (what's
            // queued stays), so an out-of-date plan never keeps being redone
            // while nothing goes out.
            const stillQueued = queued.filter((e: any) => !freshLog.some((l: any) => l.k === entryKey(e)));
            schedule = mergeEntries([...freshSchedule.filter((e: any) => e.sent), ...stillQueued, ...newEntries]);
            // A change marked after we read the tasks isn't in this plan: leave
            // it marked so the next run re-plans with it.
            const freshDirtyMs = utcMs(fresh?.smart_nudge_dirty_at);
            const stillDirty = Number.isFinite(freshDirtyMs) && freshDirtyMs > utcMs(runStartIso);
            try {
              await base44.asServiceRole.entities.User.update(user.id, {
                smart_nudge_schedule: schedule,
                smart_nudge_schedule_date: todayStr,
                smart_nudge_schedule_dirty: stillDirty,
                smart_nudge_planned_at: runStartIso,
                smart_nudge_plan_prints: prints,
                // A just-added task's hold ending sooner brings the look forward (JUST ADDED).
                smart_nudge_look_at: useBrief ? (() => {
                  const iso = nextLookIso(planOut.lookAgain, newEntries.length + stillQueued.length, nowMs, { startMin, endMin, timeZone });
                  const at = utcMs(iso);
                  return Number.isFinite(planOut.holdEndsMs) && (!Number.isFinite(at) || planOut.holdEndsMs < at)
                    ? new Date(planOut.holdEndsMs + 60 * 1000).toISOString() : iso;
                })() : null,
                smart_nudge_brief_version: useBrief ? REMINDER_BRIEF_VERSION : null,
                smart_nudge_passed: plannerV2 && useBrief
                  ? mergePassedV2(fresh?.smart_nudge_passed ?? user.smart_nudge_passed, planOut.passed, nowMs, dayOf)
                  : mergePassed(fresh?.smart_nudge_passed ?? user.smart_nudge_passed, planOut.passed, nowMs),
              });
              schedulesGenerated++;
              console.log(`[SMART NUDGE] ${onlyEmail ? 'Re-planned' : 'Generated schedule'} for ${email}: ${newEntries.length} new nudge(s), ${stillQueued.length} kept`);
            } catch (e) {
              console.error(`[SMART NUDGE] Failed to store schedule for ${email}:`, e);
            }
          }
        }
      }

      // A one-person request never sends (see the top).
      if (onlyEmail) continue;

      // Send due nudges in real-time (no LLM call — just OneSignal)
      const newLog: any[] = [];
      let markedUnreachable = false;
      let lastSentTaskId: string | null = null;
      const holdForWake = waitingForWake(user, now, timeZone, todayStr, quiet.endMin, dayOf);
      if (holdForWake) console.log(`[SMART NUDGE] ${email}: phone not unlocked yet this morning, holding nudges`);
      // Until Nov 11 2026 the hour after they woke up went to the morning
      // summary first (Anna, Oct 12 2026) and nudges waited for it. The
      // summary is gone (Anna, Nov 11 2026: "ok get rid of it"; "It's ok for
      // the smart reminder wait to go away"), so nothing waits on it now.
      for (const entry of schedule) {
        if (holdForWake) break;
        if (entry.sent) continue;
        // Not due yet. A minute's grace: a nudge this run's own look picked for
        // "right now" is stamped a moment after the run started, and goes now.
        if (utcMs(entry.send_at) > nowMs + 60 * 1000) continue;
        // Never a leftover from an earlier day ("tonight…" said the next morning).
        if (dayOf(utcMs(entry.send_at)) !== todayStr) continue;

        // Ghost-notification guard. A nudge can reference SEVERAL tasks (a
        // combined "recycling and dishes" message), so validate every task the
        // wording names — not just the one we deep-link to. If any of them is
        // already done or back-burnered, the message is stale and would tell
        // the user to do something they finished hours ago.
        // A roundup names several parked tasks; one of them finished since it
        // was planned just drops out of the check (the message still stands for
        // the rest), and only an empty list skips it.
        const referencedIds: string[] = entry.type === 'roundup'
          ? entryTaskIds(entry).filter((id: string) => taskById.get(id)?.status === 'active' && !completedTaskIds.has(id) && !silencedTaskIds.has(id))
          : entryTaskIds(entry);
        if (entry.type === 'roundup' && referencedIds.length === 0) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'completed';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'completed' });
          continue;
        }

        // A task that no longer exists: the nudge would be about something the
        // user deleted. Every task is read at the start of a scheduled run, so
        // "not in that read" means deleted.
        if (referencedIds.some((id: string) => !taskById.has(id))) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'deleted';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'deleted' });
          continue;
        }

        if (referencedIds.some((id: string) => completedTaskIds.has(id))) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'completed';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'completed' });
          continue;
        }

        if (referencedIds.some((id: string) => silencedTaskIds.has(id))) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'silenced';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'silenced' });
          continue;
        }

        // They tapped Later on this task's alarm after this nudge was planned:
        // the break they asked for wins over the plan.
        // A break that ends within the minute counts as over (the same grace
        // the due check above gives), and a nudge the planner timed for the
        // end of the break (due at or after it) waits for the break instead
        // of being thrown out. Nov 16 2026: the planner picked 5:20:19 PM for
        // a task whose break ended at 5:20:00, this run started at 5:19:19,
        // and the nudge was dropped 41 seconds early, to be picked again ten
        // minutes later (Nov 14: four in a row that way, each a paid look).
        const breakEnds = referencedIds.map((id: string) => utcMs(taskById.get(id)?.later_until)).filter((b: number) => Number.isFinite(b) && b > nowMs + 60 * 1000);
        if (breakEnds.length && Math.max(...breakEnds) <= utcMs(entry.send_at)) continue;
        if (breakEnds.length) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'later';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'later' });
          continue;
        }

        // A snooze they chose on its alarm is still to come back: that is its
        // reminder, so a nudge about it now would only repeat it (Anna, Oct 10
        // 2026: "so smart reminders isn't redundant").
        if (referencedIds.some((id: string) => { const s = utcMs(taskById.get(id)?.snoozed_until); return Number.isFinite(s) && s > nowMs && s < nowMs + 24 * 60 * 60 * 1000; })) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'snoozed';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'snoozed' });
          continue;
        }

        // Anything else that isn't an active task any more is not nudged either.
        if (referencedIds.some((id: string) => taskById.get(id)?.status !== 'active')) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'not_active';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'not_active' });
          continue;
        }

        // Send ledger: if another push (a pre-booked reminder, the digest, a
        // text follow-up) lands within ~20 min, hold this nudge for the next
        // run rather than stacking two notifications.
        // Already sent by another run (two runs overlapping)? The send ledger
        // has every smart nudge that went out: the same nudge (task + title)
        // recorded since it was due is this one.
        if (await alreadyInLedger(base44, email, entry)) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          newLog.push({ k: entryKey(entry), at: entry.sent_at });
          continue;
        }

        // An urgent task keeps 5 minutes from other pushes, not 20 (sendLedger).
        const gateUrgent = !!entry.task_id && taskById.get(entry.task_id)?.urgency === 'urgent';
        // A nudge is written for a moment. Held past that moment by the
        // spacing rules, its words go stale: Anna's "reschedule Peach's
        // appointment this morning, before Mom's discharge at 10" was planned
        // for 9:15 AM and held by the 9:00 and 10:00 discharge reminders (and
        // the owner's own health note) until 10:29 (Oct 27 2026: "It's 10:30").
        // So a nudge held more than 30 minutes past its time is dropped
        // instead, and the planner looks again with the clock as it is now.
        const heldPast = nowMs - utcMs(entry.send_at);
        const dropStale = (why: string) => {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'held_too_long';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'held_too_long' });
          console.log(`[SMART NUDGE] Dropped "${entry.title}" for ${email}: held ${Math.round(heldPast / 60000)} min past its time (${why}); planning again`);
        };
        const gate = await ledgerCheck(base44, { email, taskId: entry.task_id, kind: 'smart_nudge', urgent: gateUrgent });
        if (!gate.allowed) {
          if (heldPast > HELD_STALE_MS) { dropStale(String(gate.reason || 'held')); continue; }
          console.log(`[SMART NUDGE] Held nudge for ${email} (${gate.reason}) — will retry next run`);
          break;
        }

        // Which nudges ring OUT LOUD on a phone set to full-screen reminders
        // (the push asks to ring on arrival, like the commute "leave now"):
        // anything overdue (a missed clock time, a deadline gone by); a task
        // due today or with a clock deadline today; every day of a working
        // window (start → due); every nudge about a task with NO date at all
        // (there is no "day it's about", so each nudge is a do-it-now — the
        // priority decides how often it is nudged, not how loud); and any
        // high-priority or urgent dated task that isn't pinned to a later day
        // — a deadline's run-up. A heads-up about a task tied to a later day
        // stays a regular notification. Same idea as the app's own alarm list
        // (widgetBridge.ringsOutLoud).
        const nudgedTask = entry.task_id ? taskById.get(entry.task_id) : null;
        // No alarms on iPhone yet: there a nudge is the push itself, with its
        // normal life (reminderTitle.phoneCanRing).
        const alarmStyle = nudgedTask && user.app_platform !== 'ios'
          ? (nudgedTask.alert_style === 'alarm' || (nudgedTask.alert_style !== 'notification' && user.alarm_mode === 'alarm'))
          : false;
        let ringsOutLoud = false;
        if (nudgedTask && alarmStyle) {
          const due = nudgedTask.due_date ? new Date(utcMs(nudgedTask.due_date)) : null;
          const pin = pinnedMoment(nudgedTask);
          const clockTask = isClockDeadline(nudgedTask) || isAtTime(nudgedTask);
          const anchorMs = clockTask && Number.isFinite(pin) ? pin : (due ? due.getTime() : NaN);
          const dueToday = Number.isFinite(anchorMs) && isSameLocalDay(new Date(anchorMs), now, timeZone);
          const overdue = Number.isFinite(anchorMs) && anchorMs <= nowMs;
          const start = nudgedTask.start_date ? new Date(utcMs(nudgedTask.start_date)) : null;
          const inWindow = !!(start && due && start.getTime() <= nowMs && nowMs <= due.getTime());
          const pressing = nudgedTask.urgency === 'high' || nudgedTask.urgency === 'urgent';
          // "By Friday" is a deadline; "on Friday" / "at 3" is a moment.
          const isDeadline = nudgedTask.deadline_style === 'by' || (!!due && !nudgedTask.event_time && nudgedTask.reminder_interval !== 'once');
          // Tied to one later day ("on Friday"): nothing to do until then, so
          // its earlier heads-ups stay pushes whatever the priority.
          const pinnedLater = Number.isFinite(anchorMs) && !isDeadline && !dueToday && anchorMs > nowMs;
          const noDate = !Number.isFinite(anchorMs);
          // A nudge on a phone set to full-screen reminders rings as one. It
          // used to drop to a plain notification once a dateless chore had been
          // put off 3 times, or at night — a rule Anna never asked for (Oct 13
          // 2026: "I never approved turning alarms into notifications"); how
          // often a put-off task comes up is the brief's call, not how loud.
          ringsOutLoud = overdue || dueToday || inWindow || noDate || (pressing && !pinnedLater);
          // A rare, gentle mention about a task the boss tagged "no rush" (or
          // the like) is a plain notification whatever the task's date or
          // priority says: a light mention that rings the house isn't light
          // (Anna, Oct 8 2026 — "Appointment cancellations" rang for two
          // play-it-by-ear tasks).
          if (entry.light === true) ringsOutLoud = false;
        }
        // The eased plan (shared/easeOff.ts, Anna, Oct 22 2026): put off on 3
        // different days, its one mention a day rings as an alarm with only
        // Done and Later (for someone on alarms), or, once that's been put off
        // on 2 more days, comes as a regular notification. The lowest plan
        // (a low-stakes repeating task) gets one regular notification every
        // other day: nothing more while one went out today or yesterday
        // (Anna, Nov 11 2026: "once every other day"; it was "morning summary
        // only" until the summary went away that day).
        const easedNow = nudgedTask ? easeNow(nudgedTask) : null;
        if (easedNow && entry.type !== 'roundup') {
          const mentionDays = [...sentLog, ...newLog]
            .filter((l: any) => l?.task_id === entry.task_id && !l?.skip)
            .map((l: any) => dayOf(utcMs(l.at)));
          if (easeTooSoon(easedNow, mentionDays, todayStr) && !(PLANNER_V2_LIVE && useBrief && easedNow.gapDays === 1)) {
            entry.sent = true;
            entry.sent_at = now.toISOString();
            entry.skipped_reason = 'eased';
            newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'eased' });
            console.log(`[SMART NUDGE] "${entry.title}" for ${email} not sent: on the eased plan (${easedNow.gapDays > 1 ? 'mentioned today or yesterday, and its plan is every other day' : 'already mentioned today'})`);
            continue;
          }
          ringsOutLoud = easedNow.nudge === 'alarm' && alarmStyle;
        }
        // ONE LIVE ALARM PER TASK. A nudge that rang as an alarm stays on the
        // phone until they deal with it: snoozed, it comes back on its own (10
        // min, 30 min, an hour — their pick), and the phone only tells the
        // server what became of it the next time the app is opened. A second
        // ringing nudge about the same task before then lands on top of the
        // first, and from there every snooze brings back two (Take Pills, Oct 8
        // 2026: rang at 11:39 AM, snoozed; a check-in at 2:09 PM rang into it —
        // two alarms a minute apart, then again and again). So while an earlier
        // ringing nudge about this task has gone out since they last opened the
        // app, this one waits: the alarm already on their phone IS the
        // reminder. Not marked sent — it goes out the first run after the app
        // has been opened, if it's still due today. (The phone can't be told
        // to replace its own pushed alarm before build 38.)
        if (ringsOutLoud) {
          const seenAt = utcMs(user.last_active_at);
          // A choice made on that alarm since it rang (Later, a snooze, Stop:
          // the phone reports it, app closed or not) means it's off the
          // phone: it no longer holds this one (Oct 11 2026: a Later on the
          // 3:19 PM PetSmart alarm held every PetSmart nudge after it).
          const choiceAt = utcMs(nudgedTask?.last_alarm_choice?.at);
          // So does anything heard from them or their phone since (Dec 8
          // 2026, shared/liveAlarm.ts): an answer or a ring-out the phone
          // reported about ANY task, a task finished, something added from
          // outside the app. A phone that is reporting would have reported
          // this alarm too if it were still up. Until then an alarm whose own
          // report never came held its task for 24 hours: Anna's heart pill
          // alarm of Dec 7, 10:59 PM went unanswered, and on Dec 8 it held
          // the heart pill reminders the planner picked all day while she
          // answered six vitamins alarms ("Is adhdone focusing a lot on my
          // vitamins recently and not on other stuff?"). A phone nobody has
          // heard from still holds.
          const liveAlarm = alarmStillUp({
            rangAts: sentLog
              .filter((l: any) => l?.rang && l.task_id === entry.task_id)
              .map((l: any) => utcMs(l.at)),
            nowMs,
            seenAt,
            choiceAt,
            heardAts: [lastSignByUser[email], phoneHeardByUser[email]],
          });
          if (liveAlarm) {
            console.log(`[SMART NUDGE] Held "${entry.title}" for ${email}: an alarm about this task is still on their phone (nothing from them or their phone since it rang)`);
            continue;
          }
        }
        // LAST LOOK. Every task was read when this run started, and a run can
        // take half a minute or more; a task checked off in between still got
        // its nudge (Anna's "Pills check-in", Oct 14 2026: the run read the task
        // at 7:39:00 PM, she checked it off at 7:39:20, the alarm rang at
        // 7:39:34). So each task the nudge names is read again right before it
        // goes, and the same checks as above run on what's there now. A read
        // that fails keeps the copy from the start of the run (a lost read is
        // not a reason to skip a reminder).
        const nowCopies = await Promise.all(referencedIds.map((id: string) =>
          base44.asServiceRole.entities.Task.get(id).then((t: any) => t || taskById.get(id)).catch(() => taskById.get(id))));
        const goneStale = (t: any): string => {
          if (!t) return 'deleted';
          if (t.status === 'completed') return 'completed';
          if (t.silenced) return 'silenced';
          // A break that ends within the minute counts as over, the same
          // grace the check before this one gives ("They tapped Later on this
          // task's alarm after this nudge was planned"). Without it this look
          // threw out the very reminder that was timed for the END of a break:
          // Dec 17 2026, Anna's vitamins. Later at 11:39:36 AM ran to 12:09:36,
          // the reminder for 12:09 was looked at at 12:09:19 and dropped 17
          // seconds early (it rang at 12:39 instead); Later at 12:39:25 PM ran
          // 80 minutes to 1:59:25, the 1:59:19 look dropped that one 6 seconds
          // early and it was planned again for 2:59. A Later tapped since the
          // run started still stops the reminder: its break is minutes long.
          const brk = utcMs(t.later_until);
          if (Number.isFinite(brk) && brk > nowMs + 60 * 1000) return 'later';
          const snz = utcMs(t.snoozed_until);
          if (Number.isFinite(snz) && snz > nowMs && snz < nowMs + DAY_MS) return 'snoozed';
          if (t.status !== 'active') return 'not_active';
          return '';
        };
        const staleNow = nowCopies.map(goneStale);
        const lastLookSkip = entry.type === 'roundup'
          ? (staleNow.length > 0 && staleNow.every(Boolean) ? 'completed' : '')
          : (staleNow.find(Boolean) || '');
        if (lastLookSkip) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = lastLookSkip;
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: lastLookSkip });
          console.log(`[SMART NUDGE] Last look: "${entry.title}" for ${email} not sent (${lastLookSkip} since the run started)`);
          continue;
        }
        // DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts; Anna, Nov
        // 29 2026): two reminded days behind this task = ONE Smart Reminder
        // about it a day (two when it is high priority), whatever the plan
        // says and whatever they pressed. Read off the copy just fetched, so
        // an edit made a minute ago already lifts it. Today's have gone out
        // (the day-7 question is one of them): this one isn't sent. The
        // ledger is asked too (another run may have sent since this one read
        // the log); a failed read never holds a reminder.
        const heldTask = REMINDED_DAYS_LIVE && useBrief && entry.type !== 'roundup' && entry.task_id
          ? (nowCopies[referencedIds.indexOf(entry.task_id)] || nudgedTask) : null;
        const heldNow = heldTask ? remindedState(heldTask, subtasksByParent[heldTask.id] || [], { todayStr, dayOf, dateMs: taskDateMs(heldTask) }) : null;
        if (heldNow?.capped) {
          const inLog = [...sentLog, ...newLog].filter((l: any) => l?.task_id === entry.task_id && !l?.skip && dayOf(utcMs(l.at)) === todayStr).length;
          const wentToday = Math.max(inLog, heldNow.askedToday ? 1 : 0,
            inLog >= heldNow.cap ? 0 : await taskSentTodayInLedger(base44, email, entry.task_id, dayOf, todayStr, nowMs));
          if (wentToday >= heldNow.cap) {
            entry.sent = true;
            entry.sent_at = now.toISOString();
            entry.skipped_reason = 'reminded_cap';
            newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'reminded_cap' });
            console.log(`[SMART NUDGE] "${entry.title}" for ${email} not sent: this task has had Smart Reminders on ${heldNow.days} days without getting done, so it gets ${heldNow.cap} a day, and today's went out`);
            continue;
          }
        }
        // A DAILY CEILING AFTER THREE DAYS AWAY (above): other runs may have
        // sent since this run read the log (the ledger has every Smart
        // Reminder the moment it goes).
        if (awayCeiling !== null && await smartSentTodayInLedger(base44, email, dayOf, todayStr, nowMs) >= awayCeiling) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'daily_ceiling';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'daily_ceiling' });
          console.log(`[SMART NUDGE] "${entry.title}" for ${email} not sent: ${awayCeiling} Smart Reminders went out today, the most while they've been away 3 days`);
          break;
        }
        // ONE A DAY: another run may have sent today's one since this run read
        // the log (the ledger has every Smart Reminder the moment it goes).
        if (oneADay && await sentTodayInLedger(base44, email, dayOf, todayStr, nowMs)) {
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'one_a_day';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'one_a_day' });
          console.log(`[SMART NUDGE] "${entry.title}" for ${email} not sent: one a day, today's already went out`);
          break;
        }
        // DAY 7 (same rule): six reminded days behind it and never asked,
        // so this one goes out as the question instead of the planner's
        // words, at the moment the planner picked: "Is this still high
        // priority?" Yes / No for a high-priority task, "Still want to do
        // this?" Keep reminding me / Back Burner for any other. It reaches
        // them the way their reminders do (Anna, Nov 29 2026: "Day 7 question
        // should go out on alarms if the user is on alarms and should go out
        // on a notification if the user is on notifications"): a full-screen
        // alarm with the two answers on it when this task rings as an alarm
        // for them (questionRings: the task's own alarm switch, else their
        // setting), a regular notification otherwise. How that day's reminder
        // would have come (the eased plan's quiet notice, a light mention)
        // plays no part. Only for a nudge about this one task,
        // and only on a phone whose app can answer it. Recorded on the task
        // BEFORE it goes, so a save that fails can never ask twice; undone if
        // the push doesn't go. If it can't be recorded, the planner's
        // reminder goes out as usual.
        if (heldNow?.capped && heldNow.askDue && heldNow.ask && heldTask && STILL_WANT_LIVE && user.still_want_ready === true && referencedIds.length === 1) {
          const askedIso = now.toISOString();
          const askTitle = heldNow.ask === 'still_high' ? STILL_HIGH_TITLE : STILL_WANT_TITLE;
          // Read from the copy of the task taken a moment ago (LAST LOOK).
          const askRings = questionRings(heldTask, user, STILL_WANT_ALARM_FROM_BUILD);
          const askAs = askRings ? 'alarm' : 'notification';
          let marked = false;
          try {
            await base44.asServiceRole.entities.Task.update(heldTask.id, { still_want: { asked_at: askedIso, kind: heldNow.ask, as: askAs } });
            marked = true;
          } catch (e: any) {
            console.error(`[SMART NUDGE] Could not record the "${askTitle}" question for ${email}, sending the reminder instead:`, e?.message || e);
          }
          if (marked) {
            const asked = await sendStillWantPush(email, heldTask, heldNow.ask, askedIso, askRings);
            if (asked && asked !== UNSUBSCRIBED) {
              // In the send ledger, which is where the planner's list of the
              // day's notifications comes from, it reads as the app's own.
              await ledgerRecord(base44, { email, taskId: heldTask.id, kind: 'smart_nudge', source: 'smart_still_want', notificationId: asked, title: `${askTitle} (the app asked, in place of your reminder)` });
              entry.sent = true;
              entry.sent_at = askedIso;
              entry.skipped_reason = 'asked_instead';
              newLog.push({ k: entryKey(entry), at: askedIso, skip: 'asked_instead' });
              // Counts as today's Smart Reminder (one a day, the away ceiling).
              newLog.push({ k: `still_want|${heldTask.id}|${askedIso}`, at: askedIso, task_id: heldTask.id, type: 'still_want' });
              if (nudgedTask) nudgedTask.still_want = { asked_at: askedIso, kind: heldNow.ask, as: askAs };
              await base44.asServiceRole.entities.AppEvent.create({
                event: 'still_want_sent',
                user_email: String(email || '').toLowerCase(),
                props: { task_id: heldTask.id, kind: heldNow.ask, as: askAs, days: heldNow.days, at: askedIso },
              }).catch((e: any) => console.error(`[SMART NUDGE] Could not log the day-7 question for ${email}:`, e?.message || e));
              lastSentTaskId = heldTask.id;
              nudgesSent++;
              results.push({ email, title: askTitle, type: 'still_want', as: askAs });
              console.log(`[SMART NUDGE] Asked ${email} "${askTitle}" about "${heldTask.title}" (${heldNow.days} days of reminders, still not done), as ${askRings ? 'an alarm' : 'a notification'}, in place of "${entry.title}"`);
              break;
            }
            // Not sent: the mark is taken back, and it is asked at the next try.
            await base44.asServiceRole.entities.Task.update(heldTask.id, { still_want: {} })
              .catch((e: any) => console.error(`[SMART NUDGE] Could not undo the day-7 question's mark for ${email}:`, e?.message || e));
            if (asked === UNSUBSCRIBED) {
              entry.sent = true;
              entry.sent_at = now.toISOString();
              entry.skipped_reason = 'unreachable';
              newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'unreachable' });
              markedUnreachable = true;
              break;
            }
            continue;
          }
        }
        const outcome = await sendNudgeNotification(email, entry.title, entry.body, entry.task_id, ringsOutLoud, entry.type === 'roundup' ? 'roundup' : 'smart_nudge', !!(easedNow && ringsOutLoud),
          entry.type === 'roundup' ? '' : textTaskOpenLabel(taskById.get(entry.task_id)));
        if (outcome === UNSUBSCRIBED) {
          // Nothing can reach this phone: this nudge is done with (not tried
          // again every run), and the account rests until they're back
          // (push_unreachable_at, above).
          entry.sent = true;
          entry.sent_at = now.toISOString();
          entry.skipped_reason = 'unreachable';
          newLog.push({ k: entryKey(entry), at: entry.sent_at, skip: 'unreachable' });
          markedUnreachable = true;
          break;
        }
        const sent = outcome;
        if (sent) {
          await ledgerRecord(base44, { email, taskId: entry.task_id, kind: 'smart_nudge', source: 'cronSmartTaskNudge', notificationId: sent, title: entry.title });
          entry.sent = true;
          entry.sent_at = now.toISOString();
          // rang + task_id: the next runs hold further ringing nudges about this
          // task until the app has been opened (ONE LIVE ALARM PER TASK above).
          newLog.push({ k: entryKey(entry), at: entry.sent_at, rang: ringsOutLoud, task_id: entry.task_id, type: entry.type });
          lastSentTaskId = entry.task_id;
          nudgesSent++;
          results.push({ email, title: entry.title, type: entry.type });
          console.log(`[SMART NUDGE] Sent to ${email}: "${entry.title}" (${entry.type})`);
          // DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts): the
          // first Smart Reminder about a task takes its snapshot, which each
          // day that ends is judged against. Never for a light mention or a roundup,
          // nor a task the rule leaves alone.
          if (REMINDED_DAYS_LIVE && useBrief && entry.type !== 'roundup' && entry.light !== true) {
            for (let i = 0; i < referencedIds.length; i++) {
              const copy = nowCopies[i] || taskById.get(referencedIds[i]);
              if (!copy?.id || readRun(copy) || leftAlone(copy)) continue;
              const earlierToday = sentLog.some((l: any) => l?.task_id === copy.id && !l?.skip && dayOf(utcMs(l.at)) === todayStr)
                || schedule.some((e: any) => e !== entry && e?.sent && !e.skipped_reason && entryTaskIds(e).includes(copy.id) && dayOf(utcMs(e.sent_at || e.send_at)) === todayStr);
              const run = firstRun(copy, subtasksByParent[copy.id] || [], todayStr, earlierToday, entry.sent_at);
              await base44.asServiceRole.entities.Task.update(copy.id, { reminded_run: run })
                .catch((e: any) => console.error(`[SMART NUDGE] Could not take the reminded-days snapshot for ${email}:`, e?.message || e));
            }
          }
          // ONE nudge per user per run. Two notifications arriving in the same
          // minute is exactly the flood this system exists to prevent — any
          // other due entries wait for the next run instead of stacking.
          break;
        }
      }

      // Record what was sent or skipped in the log (only this run writes it;
      // the plan itself is left to the planners).
      if (newLog.length > 0) {
        const fresh = await freshUser(base44, user);
        const updateData: any = {
          smart_nudge_sent_log: pruneSentLog([...(fresh?.smart_nudge_sent_log || sentLog), ...newLog], nowMs),
        };
        if (lastSentTaskId) {
          updateData.last_smart_nudge_task_id = lastSentTaskId;
          updateData.last_smart_nudge_at = now.toISOString();
        }
        if (markedUnreachable) updateData.push_unreachable_at = now.toISOString();
        // ONE NUDGE AT A TIME: its nudge went out (or was skipped), so the
        // next run looks again before anything else goes out.
        if (useBrief) updateData.smart_nudge_look_at = now.toISOString();
        try {
          await base44.asServiceRole.entities.User.update(user.id, updateData);
        } catch (e) {
          console.error(`[SMART NUDGE] Failed to record sent nudges for ${email}:`, e);
        }
      }
    }
    if (helpingPreview && results.length === 0) {
      results.push({ email: onlyEmail, note: 'No open Smart Reminders task (or no such account): Smart Reminders is not looking at this person right now, so nothing would be asked or paused.' });
    }
    console.log(`[SMART NUDGE] Done — ${nudgesSent} nudge(s) sent, ${schedulesGenerated} schedule(s) generated at ${now.toISOString()}`);
    // "Last ran at", for the owner health check (cronRefillReminders). Only a
    // full scheduled run counts; a one-person re-plan isn't the schedule.
    // Monitoring only: nothing here changes what gets planned or sent. Oct 16
    // 2026: Base44 failed to start the 9:49 AM run and then skipped every run
    // until 12:09 PM while the workflow still read "active", and the only
    // alert was one person's plan looking stale.
    if (!onlyEmail) {
      const ownerRow = userMap[HEARTBEAT_ACCOUNT];
      if (ownerRow?.id) {
        await base44.asServiceRole.entities.User.update(ownerRow.id, { smart_nudge_cron_ran_at: now.toISOString() })
          .catch((e: any) => console.error('[SMART NUDGE] heartbeat not saved:', e?.message || e));
      }
    }
    return Response.json({ success: true, nudgesSent, schedulesGenerated, results, at: now.toISOString() });
  } catch (err) {
    console.error('[SMART NUDGE] Fatal:', err);
    return Response.json({ success: false, error: String(err) }, { status: 500 });
  }
}));

// ── Helpers ──────────────────────────────────────────────────────────────────

// The owner's editor account carries the "last ran at" mark (no phone signs
// in to it, so nothing on a device reacts to it changing).
const HEARTBEAT_ACCOUNT = 'annanoelwenballew@gmail.com';

// How their day has started, for the planner (Anna, Oct 10 2026: people wake
// up at different times through the week). With "Notice when I wake up" on,
// the phone reports its first unlock each morning; otherwise only a positive
// sign is mentioned (the first reminder they answered today, or that they
// opened the app) — never "no sign", which on an older build or for someone
// who doesn't open the app would only mislead.
function dayStartLine(user: any, now: Date, timeZone: string, todayStr: string, seenMs: number, quietEndMin: number, dayOf: (ms: number) => string): string {
  const isToday = (ms: number) => Number.isFinite(ms) && dayOf(ms) === todayStr;
  const at = (ms: number) => new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
  if (user?.wake_watch === true) {
    const woke = utcMs(user.woke_at);
    if (isToday(woke)) {
      return `They got up today around ${at(woke)} (their phone's first unlock; their wake-up time varies, and they asked the app to start their day from when they're actually up).`;
    }
    if (waitingForWake(user, now, timeZone, todayStr, quietEndMin, dayOf)) {
      return `Their phone hasn't been unlocked yet this morning: they're most likely still asleep (their wake-up time varies, and they asked the app to start their day from when they're actually up).`;
    }
  }
  const first = utcMs(user?.day_first_sign_at);
  if (isToday(first)) return `First sign they're up today: ${at(first)} (they answered a reminder).`;
  if (isToday(seenMs)) return `They've opened the app today.`;
  return '';
}

// "Notice when I wake up" is on and their phone hasn't been unlocked yet this
// morning: no Smart Reminders go out yet (reminders they set for a time still
// ring). Never past 4 hours after their quiet hours end, in case the phone
// can't report (no signal, an old build), and never past 1 when the phone
// holds ADHDone back in the background (shared/quietHours.wakeWaitMinutes).
function waitingForWake(user: any, now: Date, timeZone: string, todayStr: string, quietEndMin: number, dayOf: (ms: number) => string): boolean {
  if (user?.wake_watch !== true) return false;
  const isToday = (ms: number) => Number.isFinite(ms) && dayOf(ms) === todayStr;
  if (isToday(utcMs(user.woke_at)) || isToday(utcMs(user.day_first_sign_at)) || isToday(utcMs(user.last_active_at))) return false;
  const nowMin = localMinutesOfDay(now, timeZone);
  return nowMin >= quietEndMin && nowMin < quietEndMin + wakeWaitMinutes(user);
}

function getLocalDateString(d: Date, timeZone: string): string {
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
  return fmt.format(d);
}

function isSameLocalDay(d1: Date, d2: Date, timeZone: string): boolean {
  return getLocalDateString(d1, timeZone) === getLocalDateString(d2, timeZone);
}

function formatTime(localMin: number): string {
  const h = Math.floor(localMin / 60);
  const m = localMin % 60;
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatDateShort(iso: string, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone, month: 'short', day: 'numeric' }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function daysUntil(iso: string, now: Date, timeZone: string): number {
  try {
    const target = new Date(iso);
    const targetStr = getLocalDateString(target, timeZone);
    const nowStr = getLocalDateString(now, timeZone);
    const t = new Date(targetStr + 'T00:00:00');
    const n = new Date(nowStr + 'T00:00:00');
    return Math.round((t.getTime() - n.getTime()) / (24 * 60 * 60 * 1000));
  } catch {
    return NaN;
  }
}

// Correct time-of-day words in an LLM-generated nudge title so they match the
// actual send time.
function fixTitleTimeOfDay(title: string, sendAt: Date, timeZone: string): string {
  if (!title) return title;
  try {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', hour12: false });
    const hour = parseInt(fmt.format(sendAt), 10);
    const correct = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
    // Also swap a mismatched time-of-day emoji ("Afternoon Chores 🌙") to match.
    const correctEmoji = hour < 12 ? '🌅' : hour < 17 ? '☀️' : '🌙';
    return title
      .replace(/\bMorning\b/g, correct)
      .replace(/\bAfternoon\b/g, correct)
      .replace(/\bEvening\b/g, correct)
      .replace(/🌅|🌄|🌞|☀️|🌇|🌆|🌙|🌜|🌛|🌚/g, correctEmoji);
  } catch {
    return title;
  }
}

// ── Nudge history ────────────────────────────────────────────────────────────

// Every task a nudge's wording names (a combined "recycling and dishes" nudge
// names two).
function entryTaskIds(e: any): string[] {
  const ids = (e?.task_ids && e.task_ids.length) ? e.task_ids : [e?.task_id];
  return ids.filter(Boolean);
}

// Identifies one planned nudge across re-reads.
function entryKey(e: any): string {
  return `${e?.send_at || ''}|${e?.task_id || ''}|${e?.title || ''}`;
}

// Sent nudges older than a week are dropped (they used to pile up forever, and
// every one of them was later described to the planner as "nudged today").
function pruneHistory(schedule: any[], nowMs: number): any[] {
  return (Array.isArray(schedule) ? schedule : []).filter((e: any) => {
    if (!e?.sent) return true;
    const at = utcMs(e.sent_at || e.send_at);
    return !Number.isFinite(at) || nowMs - at <= HISTORY_KEEP_MS;
  });
}

// The sent log: { k: entryKey, at: when it went out (or was skipped), skip?:
// why it was skipped }. A week of it is kept.
function pruneSentLog(log: any[], nowMs: number): any[] {
  const seen = new Set<string>();
  return (Array.isArray(log) ? log : []).filter((l: any) => {
    if (!l?.k || seen.has(l.k)) return false;
    seen.add(l.k);
    const at = utcMs(l.at);
    return !Number.isFinite(at) || nowMs - at <= HISTORY_KEEP_MS;
  });
}

// Marks every planned nudge the log says went out (or was skipped).
function applySentLog(schedule: any[], log: any[]): any[] {
  const byKey = new Map<string, any>();
  for (const l of log || []) if (l?.k) byKey.set(l.k, l);
  return (schedule || []).map((e: any) => {
    const l = byKey.get(entryKey(e));
    if (!l) return e;
    return { ...e, sent: true, sent_at: e.sent_at || l.at, ...(l.skip ? { skipped_reason: l.skip } : {}) };
  });
}

// One entry per nudge; a copy marked sent wins over an unsent one.
function mergeEntries(list: any[]): any[] {
  const byKey = new Map<string, any>();
  for (const e of list) {
    const k = entryKey(e);
    const had = byKey.get(k);
    if (!had || (!had.sent && e.sent)) byKey.set(k, e);
  }
  return [...byKey.values()].sort((a, b) => (utcMs(a.send_at) || 0) - (utcMs(b.send_at) || 0));
}

async function freshUser(base44: any, user: any): Promise<any | null> {
  try {
    const rows = await base44.asServiceRole.entities.User.filter({ email: user.email });
    return rows?.[0] || null;
  } catch (e) {
    console.error('[SMART NUDGE] Could not re-read', user.email, e);
    return null;
  }
}

// What the planner reads on a task, boiled down to a short fingerprint, so a
// change of any kind (however it was made) is noticed. Not the bookkeeping:
// booked pushes, swipe/snooze counters, a rhythm task's moving next ping.
const PRINT_FIELDS = [
  'title', 'description', 'notes', 'original_input', 'urgency', 'energy_required',
  'due_date', 'start_date', 'next_reminder', 'event_time', 'anchor_time', 'day_only_task',
  'deadline_style', 'location', 'reminder_wish', 'tag', 'classification', 'life_area',
  'recurrence_pattern', 'recurrence_days', 'reminder_interval', 'due_date_pushes',
];
function hashString(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
function currentPrints(pool: any[], subtasksByParent: Record<string, any[]>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of pool) {
    const rhythm = RECURRING_INTERVALS.has(t.reminder_interval);
    const fields = PRINT_FIELDS.map((f) => (rhythm && f === 'next_reminder') ? null : (t[f] ?? null));
    const steps = (subtasksByParent[t.id] || [])
      .map((x: any) => `${x.id}:${x.status}:${x.title}`)
      .sort();
    out[t.id] = hashString(JSON.stringify([fields, steps]));
  }
  return out;
}

async function alreadyInLedger(base44: any, email: string, entry: any): Promise<boolean> {
  try {
    const rows = await base44.asServiceRole.entities.NotificationLedger.filter({
      user_email: email,
      task_id: entry.task_id || '',
      kind: 'smart_nudge',
    }, '-created_date', 20);
    const due = utcMs(entry.send_at);
    const title = String(entry.title || '').slice(0, 120);
    return (rows || []).some((r: any) => r.title === title && utcMs(r.send_at) >= due - 60 * 1000);
  } catch {
    return false; // never let a lookup failure silence a nudge
  }
}

// Per task: what went out about it this past week (the sent nudges kept on the
// person, HISTORY_KEEP_MS), with the words, newest first. Smart Reminders used
// to be told only when it last brought a task up, never what it said, so it
// kept sending the same thing at the same times: Sally, who has alarms on, got
// "Give the oil room clean out two minutes … one small area" around 7:40 AM and
// 4:10 PM nearly every day Oct 13–18 2026 while she snoozed it 4 times, tapped
// Later, let it ring out and pressed Home on it. Anna's rule: once a task has
// been put off 3 or more times it must stop getting the same notifications
// (Oct 18 2026: "If I have a rule and smart reminders isnt following it... why
// would you not strive to follow my rule").
function pastNudgesFor(schedule: any[]) {
  const out = new Map<string, { at: number; body: string }[]>();
  for (const e of schedule || []) {
    if (!e?.sent || e.skipped_reason || e.type === 'roundup') continue;
    const at = utcMs(e.sent_at || e.send_at);
    const body = String(e.body || '').replace(/\s+/g, ' ').trim();
    if (!Number.isFinite(at) || !body) continue;
    for (const id of entryTaskIds(e)) {
      const list = out.get(id) || [];
      list.push({ at, body });
      out.set(id, list);
    }
  }
  for (const list of out.values()) list.sort((a, b) => b.at - a.at);
  return out;
}

// Per task: when it was nudged today, and the last time before today.
function nudgeHistoryFor(schedule: any[], todayStr: string, dayOf: (ms: number) => string) {
  const out = new Map<string, { today: number[]; lastBefore: number }>();
  for (const e of schedule || []) {
    if (!e?.sent || e.skipped_reason) continue;
    const at = utcMs(e.sent_at || e.send_at);
    if (!Number.isFinite(at)) continue;
    const isToday = dayOf(at) === todayStr;
    for (const id of entryTaskIds(e)) {
      const h = out.get(id) || { today: [], lastBefore: NaN };
      if (isToday) h.today.push(at);
      else if (!(h.lastBefore >= at)) h.lastBefore = at;
      out.set(id, h);
    }
  }
  return out;
}

// ── Work ─────────────────────────────────────────────────────────────────────

function hhmmLabel(hhmm: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
  if (!m) return '';
  const h = Number(m[1]);
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
}

// The next seven days of the person's work schedule, in either shape the app
// saves: the same days every week (on the profile) or dated shifts entered a
// week at a time (WorkShift).
function workContext(user: any, shifts: any[], now: Date, timeZone: string) {
  const [y, mo, d] = getLocalDateString(now, timeZone).split('-').map(Number);
  const varies = (user?.work_schedule_mode || 'fixed') === 'varies';
  const lines: string[] = [];
  const shiftFor = (day: Date) => {
    const key = day.toISOString().slice(0, 10);
    if (varies) {
      const s = (shifts || []).find((x: any) => x.shift_date === key);
      return { start: s?.arrive_by || '', end: s?.ends_at || '' };
    }
    const f = (user?.work_fixed_days || []).find((x: any) => Number(x.day) === day.getUTCDay());
    return { start: f?.arrive_by || '', end: f?.ends_at || '' };
  };
  const mins = (hhmm: string) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || '');
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  };
  // Last night's shift, still going after midnight (Oct 12 2026: the list
  // started at today, so at 3 AM mid-shift the planner thought they were free).
  {
    const last = shiftFor(new Date(Date.UTC(y, mo - 1, d - 1, 12)));
    const s0 = mins(last.start);
    const e0 = mins(last.end);
    if (s0 != null && e0 != null && e0 < s0 && localMinutesOfDay(now, timeZone) < e0) {
      lines.push(`Right now: still on last night's shift, until ${hhmmLabel(last.end)}`);
    }
  }
  for (let i = 0; i < 7; i++) {
    const day = new Date(Date.UTC(y, mo - 1, d + i, 12));
    const key = day.toISOString().slice(0, 10);
    let start = '';
    let end = '';
    if (varies) {
      const s = (shifts || []).find((x: any) => x.shift_date === key);
      start = s?.arrive_by || '';
      end = s?.ends_at || '';
    } else {
      const f = (user?.work_fixed_days || []).find((x: any) => Number(x.day) === day.getUTCDay());
      start = f?.arrive_by || '';
      end = f?.ends_at || '';
    }
    if (!hhmmLabel(start)) continue;
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow'
      : day.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });
    const overnight = mins(end) != null && mins(start) != null && (mins(end) as number) < (mins(start) as number);
    lines.push(`${label}: ${hhmmLabel(start)}${hhmmLabel(end) ? ` – ${hhmmLabel(end)}${overnight ? ' (ends the next morning)' : ''}` : ' (end time not saved)'}`);
  }
  return {
    lines,
    remote: user?.work_remote === true,
    quietAtWork: user?.work_quiet_enabled === true,
  };
}

// ── The planner ──────────────────────────────────────────────────────────────

const INTERVAL_WORDS: Record<string, string> = {
  '10min': '10 minutes', '20min': '20 minutes', '30min': '30 minutes', '1hour': 'hour',
  '2hours': '2 hours', '4hours': '4 hours', daily: 'day', every_other_day: 'other day',
};

function recurrenceLabel(t: any): string {
  const p = t.recurrence_pattern;
  if (!p || p === 'none') return '';
  if (p === 'weekly' && Array.isArray(t.recurrence_days) && t.recurrence_days.length) {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return `every ${t.recurrence_days.map((n: number) => names[n]).filter(Boolean).join(', ')}`;
  }
  return String(p).replace(/_/g, ' ');
}

interface PlanContext {
  // The moment being planned for (REPLAY sets an earlier one); now by default.
  nowMs?: number;
  localMin: number;
  timeZone: string;
  quietStartMin: number;
  quietEndMin: number;
  subtasksByParent: Record<string, any[]>;
  events: any[];
  homeOrigin: string;
  aboutMe: string;
  avoidTolls: boolean;
  nudgeHistory: Map<string, { today: number[]; lastBefore: number }>;
  // What went out about each task this past week, words included (pastNudgesFor).
  pastNudges?: Map<string, { at: number; body: string }[]>;
  // FIRST WIN (firstWinFor): the welcome task they gave "Later today" or
  // "Sometime tomorrow", and the window its first reminder goes out in.
  firstWin?: { taskId: string; fromMs: number; untilMs: number; pick: string } | null;
  queued: any[];
  recentSent: number[];
  work: { lines: string[]; remote: boolean; quietAtWork: boolean };
  doneToday: string[];
  showReactions: boolean;
  // Every notification the app sends them today (all senders), and whether
  // they're looking at the app at all.
  dayPushes: { at: number; title: string; mine: boolean; taskId?: string; kind?: string; answer?: { choice: string; at: number; how?: string }; answers?: { choice: string; at: number; how?: string; minutes?: number }[] }[];
  // How their day has started (dayStartLine).
  dayStart?: string;
  // Joined in the last day, nothing from Smart Reminders yet.
  newAccount?: boolean;
  // Open tasks NEW HERE does not count: a repeating task's next round whose
  // day is still ahead (shared/nextRound.ts).
  laterRounds?: Set<string>;
  // Joined in the last 3 days, not back since their first day (EARLY DAYS).
  earlyDays?: boolean;
  // They answered No to "Are your reminders helping?": one a day (ONE A DAY).
  oneADay?: boolean;
  // No sign of them for 3 days, or none since the day they joined: the day's
  // ceiling, why, and how many went out today (AWAY N DAYS / NOT BACK SINCE
  // THEIR FIRST DAY; shared/awayCeiling.ts).
  awayCeiling?: { days: number; cap: number; sent: number; why?: string; joinedMs?: number } | null;
  // THE LAST 7 DAYS: one line per day, and the count since the last sign of them.
  weekLines?: string[] | null;
  weekSince?: string;
  lastSeenMs: number;
  sentSinceSeen: number;
  seenCountIsFloor: boolean;
  // Their reminders arrive as regular notifications, which report nothing
  // back (onPlainNotifications): the planner is told so (HOW REMINDERS REACH THEM).
  plainNotifications?: boolean;
  spokenAlarm?: boolean;
  // A look taken after at least one of today's nudges has already gone out
  // (a second look, an "are they landing?" look, a re-plan after an edit):
  // the planner is told so, and judges any addition against the whole day.
  laterLook: boolean;
  lastRoundupMs: number;
  useBrief: boolean;
  // Owner replays only (see "Replay extras" at the top of the handler): a
  // candidate brief to plan with instead of the live one, and a dry run that
  // stops before the model is asked.
  briefText?: string | null;
  dryRun?: boolean;
  // PLANNER V2 (top of file), and what it held back at its earlier looks.
  v2?: boolean;
  passedBefore?: any[];
  // HELD BACK DAY AFTER DAY (WAITED_LINE_LIVE, top of file), and Anna's rule
  // on it (WAITED_RULE_LIVE).
  waitedLine?: boolean;
  waitedRule?: boolean;
  medsApart?: boolean;
  oneTask?: boolean;
  // DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts): the rule is on, and
  // whether this person's app can be sent the day-7 question.
  remindedRule?: boolean;
  stillWantAsk?: boolean;
  sentTodayCount?: Map<string, number>;
  fixed: any[];
  habits?: Record<string, any>;
  // Filled in by generateDailySchedule for THIS call (see PlanOut).
  out?: PlanOut;
}

// What one plan hands back beside its nudges: the tasks it left alone and
// why (kept on the person's record as smart_nudge_passed, for reviewing the
// planner's judgment; never sent to anyone), the prompt it was shown (a
// preview returns it), when it asked to look again, and the earliest JUST
// ADDED hold ending. Per call, on ctx.out — not the module-level `last*`
// variables below, which are kept only as a fallback. Several requests run in
// one isolate at once (a scheduled run, onTaskUpdate's re-plan of one person,
// a preview), and a module-level variable written before or after the model
// call was read back by whichever request got there next: Nov 3 2026, a
// preview of Liz came back showing another person's prompt.
interface PlanOut {
  passed: any[];
  prompt: string;
  lookAgain: number | null;
  holdEndsMs: number;
}
const newPlanOut = (): PlanOut => ({ passed: [], prompt: '', lookAgain: null, holdEndsMs: NaN });

let lastPassed: any[] = [];
let lastPrompt = '';
// JUST ADDED (Anna, Nov 2 2026: "can we make it so that smart reminders do
// not remind someone of something they just added? For example, I made a task
// to clean out all the fridges what seems like recently and just got a
// reminder"). She typed "Clean out all fridges" at 6:39 PM and its first
// nudge rang at 7:29 PM. Since Oct 22 the planner was told a task under 30
// minutes old was still in front of them; at 49 minutes it called the gap
// "space after writing it down". So this is a hold in code now, not a prompt
// hint: for the first 2 hours after a task is added, it isn't the planner's
// to mention (see holdEndOf in generateDailySchedule for what isn't held).
// A task they marked high priority or urgent waits 1 hour instead (Anna, Nov
// 2 2026: "If a task is urgent or high priority, it can wait an hour").
// The earliest hold ending in the last plan, so the next look comes then.
const JUST_ADDED_HOLD_MS = 2 * 60 * 60 * 1000;
const JUST_ADDED_HOLD_PRESSING_MS = 60 * 60 * 1000;
let lastHoldEndsMs = NaN;
// When the last look asked to look again if nothing changes first, in minutes
// (ONE NUDGE AT A TIME, top of file); null when it didn't say.
let lastLookAgain: number | null = null;

// When to look again after a look: the time it asked for (no sooner than the
// next check or two, no later than a day), or, when it said nothing, after
// its nudge goes out (no time needed) — and in an hour when it picked nothing.
// Never more than 3 hours between looks while they're awake (Anna, Nov 2
// 2026: "at minimum, it should check every 3 hours"). The planner picks its own
// look-again time (15 minutes to a day); at 8:09 AM it gave a new person's
// undated task a look at 6 PM, so one morning guess decided the whole day.
// A 3-hour mark that falls inside their quiet hours moves to when those end
// (nothing is sent overnight, so a look then would only cost an AI call), and
// never later than the planner's own pick.
const LOOK_MAX_AWAKE_MIN = 180;
function nextLookIso(
  minutes: number | null, picked: number, nowMs: number,
  quiet?: { startMin: number; endMin: number; timeZone: string },
): string | null {
  // A nudge picked with no look-again time used to mean "look again once it
  // goes out", even when it was hours away; now that waits 3 hours at most too
  // (once it goes out, the look comes at once anyway).
  if (minutes !== null || picked > 0) {
    let m = minutes !== null ? Math.min(Math.max(minutes, 15), 24 * 60) : 24 * 60;
    if (m > LOOK_MAX_AWAKE_MIN) {
      const capAt = new Date(nowMs + LOOK_MAX_AWAKE_MIN * 60 * 1000);
      if (quiet && quiet.startMin !== quiet.endMin && isInQuietHours(capAt, quiet.startMin, quiet.endMin, quiet.timeZone)) {
        const toEnd = (quiet.endMin - localMinutesOfDay(capAt, quiet.timeZone) + 24 * 60) % (24 * 60);
        m = Math.min(m, LOOK_MAX_AWAKE_MIN + toEnd);
      } else {
        m = LOOK_MAX_AWAKE_MIN;
      }
    }
    return new Date(nowMs + m * 60 * 1000).toISOString();
  }
  return new Date(nowMs + 60 * 60 * 1000).toISOString();
}
const PASSED_KEEP_MS = 3 * 24 * 60 * 60 * 1000;
const PASSED_MAX = 60;
function mergePassed(prev: any, add: any[], nowMs: number): any[] {
  const kept = (Array.isArray(prev) ? prev : []).filter((p: any) => {
    const at = utcMs(p?.at);
    return Number.isFinite(at) && nowMs - at < PASSED_KEEP_MS;
  });
  return [...kept, ...add].slice(-PASSED_MAX);
}

// HELD BACK DAY AFTER DAY (WAITED_LINE_LIVE, top of file): on how many days
// in a row, counting back from yesterday, a task was held back with nothing
// going out about it. heldDays: the owner's dates (YYYY-MM-DD) that have a
// "passed" row for the task; sentDays: the dates a Smart Reminder about it
// went out. 0 when yesterday isn't such a day (a day with no row, because the
// task wasn't on the planner's list, ends the count).
function heldDaysRunning(heldDays: Iterable<string>, sentDays: Iterable<string>, todayStr: string): number {
  const held = new Set(heldDays);
  const sent = new Set(sentDays);
  const base = Date.parse(`${todayStr}T00:00:00Z`);
  if (!Number.isFinite(base)) return 0;
  let n = 0;
  for (let k = 1; k <= 14; k++) {
    const day = new Date(base - k * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    if (!held.has(day) || sent.has(day)) break;
    n++;
  }
  return n;
}

// PLANNER V2, 3: one row per task per day, the newest answer with how many
// looks held the task back that day (n). Rows from before V2 (one per look)
// are folded in the same way the first time a task is passed again.
function mergePassedV2(prev: any, add: any[], nowMs: number, dayOf: (ms: number) => string): any[] {
  let kept = (Array.isArray(prev) ? prev : []).filter((p: any) => {
    const at = utcMs(p?.at);
    return Number.isFinite(at) && nowMs - at < PASSED_KEEP_MS;
  });
  for (const a of add || []) {
    const aAt = utcMs(a?.at);
    if (!a?.task_id || !Number.isFinite(aAt)) continue;
    const day = dayOf(aAt);
    let n = 1;
    kept = kept.filter((p: any) => {
      if (p?.task_id !== a.task_id || dayOf(utcMs(p.at)) !== day) return true;
      n += Math.max(1, Math.floor(Number(p?.n) || 1));
      return false;
    });
    kept.push({ ...a, n });
  }
  return kept.slice(-PASSED_MAX_V2);
}

async function generateDailySchedule(tasks: any[], ctx: PlanContext): Promise<any[] | null> {
  lastPassed = [];
  lastPrompt = '';
  lastLookAgain = null;
  lastHoldEndsMs = NaN;
  const out: PlanOut = ctx.out || newPlanOut();
  const {
    localMin, timeZone, quietStartMin, quietEndMin, subtasksByParent, events,
    homeOrigin, aboutMe, avoidTolls, nudgeHistory, queued, recentSent, work, doneToday, showReactions,
    dayPushes, lastSeenMs, sentSinceSeen, seenCountIsFloor, laterLook, lastRoundupMs,
  } = ctx;
  const v2 = ctx.v2 === true && ctx.useBrief;
  const hour = Math.floor(localMin / 60);
  const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  const timeStr = formatTime(localMin);
  // A 0/0 window means the user has quiet hours turned OFF — the day runs to midnight.
  const noQuietHours = quietStartMin === quietEndMin;
  const quietStartStr = formatTime(quietStartMin);
  const quietEndStr = formatTime(quietEndMin);
  // Their bedtime is when their quiet hours start, whatever the clock says.
  const cutoffLabel = noQuietHours ? 'midnight' : `bedtime (their quiet hours start at ${quietStartStr})`;
  // The clock's word for the time can be wrong for them: 4 PM is morning to
  // someone who sleeps days (Anna, Oct 12 2026). Say so next to it.
  const sinceWakeMin = noQuietHours ? 9999 : (localMin - quietEndMin + 24 * 60) % (24 * 60);
  const toBedMin = noQuietHours ? 9999 : (quietStartMin - localMin + 24 * 60) % (24 * 60);
  const theirPartOfDay = sinceWakeMin < 180 && timeOfDay !== 'morning'
    ? '; the start of THEIR day: they keep different hours'
    : toBedMin <= 180 && timeOfDay !== 'evening'
      ? '; the end of THEIR day: they keep different hours'
      : '';
  const now = new Date(Number.isFinite(ctx.nowMs) ? (ctx.nowMs as number) : Date.now());
  const nowMs = now.getTime();
  // Their day (theirDayKey): "today", "tomorrow" and "late" go by it, so a
  // task due Monday is still due today at 2 AM on a night shift.
  const dayOf = (ms: number) => theirDayKey(new Date(ms), timeZone, quietStartMin, quietEndMin);
  const todayStr = dayOf(now.getTime());
  const daysTo = (iso: string) => {
    const ms = utcMs(iso);
    if (!Number.isFinite(ms)) return NaN;
    return Math.round((Date.parse(dayOf(ms) + 'T00:00:00Z') - Date.parse(todayStr + 'T00:00:00Z')) / (24 * 60 * 60 * 1000));
  };
  const todayLabel = new Intl.DateTimeFormat('en-US', {
    timeZone, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  }).format(now);

  // How much of today is left before quiet hours — a due-today task at 8 PM
  // with quiet hours at 9 PM has ONE hour, not "the rest of the day". Quiet
  // hours that start after midnight (1 AM, or 8 AM for someone who sleeps
  // days) are counted to their real start, not cut off at midnight.
  const minsLeftToday = noQuietHours
    ? 24 * 60 - localMin
    : isInQuietHours(new Date(nowMs), quietStartMin, quietEndMin, timeZone) ? 0 : (quietStartMin - localMin + 24 * 60) % (24 * 60);
  const hoursLeftStr = minsLeftToday < 60 ? `${minsLeftToday} minutes` : `${Math.round(minsLeftToday / 60 * 10) / 10} hours`;

  // JUST ADDED (top of file): when a task's 2-hour hold ends, or NaN when it
  // isn't held. Not held: a calendar import (nobody just wrote it down), a
  // task due today or already late (waiting there can cost something real),
  // and one with their own words about reminding it (REMINDER WISH: "remind
  // me in 20 minutes" is theirs to set). On a new account's first day the
  // hold ends 45 minutes before bedtime at the latest (never under 30 minutes
  // after adding), so NEW HERE's day-one mention still fits.
  const holdEndOf = (t: any): number => {
    // FIRST WIN: held until its window opens, whatever else applies.
    if (ctx.firstWin && t.id === ctx.firstWin.taskId) return ctx.firstWin.fromMs > nowMs ? ctx.firstWin.fromMs : NaN;
    if (t.google_event_id) return NaN;
    if (String(t.reminder_wish || '').trim()) return NaN;
    const created = utcMs(t.created_date);
    const holdMs = t.urgency === 'high' || t.urgency === 'urgent' ? JUST_ADDED_HOLD_PRESSING_MS : JUST_ADDED_HOLD_MS;
    if (!Number.isFinite(created) || nowMs - created >= holdMs) return NaN;
    const due = t.due_date || t.start_date;
    if (due) {
      const d = daysTo(due);
      if (Number.isFinite(d) && d <= 0) return NaN;
    }
    let end = created + holdMs;
    if (ctx.newAccount && !ctx.earlyDays && !noQuietHours) {
      const bedMs = nowMs + minsLeftToday * 60 * 1000;
      end = Math.max(created + 30 * 60 * 1000, Math.min(end, bedMs - 45 * 60 * 1000));
    }
    return end > nowMs ? end : NaN;
  };
  // PLANNER V2, 3: what it said about each task at its earlier looks: how
  // many looks held it back today, and the newest answer (its reason and when
  // it said it would come back). A row from an earlier day is shown as that.
  const passedByTask = new Map<string, { nToday: number; at: number; why: string; backAt: number; notToday: boolean; today: boolean }>();
  if (v2) {
    const rows = (Array.isArray(ctx.passedBefore) ? ctx.passedBefore : [])
      .map((p: any) => ({ id: String(p?.task_id || ''), at: utcMs(p?.at), why: String(p?.why || '').replace(/\s+/g, ' ').trim().slice(0, 160), backAt: utcMs(p?.back_at), notToday: p?.not_today === true, n: Math.max(1, Math.floor(Number(p?.n) || 1)) }))
      .filter((p: any) => p.id && Number.isFinite(p.at) && p.at <= nowMs)
      .sort((a: any, b: any) => a.at - b.at);
    for (const r of rows) {
      const today = dayOf(r.at) === todayStr;
      const cur = passedByTask.get(r.id);
      passedByTask.set(r.id, { nToday: (cur?.nToday || 0) + (today ? r.n : 0), at: r.at, why: r.why, backAt: r.backAt, notToday: r.notToday, today });
    }
  }
  // HELD BACK DAY AFTER DAY (WAITED_LINE_LIVE): the days before today each
  // task has a "passed" row on.
  const heldDaysByTask = new Map<string, Set<string>>();
  if (v2 && ctx.waitedLine) {
    for (const p of (Array.isArray(ctx.passedBefore) ? ctx.passedBefore : [])) {
      const id = String(p?.task_id || '');
      const at = utcMs(p?.at);
      if (!id || !Number.isFinite(at) || at > nowMs) continue;
      const day = dayOf(at);
      if (day === todayStr) continue;
      const set = heldDaysByTask.get(id) || new Set<string>();
      set.add(day);
      heldDaysByTask.set(id, set);
    }
  }
  const holdEnds = new Map<string, number>();
  for (const t of tasks) {
    const end = holdEndOf(t);
    if (Number.isFinite(end)) holdEnds.set(t.id, end);
  }
  if (holdEnds.size) { lastHoldEndsMs = Math.min(...holdEnds.values()); out.holdEndsMs = lastHoldEndsMs; }

  // DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts): where each
  // task stands today, and how many Smart Reminders about it have gone out today (the
  // day-7 question is one of them).
  const remindedBy = new Map<string, ReturnType<typeof remindedState>>();
  if (ctx.remindedRule) {
    for (const t of tasks) remindedBy.set(t.id, remindedState(t, subtasksByParent[t.id] || [], { todayStr, dayOf, dateMs: taskDateMs(t) }));
  }
  const outTodayCount = (id: string) => Math.max(
    nudgeHistory.get(id)?.today.length || 0,
    ctx.sentTodayCount?.get(id) || 0,
    (ctx.pastNudges?.get(id) || []).filter((p) => p.at <= nowMs && dayOf(p.at) === todayStr).length,
    remindedBy.get(id)?.askedToday ? 1 : 0,
  );
  // Held, and today's have all gone out: why it isn't theirs today.
  const heldDone = (id: string): string => {
    const u = remindedBy.get(id);
    if (!u?.capped || outTodayCount(id) < u.cap) return '';
    return `Smart Reminders about it went out on ${u.days} different days and it still isn't done, so ${u.cap === 1 ? 'ONE reminder about it reaches them a day' : `at most ${u.cap} reminders about it reach them a day`} now, whatever they press on one, and today's ${u.cap === 1 ? 'went' : 'have gone'} out${u.askedToday ? ` (${u.cap === 1 ? 'it was' : 'one was'} the app's own question to them about the task, in place of a reminder)` : ''}`;
  };

  // Hard filter, not a prompt instruction: a day-tied task ("do X on Nov 1")
  // cannot be acted on early, so it must never reach the LLM until the night
  // before. The prompt said as much and the model still nudged a form that
  // wasn't due for two months — so this is enforced in code now.
  const nudgeable = tasks.filter((t) => {
    // Just added: held (JUST ADDED, above). It's listed for the planner as
    // context, with when it becomes theirs.
    if (holdEnds.has(t.id)) return false;
    // They tapped Later and the break runs past today: nothing to plan for it.
    // A break that ends later today stays in, with the break stated on its
    // line, so the planner can put a check-in after it (or nothing).
    const breakMs = utcMs(t.later_until);
    if (Number.isFinite(breakMs) && breakMs > nowMs && dayOf(breakMs) !== todayStr) return false;
    // Put off on 3 different days: the eased plan (shared/easeOff.ts, Anna,
    // Oct 22 2026). ONE mention a day, so once it went out today, nothing
    // more; on the lowest plan, one every other day, so nothing while one
    // went out today or yesterday (Anna, Nov 11 2026).
    // PLANNER V2, 4: the one-a-day plans are no longer a cap (the line says
    // what happened and the planner judges); every other day still is.
    const ease = easeNow(t);
    if (ease && !(v2 && ease.gapDays === 1) && easeTooSoon(ease, (ctx.pastNudges?.get(t.id) || []).map((p) => dayOf(p.at)), todayStr)) return false;
    // DAYS OF REMINDERS, STILL NOT DONE: two reminded days behind it, so ONE
    // Smart Reminder about it a day (two when it is high priority). Today's
    // have gone out: nothing more about it today.
    if (heldDone(t.id)) return false;
    if (!t.due_date || !t.day_only_task) return true;
    if (t.deadline_style === 'by') return true; // deadlines get runway
    const days = daysTo(t.due_date);
    return !(Number.isFinite(days) && days > 1);
  });
  if (nudgeable.length === 0) return [];
  // Kept out of the plan, but the brief planner still sees them as context.
  const notYet = tasks.filter((t) => !nudgeable.includes(t));
  tasks = nudgeable;

  const clock = (ms: number) =>
    new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(ms));
  const dayWord = (ms: number) =>
    new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(ms));
  const daysFromToday = (ms: number) => daysTo(new Date(ms).toISOString());
  const whenLabel = (ms: number) => {
    const d = daysFromToday(ms);
    if (d === 0) return `${clock(ms)} today`;
    if (d === -1) return `yesterday at ${clock(ms)}`;
    if (d === 1) return `tomorrow at ${clock(ms)}`;
    return `${dayWord(ms)} at ${clock(ms)}`;
  };
  const span = (ms: number) => {
    const mins = Math.round(Math.abs(ms) / 60000);
    if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'}`;
    const hrs = mins / 60;
    if (hrs < 36) {
      const r = Math.round(hrs * 10) / 10;
      return `${r} hour${r === 1 ? '' : 's'}`;
    }
    const days = Math.round(hrs / 24);
    return `${days} day${days === 1 ? '' : 's'}`;
  };
  const daysAgoLabel = (ms: number) => {
    const d = -daysFromToday(ms);
    return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`;
  };
  // How long ago a task was added, to the minute when it's recent. Anna, Oct
  // 22 2026: "I just made this task less than 4 minutes ago and it gave me an
  // alarm for it". The planner only saw "added today", so a high-priority task
  // nobody had mentioned yet looked overdue for a mention: the CRV question
  // rang 2 minutes after she typed it (10:49 PM), the acupuncture call 10
  // minutes after (Oct 20). Someone who just wrote a task down is looking at
  // it; so is someone who just checked off the last one of a repeating task
  // (its next copy is made then). A calendar import (google_event_id) is
  // neither.
  const addedLabel = (t: any, ms: number) => {
    const mins = Math.max(0, Math.round((nowMs - ms) / 60000));
    if (mins < 30 && !t?.google_event_id) {
      return `added ${mins <= 1 ? 'just now' : `${mins} minutes ago`}: they were just dealing with it (writing it down, or checking off the last one if it repeats), so it's in front of them and its first mention waits for a later good moment, not the next few minutes, unless waiting would cost something real`;
    }
    if (mins < 120) return `added ${mins} minutes ago`;
    return `added ${daysAgoLabel(ms)}`;
  };

  const taskList = tasks.map((t, i) => {
    let dueInfo = 'no due date';
    const pin = pinnedMoment(t);
    if (isClockDeadline(t) && Number.isFinite(pin)) {
      // "By 5 PM": a deadline with a clock time.
      const days = daysFromToday(pin);
      if (pin <= nowMs) {
        dueInfo = `⚠️ OVERDUE — its deadline was ${whenLabel(pin)} (${span(nowMs - pin)} ago) and it isn't done`;
      } else if (days === 0) {
        dueInfo = `⏰ DEADLINE TODAY AT ${clock(pin)} — only ${span(pin - nowMs)} left. A clock deadline: the window closes at ${clock(pin)}, not at bedtime`;
      } else {
        dueInfo = `DEADLINE ${whenLabel(pin)} (in ${days} day${days === 1 ? '' : 's'}) — can be worked on any time before then`;
      }
    } else if (isAtTime(t) && Number.isFinite(pin)) {
      // An "at" task: its own reminder is booked for its time; once that has
      // gone by undone, it's overdue.
      dueInfo = pin > nowMs
        ? `SET FOR ${whenLabel(pin)} — its reminder at that time is already booked and goes out on its own`
        : `⚠️ OVERDUE — MISSED ITS TIME: it was set for ${whenLabel(pin)} (${span(nowMs - pin)} ago) and hasn't been done`;
    } else if (t.due_date) {
      const days = daysTo(t.due_date);
      if (days === 0) {
        dueInfo = `⚠️ DUE TODAY — only ${hoursLeftStr} left before ${cutoffLabel}. Must be nudged in this window.`;
      } else
      if (t.day_only_task && t.deadline_style === 'by') {
        // DEADLINE: the work can happen any time before this date, so lead-up
        // nudges are appropriate and expected.
        dueInfo = days === 0 ? 'DEADLINE: must be finished TODAY' : days === 1 ? 'DEADLINE: must be finished by tomorrow' : days > 0 ? `DEADLINE in ${days} days (${formatDateShort(t.due_date, timeZone)}) — can be worked on any time before then` : `OVERDUE by ${Math.abs(days)} day(s)`;
      } else if (t.day_only_task) {
        // "ON that day": nothing can be done sooner — do not nudge early.
        dueInfo = days === 0 ? 'HAPPENS TODAY (tied to today only)' : days === 1 ? 'happens TOMORROW (tied to that day — do not nudge before then except a night-before heads-up)' : days > 0 ? `happens in ${days} days on ${formatDateShort(t.due_date, timeZone)} (tied to that specific day — cannot be done sooner)` : `OVERDUE by ${Math.abs(days)} day(s)`;
      } else {
        // A plain due date is a DEADLINE too — the work can start any time
        // before it — so label it the same way the day-only deadlines are
        // labelled, or the runway rules below never applied to it.
        dueInfo = days === 0 ? 'DEADLINE: must be finished TODAY' : days === 1 ? 'DEADLINE: must be finished by tomorrow' : days > 0 ? `DEADLINE in ${days} days (${formatDateShort(t.due_date, timeZone)}) — can be worked on any time before then` : `OVERDUE by ${Math.abs(days)} day(s)`;
      }
    }
    let windowInfo = '';
    if (t.start_date && t.due_date) {
      windowInfo = ` [working window: ${formatDateShort(t.start_date, timeZone)} → ${formatDateShort(t.due_date, timeZone)}]`;
    } else if (t.start_date) {
      windowInfo = `, started on it ${formatDateShort(t.start_date, timeZone)}`;
    }
    // The clock time they named, when it isn't already in the line above.
    const anchorInfo = !Number.isFinite(pin) && hhmmLabel(t.anchor_time) ? `, time they named: ${hhmmLabel(t.anchor_time)}` : '';
    // Due-date push count — lets the LLM spot chronically postponed tasks and
    // suggest breaking them down or acknowledging the avoidance pattern.
    const pushInfo = (t.due_date_pushes || 0) > 0 ? `, pushed ${t.due_date_pushes}x` : '';
    // Sub-task progress — lets the LLM acknowledge where the user is in a
    // multi-step task (e.g. "you've got the laundry going — don't forget to
    // move it to the dryer"). Only sub-tasks that belong to THIS parent.
    const subs = (subtasksByParent[t.id] || []).sort((a: any, b: any) => (a.subtask_order || 0) - (b.subtask_order || 0));
    let subInfo = '';
    if (subs.length > 0) {
      const done = subs.filter((s: any) => s.status === 'completed');
      const steps = subs.map((s: any) => s.status === 'completed' ? `✓${s.title}` : `○${s.title}`).join(', ');
      subInfo = ` [${done.length}/${subs.length} steps done: ${steps}]`;
    }
    const notesText = [t.description, t.notes].map((x) => String(x || '').trim()).filter(Boolean).join(' / ').replace(/\s+/g, ' ');
    const descInfo = notesText ? ` — notes: ${notesText.slice(0, 400)}${notesText.length > 400 ? '…' : ''}` : '';
    // What they actually said when they added it, when it says more than the title.
    const said = String(t.original_input || '').trim().replace(/\s+/g, ' ');
    const saidInfo = said && said.toLowerCase() !== String(t.title || '').trim().toLowerCase()
      ? ` — in their words: "${said.slice(0, 300)}${said.length > 300 ? '…' : ''}"`
      : '';
    // Location is only ever present when the user explicitly entered one.
    const loc = (t.location || '').trim();
    const locInfo = loc ? `, LOCATION: ${loc}` : '';
    // The boss's own instruction about reminding this one, when they gave one.
    const wish = String(t.reminder_wish || '').trim().replace(/\s+/g, ' ').slice(0, 200);
    const wishInfo = wish ? `, REMINDER WISH: "${wish}"` : '';
    // A label the boss typed and put on the task themselves, in any words.
    const tag = String(t.tag || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const tagInfo = tag ? `, TAG: "${tag}"` : '';
    const areaInfo = t.life_area === 'work' ? ', work' : ', personal';
    const billInfo = t.classification === 'payment' ? ', a bill/payment' : '';
    const repeatInfo = recurrenceLabel(t) ? `, repeats ${recurrenceLabel(t)} (this is the current one)` : '';
    const oldRhythmInfo = RECURRING_INTERVALS.has(t.reminder_interval)
      ? `, has an old "every ${INTERVAL_WORDS[t.reminder_interval] || t.reminder_interval}" setting that nothing sends — plan it like any other task`
      : '';
    const created = utcMs(t.created_date);
    const ageInfo = Number.isFinite(created) ? `, ${addedLabel(t, created)}` : '';
    const h = nudgeHistory.get(t.id);
    let historyInfo = '';
    if (h && h.today.length) {
      historyInfo = `, NUDGED TODAY at ${[...h.today].sort((a, b) => a - b).map(clock).join(', ')}`;
    } else if (h && Number.isFinite(h.lastBefore)) {
      historyInfo = `, last nudged ${daysAgoLabel(h.lastBefore)} — not yet today`;
    }
    // Always shown (see hasEnoughHistory): the planner has to know when a
    // task's reminders are being pushed away, whoever the person is.
    // Later tapped on its alarm: a break they asked for. Hard rule for the
    // planner, not a mood — nothing lands before it ends.
    const breakMs = utcMs(t.later_until);
    const laterInfo = Number.isFinite(breakMs) && breakMs > nowMs
      ? `, ON A BREAK UNTIL ${clock(breakMs)} (they tapped Later on its alarm): NOTHING about it before then — after it ends, at most one check-in today, or none`
      : '';
    let reactInfo = '';
    {
      const parts: string[] = [];
      if ((t.dismissed_count || 0) > 0) parts.push(`reminders closed or swiped away ${t.dismissed_count}x`);
      if ((t.snooze_count || 0) > 0) parts.push(`snoozed ${t.snooze_count}x`);
      if ((t.ignored_count || 0) > 0) parts.push(`alarm rang with no answer ${t.ignored_count}x`);
      if ((t.later_count || 0) > 0) parts.push(`alarm put off with "Later" ${t.later_count}x`);
      if ((t.closed_count || 0) > 0) parts.push(`alarm closed with Home or Back, no answer, ${t.closed_count}x`);
      const putOff = (t.dismissed_count || 0) + (t.snooze_count || 0) + (t.ignored_count || 0) + (t.later_count || 0) + (t.closed_count || 0);
      if (putOff >= 3) parts.push(`PUT OFF ${putOff} TIMES IN ALL — the reminders for this task are not working`);
      if (parts.length) reactInfo = `, HOW THEY'VE REACTED: ${parts.join(', ')}`;
    }
    return `${i + 1}. "${t.title}"${descInfo}${saidInfo} (${dueInfo}${windowInfo}, priority: ${t.urgency || 'medium'}, energy: ${t.energy_required || 'medium'}${areaInfo}${billInfo}${repeatInfo}${oldRhythmInfo}${anchorInfo}${locInfo}${ageInfo}${pushInfo}${wishInfo}${tagInfo}${historyInfo}${laterInfo}${reactInfo}${subInfo})`;
  }).join('\n');

  const urgentCount = tasks.filter(t => t.urgency === 'urgent').length;
  const nudgedTodayTitles = tasks
    .filter((t) => (nudgeHistory.get(t.id)?.today.length || 0) > 0)
    .map((t) => t.title);

  // Appointments: today's (they can anchor a same-trip errand) and the rest
  // of the week (context for prep and timing). Never nudged here.
  const eventMs = (e: any) => utcMs(e.event_time || e.next_reminder);
  const todaysEvents = (events || []).filter((e) => {
    const m = eventMs(e);
    return Number.isFinite(m) && dayOf(m) === todayStr;
  });
  const upcomingEvents = (events || [])
    .filter((e) => {
      const m = eventMs(e);
      if (!Number.isFinite(m)) return false;
      const d = daysFromToday(m);
      return d >= 1 && d <= 7;
    })
    .sort((a, b) => eventMs(a) - eventMs(b))
    .slice(0, 25);

  // Measured driving distances between the locations the user explicitly typed
  // in. Without this the LLM can only ask "if these are near each other…";
  // with it, it can say whether they actually are.
  // Today's appointments count too: an errand near a place the user is already
  // driving to is the strongest same-trip suggestion there is, so event
  // locations go into the same matrix as task locations.
  // Only appointments at a normal errand hour (8 AM – 6 PM local) can anchor a
  // "stop by on the way" suggestion — nobody wants to be told to grab cat food
  // on the way to a 9 PM event.
  const eventLocalHour = (e: any) => {
    try {
      return parseInt(new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', hour12: false }).format(new Date(eventMs(e))), 10);
    } catch { return -1; }
  };
  const isErrandFriendly = (e: any) => { const h = eventLocalHour(e); return h >= 8 && h < 18; };

  let proximityNotes = '';
  const located = [...tasks, ...todaysEvents.filter(isErrandFriendly)]
    .map(t => (t.location || '').trim())
    .filter(Boolean);
  if (located.length >= 2 || (located.length === 1 && homeOrigin)) {
    const prox = await getProximity(located, homeOrigin, null, { avoidTolls });
    proximityNotes = formatProximityNotes(prox);
  }

  // Fixed appointments today — context only, never nudged here.
  const eventList = todaysEvents.map((e) => {
    let t = '';
    try { t = clock(eventMs(e)); } catch { t = ''; }
    const loc = (e.location || '').trim();
    const offHours = loc && !isErrandFriendly(e) ? ' — OFF-HOURS: never pair an errand with this one' : '';
    return `- "${e.title}" at ${t}${loc ? `, LOCATION: ${loc}` : ''}${offHours}`;
  }).join('\n');
  const upcomingList = upcomingEvents.map((e) => {
    const loc = (e.location || '').trim();
    return `- "${e.title}" ${e.day_only_task ? `${dayWord(eventMs(e))} (all day)` : whenLabel(eventMs(e))}${loc ? `, at ${loc}` : ''}`;
  }).join('\n');

  const workBlock = work.lines.length
    ? `\nWORK SCHEDULE (${work.remote ? 'works from home' : 'goes in to work'}):\n${work.lines.map((l) => `- ${l}`).join('\n')}\n${work.quietAtWork
      ? 'They turned on "don\'t notify me at work": nothing you schedule inside those hours goes out until the shift ends, so plan around them — before work, or after.'
      : 'While they\'re working, only surface what can be done right there or in a minute by phone; save chores, errands and at-home things for before or after work.'}\n`
    : '';
  const doneBlock = doneToday.length
    ? `\nALREADY FINISHED TODAY (context only — good for momentum, never list them back):\n${doneToday.slice(0, 15).map((d) => `- "${d}"`).join('\n')}\n`
    : '';
  // The whole day's notifications, from every part of the app.
  const pushesSent = dayPushes.filter((p) => p.at <= nowMs).length;
  const pushesBooked = dayPushes.length - pushesSent;
  const dayBlock = `\nTHE BOSS'S DAY SO FAR — every notification the app sends them today, not only yours (appointment and "at" reminders, rhythms they asked for, commute alerts, your nudges):\n${
    dayPushes.length
      ? dayPushes.slice(0, 40).map((p) => `- ${clock(p.at)} ${p.title}${p.mine ? ' (your nudge)' : ''}${p.at > nowMs ? ' — booked, not sent yet' : ''}`).join('\n')
      : '- nothing yet'
  }\n(${pushesSent} sent so far today, ${pushesBooked} still booked for later)\n`;
  const roundupLine = `- Last parked-list roundup (LEAVE IT ALONE tags): ${Number.isFinite(lastRoundupMs) ? daysAgoLabel(lastRoundupMs) : 'never'}\n`;
  const seenLine = Number.isFinite(lastSeenMs)
    ? `- Last looked at the app: ${whenLabel(lastSeenMs)} (${daysAgoLabel(lastSeenMs)})${sentSinceSeen > 0 ? ` — ${seenCountIsFloor ? 'at least ' : ''}${sentSinceSeen} notification${sentSinceSeen === 1 ? ' has' : 's have'} gone out since then` : ' — nothing has gone out since'}\n`
    : '';
  const queuedBlock = queued.length
    ? `\nALREADY QUEUED — going out in the next few minutes no matter what (don't plan these again; space anything else around them):\n${queued.map((e) => `- "${e.title}" at ${clock(utcMs(e.send_at))}`).join('\n')}\n`
    : '';


  // ── What the brief planner is shown ──────────────────────────────────────
  // Facts only. The brief (base44/shared/reminderBrief.ts) is the whole of the
  // instructions; nothing in here tells the planner what to do with a fact
  // (no "must be nudged", no "these reminders aren't working", no scores).
  // The one exception is Anna's own put-off rule (pastNudgesFor; RULES.md §10,
  // point 4).
  const briefData = (): string => {
    // ONE TASK PER REMINDER (ONE_TASK_LIVE, top of file): what the answer is
    // asked for. Off, the two lines read as they always did.
    const idxLines = ctx.oneTask
      ? `      "task_index": <the number of the one task this reminder is about; 0 only for the roundup>,\n      "task_indexes": [<that same number and nothing else; for the roundup, every task it lists>],`
      : `      "task_index": <the number of the task, or 0 when it is about several>,\n      "task_indexes": [<the number of EVERY task the message is about>],`;
    // A yes to "you usually do this around…" (logTaskCompletion) on any open
    // task of the family.
    const famYes: Record<string, string> = {};
    for (const x of [...tasks, ...(ctx.fixed || [])]) {
      const s = x?.habit_suggestion;
      if (x?.task_family && s?.answer === 'yes' && /^\d{2}:\d{2}$/.test(s.time || '')) famYes[x.task_family] = s.time;
    }
    // Tasks that share a name (three "Take heart pill" tasks, set for 10 AM,
    // 3 PM and 8 PM, the 3 PM one made with Duplicate so it still carries the
    // words "every day at 10 a.m."). Each is its own task. The planner read
    // them as copies of one dose: "this may be a duplicate, so do not prompt
    // an additional dose", and the 3 PM one was never brought back after its
    // Later (Anna, Nov 15 2026: "leaving things out ... is a HUGE NO").
    const sameName = (v: any) => String(v || '').replace(/\s*\(the one set for [^)]*\)\s*$/, '').trim().toLowerCase();
    const nameCount: Record<string, number> = {};
    for (const x of [...tasks, ...(ctx.fixed || [])]) { const k = sameName(x?.title); if (k) nameCount[k] = (nameCount[k] || 0) + 1; }
    for (const d of doneToday) { const k = sameName(d); if (k) nameCount[k] = (nameCount[k] || 0) + 1; }
    // HELD BACK DAY AFTER DAY (WAITED_LINE_LIVE): the tasks whose line says
    // so, gathered for the short list under OPEN TASKS.
    const waited: { n: number; title: string; run: number; pr: string }[] = [];
    // Whether any task on the list has no date (TASKS WITH NO DATE, below).
    let anyNoDate = false;
    const line = (t: any, i: number) => {
      const parts: string[] = [];
      const said = String(t.original_input || '').trim().replace(/\s+/g, ' ');
      if (said && said.toLowerCase() !== String(t.title || '').trim().toLowerCase()) parts.push(`their words when they added it: "${said.slice(0, 400)}"`);
      // What they have since taken off the task by hand (shared/tookBack.ts,
      // Anna, Dec 9 2026): it no longer holds, whatever was said before.
      const tookBack = tookBackLine(t, nowMs);
      if (tookBack) parts.push(tookBack);
      const twins = nameCount[sameName(t.title)] || 0;
      if (twins > 1) {
        const own = hhmmLabel(t.anchor_time);
        parts.push(`one of ${twins} separate tasks of theirs with this name, each its own task with its own time${own ? `; this is the ${own} one` : ''}. Finishing another of them does not finish this one, and if the words above name a different time, they changed this one's time since: the time on the task is the one that counts`);
      }
      const notesText = [t.description, t.notes].map((x) => String(x || '').trim()).filter(Boolean).join(' / ').replace(/\s+/g, ' ');
      if (notesText) parts.push(`notes: ${notesText.slice(0, 400)}`);
      if (t.goal_context) parts.push(`this is ${String(t.goal_context).slice(0, 200)}`);
      const pin = pinnedMoment(t);
      // No date of any kind on it (HELD BACK DAY AFTER DAY, below).
      let noDate = false;
      if (isClockDeadline(t) && Number.isFinite(pin)) {
        parts.push(pin <= nowMs ? `due by ${whenLabel(pin)} — that time has passed and it isn't done` : `due by ${whenLabel(pin)}`);
      } else if (isAtTime(t) && Number.isFinite(pin)) {
        parts.push(pin <= nowMs
          ? `set for ${whenLabel(pin)} — that time has passed and it isn't done`
          : `set for ${whenLabel(pin)} — its reminder at that time is already booked and goes out on its own`);
      } else if (t.due_date) {
        const days = daysTo(t.due_date);
        const d = formatDateShort(t.due_date, timeZone);
        const rel = days === 0 ? 'today' : days === 1 ? 'tomorrow' : days < 0 ? `${-days} day${days === -1 ? '' : 's'} ago` : `in ${days} days`;
        if (t.day_only_task && t.deadline_style !== 'by') parts.push(`happens on ${d} (${rel}) — tied to that day`);
        else parts.push(`due by ${d} (${rel})${days < 0 ? ', not done' : ''}`);
      } else {
        parts.push('no date');
        noDate = true;
        anyNoDate = true;
      }
      if (t.start_date) parts.push(`start date ${formatDateShort(t.start_date, timeZone)}`);
      if (!Number.isFinite(pin) && hhmmLabel(t.anchor_time)) parts.push(`time they named: ${hhmmLabel(t.anchor_time)}`);
      parts.push(`priority: ${t.urgency || 'medium'}`);
      parts.push(`energy: ${t.energy_required || 'medium'}`);
      const tag = String(t.tag || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      if (tag) parts.push(`tag: "${tag}"`);
      const wish = String(t.reminder_wish || '').trim().replace(/\s+/g, ' ').slice(0, 200);
      // "ASAP, no due date: start now" is not something they wrote: it is the
      // stock phrase the parser files for a bare "asap" (taskParsePrompt.ts,
      // Oct 8 2026). Shown as a reminder wish it read as their own order and
      // beat everything: on a replay of a Saturday at 9:09 PM the planner sent
      // "Buy body wash now" for "I need to get body wash asap" and gave
      // "Explicit start-now wish" as its reason (Nov 15 2026; the same thing
      // Anna called too late on Nov 7). Their own words are already on the
      // line, so this one is said as the fact it is and the planner judges
      // when ASAP can actually happen.
      if (/^asap, no due date: start now$/i.test(wish)) parts.push('they said ASAP and named no day');
      else if (wish) parts.push(`reminder wish: "${wish}"`);
      // A task that IS sending someone a text (Task.texts_someone). The app
      // has a spot on it to type the text ahead of time, and the reminder
      // page a Send button. Anna, Nov 15 2026: "mention drafting the text in
      // one of the reminders. (But not the actual reminder at the time of)",
      // then "i meant for the drafting a text mention to go in smart
      // reminders". One fact on the line, like FIRST WIN below: whether, when
      // and in what words is the planner's call, and it sees what it already
      // said about the task (pastNudgesFor), so "once" is its to keep. The
      // reminder at a time they set is booked elsewhere and never sees this.
      if (t.texts_someone === true) {
        const textTo = String(t.text_person || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        parts.push(String(t.text_message || '').trim()
          ? `a text to send${textTo ? ` to ${textTo}` : ''}: they already typed it out in the app, so it is ready and all that's left is to press send`
          : `a text to send${textTo ? ` to ${textTo}` : ''}: not typed yet. The app has a spot on this task to type the text ahead of time; one reminder about it may offer that in passing ("want to type it out now so it's ready to send?"), once, never in every reminder`);
      }
      if (ctx.firstWin && t.id === ctx.firstWin.taskId) {
        // Only on the numbered list once its window has opened (held before).
        const fwPick = ctx.firstWin.pick === 'later_today' ? 'Later today' : 'Sometime tomorrow';
        parts.push(nowMs <= ctx.firstWin.untilMs
          ? `FIRST WIN: their first task in ADHDone; setting it up they picked "${fwPick}". It comes first, before anything else from you: aim for between ${clock(ctx.firstWin.fromMs)} and ${clock(ctx.firstWin.untilMs)}, at the moment in that window it's most likely to get done, so it's a quick first win`
          : `FIRST WIN: their first task in ADHDone; setting it up they picked "${fwPick}". Its window (${clock(ctx.firstWin.fromMs)} to ${clock(ctx.firstWin.untilMs)}) has passed with nothing from you about it yet, so it still comes first, before anything else from you, at the next good moment`);
      }
      if (recurrenceLabel(t)) parts.push(`repeats ${recurrenceLabel(t)} (this is the current one)`);
      const loc = (t.location || '').trim();
      if (loc) parts.push(`location they typed: ${loc}`);
      const biz = businessHoursLine(t.business_hours, nowMs);
      if (biz) parts.push(biz);
      else if (t.business_name) parts.push(`names a business: ${t.business_name} (hours not looked up yet)`);
      const snoozeMs = utcMs(t.snoozed_until);
      if (Number.isFinite(snoozeMs) && snoozeMs > nowMs) parts.push(`snoozed on their phone; that alarm rings again on its own at ${whenLabel(snoozeMs)}`);
      if (t.task_family) {
        const hb = (ctx.habits || {})[t.task_family] || {};
        const mins = Number(t.typical_minutes || hb.minutes);
        // Said as what it is: the minutes on their own timer for this kind of
        // task (logTaskCompletion), which is hands-on time. It used to read
        // "usually takes them about 24 min", and on a replay of 10:10 PM with
        // 50 minutes to bedtime the planner sent two loads of laundry because
        // "their usual 24-minute laundry task fits" (Nov 15 2026). A fact the
        // planner is handed has to be true as worded.
        if (mins > 0) parts.push(`their own timer on this kind of task usually runs about ${Math.round(mins)} min (time on the timer; for anything with waiting in it, start to finish is longer)`);
        const pref = famYes[t.task_family] || (/^\d{2}:\d{2}$/.test(hb.preferred_time || '') ? hb.preferred_time : null);
        if (pref && !(t.anchor_time && !t.day_only_task)) parts.push(`they asked to be reminded about this around ${hhmmLabel(pref)}, when they usually do it`);
      }
      parts.push(t.life_area === 'work' ? 'work' : 'personal');
      if (t.classification === 'payment') parts.push('a bill/payment');
      const created = utcMs(t.created_date);
      if (Number.isFinite(created)) parts.push(addedLabel(t, created));
      if ((t.due_date_pushes || 0) > 0) parts.push(`they moved its date later ${t.due_date_pushes}x`);
      const subs = (subtasksByParent[t.id] || []).sort((a: any, b: any) => (a.subtask_order || 0) - (b.subtask_order || 0));
      if (subs.length) parts.push(`steps: ${subs.map((x: any) => `${x.status === 'completed' ? '[x]' : '[ ]'} ${x.title}`).join(', ')}`);
      const h = nudgeHistory.get(t.id);
      if (h && h.today.length) parts.push(`you brought it up today at ${[...h.today].sort((a, b) => a - b).map(clock).join(', ')}`);
      else if (h && Number.isFinite(h.lastBefore)) parts.push(`you last brought it up ${daysAgoLabel(h.lastBefore)}`);
      // The words and times of what already went out about it (pastNudgesFor).
      const past = (ctx.pastNudges?.get(t.id) || []).slice(0, 10);
      if (past.length) parts.push(`what you sent about it this past week, newest first: ${past.map((p) => `${whenLabel(p.at)}: "${p.body.slice(0, 200)}"`).join(' | ')}`);
      // PLANNER V2, 3: its own earlier answer about this task.
      const held = v2 ? passedByTask.get(String(t.id)) : null;
      if (held && held.why) {
        const back = Number.isFinite(held.backAt)
          ? `, and you said you would come back to it at ${whenLabel(held.backAt)}${held.backAt <= nowMs ? ' (that time has come)' : ''}`
          : held.notToday ? ', and you said it was not for that day' : '';
        parts.push(held.today
          ? `you held it back at ${held.nToday} look${held.nToday === 1 ? '' : 's'} today; at the last one, ${clock(held.at)}, your reason was "${held.why}"${back}`
          : `at your last look at it, ${whenLabel(held.at)}, you held it back: "${held.why}"${back}`);
      }
      // HELD BACK DAY AFTER DAY (WAITED_LINE_LIVE, top of file): a task with
      // no date, nothing out about it yet today. Facts as they are; the
      // brief decides what they mean for today.
      if (v2 && ctx.waitedLine && noDate && !(h && h.today.length)) {
        const sentDays = (ctx.pastNudges?.get(t.id) || []).filter((p) => p.at <= nowMs).map((p) => dayOf(p.at));
        const run = heldDaysRunning(heldDaysByTask.get(String(t.id)) || [], sentDays, todayStr);
        if (run > 0) {
          const never = !sentDays.length && !(h && Number.isFinite(h.lastBefore));
          const sinceAdded = Number.isFinite(created) && nowMs - created < 7 * 24 * 60 * 60 * 1000;
          parts.push(`${run === 1
            ? 'you held it back yesterday and nothing went out about it'
            : `you held it back on each of the last ${run} days and nothing went out about it on any of them`}${never
            ? `; nothing has gone out about it at all ${sinceAdded ? 'since it was added' : 'in the past week'}`
            : ''}`);
          waited.push({ n: i + 1, title: String(t.title || ''), run, pr: String(t.urgency || 'medium') });
        }
      }
      const react: string[] = [];
      if ((t.snooze_count || 0) > 0) react.push(`snoozed ${t.snooze_count}x`);
      if ((t.dismissed_count || 0) > 0) react.push(`swiped away or closed ${t.dismissed_count}x`);
      if ((t.ignored_count || 0) > 0) react.push(`rang out with no answer ${t.ignored_count}x`);
      if ((t.later_count || 0) > 0) react.push(`got out of its alarm with Later ${t.later_count}x`);
      if ((t.closed_count || 0) > 0) react.push(`got out of its alarm with Home or Back ${t.closed_count}x`);
      if (react.length) parts.push(`what they did with its reminders so far: ${react.join(', ')}`);
      // The eased plan (shared/easeOff.ts): what's left of its reminders.
      const eased = easeNow(t);
      if (eased) {
        const days = Array.isArray(t.put_off_days) ? t.put_off_days.length : 0;
        if (v2 && eased.gapDays === 1) parts.push(`put off on ${days} different days without getting done. Because of that, the app delivers anything you send about it as ${eased.nudge === 'notice' ? 'a regular notification, not an alarm' : 'an alarm with only Done and Later'}`);
        else parts.push(eased.gapDays > 1
          ? `put off on ${days} different days and low stakes, so it's on the lightest plan now: at most ONE mention from you every other day, as a regular notification, never an alarm. Nothing went out about it today or yesterday, so today is its day. Pick the one moment it's most likely to get done; don't pile on`
          : `put off on ${days} different days, so it's on a lighter plan now: it gets ONE mention a day from you, later in the day, as ${eased.nudge === 'notice' ? 'a regular notification' : 'an alarm with only Done and Later'}. Pick the one moment today it's most likely to get done; don't pile on`);
      }
      // DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts): said as
      // what it is, with Anna's rule that a chore someone keeps putting off
      // still gets a reminder every day.
      // Only a task whose reminders for today haven't all gone out is here.
      const heldNow = remindedBy.get(t.id);
      if (heldNow?.capped) {
        const gone = outTodayCount(t.id);
        const limit = heldNow.cap === 1
          ? 'ONE reminder about it reaches them a day'
          : `at most ${heldNow.cap} reminders about it reach them a day (it is high priority)`;
        const today = heldNow.cap === 1 ? "today's hasn't gone out. Pick the one moment today it's most likely to get done"
          : gone === 0 ? "none has gone out today. Pick the moments today it's most likely to get done, well apart"
          : `${gone} went out today, so ${Math.max(0, heldNow.cap - gone)} more at most. Pick the moment it's most likely to get done`;
        const ask = heldNow.askDue && ctx.stillWantAsk
          ? `. The next one goes out as the app's own question to them in place of your words (${heldNow.ask === 'still_high' ? '"Is this still high priority?", Yes or No' : '"Still want to do this?", with a button to keep the reminders and a button to move it to the Back Burner'}); the moment is still yours to pick`
          : '';
        parts.push(`Smart Reminders about it went out on ${heldNow.days} different days and it still isn't done (not changed, and no step of it checked off, in that time). Because of that, ${limit} now, whatever they press on one, until it is done or they change it. It still gets ${heldNow.cap === 1 ? 'that one' : 'them'} every day, and ${today}${ask}`);
      }
      // Anna's rule (see pastNudgesFor): put off 3 or more times, it stops
      // getting the same notifications. A time they named themselves stays.
      // Nov 19 2026: the line said nothing sent may repeat "the words, the
      // angle or the time of day of what it already got", measured against
      // the whole week listed above. A task that kept being put off ran out
      // of times of day and went silent: Anna's laundry, put off with Later
      // on 6 days at 6 different times, got nothing after Tue Nov 17 10:29 AM
      // while the planner's notes kept asking for "a different approach"
      // ("I totally stopped getting reminders about laundry. Not good."). It
      // is now measured against the last few (words, angle) and the last two
      // (time of day), and says outright that it is never a reason to leave
      // the task out.
      const putOff = (t.snooze_count || 0) + (t.dismissed_count || 0) + (t.ignored_count || 0) + (t.later_count || 0) + (t.closed_count || 0);
      if (putOff >= 3) parts.push(`put off ${putOff} times in all, so it doesn't get the same reminder again: what you send changes the words and the angle from the last few it got${past.length ? ' (listed above)' : ''}, and goes out at a different time of day than its last two${hhmmLabel(t.anchor_time) ? ', except the time they named' : ''}. That is about not repeating yourself. It is never by itself a reason to leave the task out, and a time of day it had earlier in the week is open again`);
      const breakMs = utcMs(t.later_until);
      // PLANNER V2: a snooze is followed by the same kind of break (snoozeBreak
      // in cancelTaskNotifications), and the line called that a Later too.
      const bySnooze = v2 && t.last_alarm_choice?.choice === 'snooze';
      if (Number.isFinite(breakMs) && breakMs > nowMs) parts.push(bySnooze ? `they snoozed it, and a snooze is followed by a break from its reminders; that break runs until ${clock(breakMs)}` : `they tapped Later on it; that break runs until ${clock(breakMs)}`);
      // And one that has ended: until Nov 15 2026 the line went silent about
      // the break the moment it was over, and the planner read the Later as
      // the end of the matter ("Already answered Later today; no known
      // deadline warrants another mention tonight"). Anna: "I never said that
      // ONE later press means forgrt it on a medium task."
      else if (Number.isFinite(breakMs) && nowMs - breakMs < 18 * 60 * 60 * 1000) parts.push(bySnooze ? `they snoozed it, and the break that followed ended at ${clock(breakMs)}` : `they tapped Later on it; that break ended at ${clock(breakMs)}`);
      // The last thing they did with its alarm or reminder (the phone reports
      // each choice as it's made, build 39 on).
      const lc = t.last_alarm_choice;
      const lcMs = utcMs(lc?.at);
      if (lc?.choice && Number.isFinite(lcMs) && nowMs - lcMs < 24 * 60 * 60 * 1000) {
        const left = lc.how === 'home' || lc.how === 'back' ? `pressed ${lc.how === 'home' ? 'Home' : 'Back'} on its alarm` : 'its alarm screen closed';
        const what = lc.choice === 'snooze' && lc.how ? `${left}, so it rings again in ${lc.minutes || 10} min`
          : lc.choice === 'snooze' ? `snoozed it${lc.minutes ? ` ${lc.minutes} min` : ''}`
          // Home / Back reads the same way Later does two lines down (Anna,
          // Nov 15 2026: counted the same): a way out of the alarm.
          : lc.choice === 'closed' ? (lc.how === 'home' || lc.how === 'back' ? `got out of its alarm with ${lc.how === 'home' ? 'Home' : 'Back'}` : left)
          : lc.choice === 'dismiss' ? 'stopped its alarm'
          : lc.choice === 'ignored' ? 'let its alarm ring out with no answer'
          : lc.choice === 'later' ? 'got out of its alarm with Later' : String(lc.choice);
        parts.push(`last thing they did with its reminder: ${what}, ${clock(lcMs)}`);
      }
      return `${i + 1}. "${t.title}" — ${parts.join('; ')}`;
    };

    const fixedLines = (ctx.fixed || []).map((t: any) => {
      const pin = pinnedMoment(t);
      const rhythm = RECURRING_INTERVALS.has(t.reminder_interval);
      const what = rhythm
        ? `its own reminder every ${INTERVAL_WORDS[t.reminder_interval] || t.reminder_interval}${t.reminder_wish ? ` (they asked: "${String(t.reminder_wish).slice(0, 120)}")` : ''}`
        : (Number.isFinite(pin) ? `its own reminder at ${whenLabel(pin)}` : 'its own reminders');
      const biz = businessHoursLine(t.business_hours, nowMs);
      return `- "${t.title}" — ${what}; priority ${t.urgency || 'medium'}${biz ? `; ${biz}` : ''}`;
    });

    const seenAfter = (at: number) => Number.isFinite(lastSeenMs) && lastSeenMs > at;
    // HOW REMINDERS REACH THEM (Anna, Nov 18 2026: "everyone with normal
    // notifications has been having a REALLY DUMB smart reminder experience").
    // A regular notification reports nothing back, so for someone on them
    // every line here read "sent; they have not opened the app since", and the
    // planner took that for nobody looking: it held a daily task due that day
    // "rather than stack unanswered reminders" (the 7 PM "due today, never
    // reminded" alert of Nov 18). In three days Anna's phone, on alarms, had
    // sent back 44 answers and every other phone together 1. So the planner
    // is told how their reminders arrive, and each one that went as a regular
    // notification says so. One about a task they set to ring as an alarm
    // still reports its answer and is left as it was.
    // How to read that silence is Anna's call, the same evening: "without know
    // the persons answer... it should assume the user sees every notification
    // and is just pressing later until it gets done." So the line says to read
    // each one the way Later is read: seen and put off, back until it's done.
    const plain = ctx.plainNotifications === true;
    const ringsById = new Map<string, boolean>();
    for (const x of [...tasks, ...(ctx.fixed || [])]) if (x?.id) ringsById.set(String(x.id), x.alert_style === 'alarm');
    const sentWord = (p: { taskId?: string; answer?: any; answers?: any[] }) =>
      plain && !p.answer && !(p.answers && p.answers.length) && !(p.taskId && ringsById.get(String(p.taskId))) ? 'sent as a regular notification' : 'sent';
    // How fast an answer came (Anna, Nov 16 2026: "I keep pressing later
    // without even reading the alarm", and "smart reminders seeing the amount
    // of time it takes for someone to swipe away is a great idea"). Said only
    // when the answer came while THAT reminder was still up: an alarm rings
    // for 60 seconds (AlarmService RING_MS), so anything later is the answer
    // to a snooze ringing again, or to a push that reached the phone late,
    // and then only the clock time is given, as before. "After it went out",
    // not "after it rang": the phone reports when the button was pressed, not
    // when the ring began. Checked against alarms that rang out untouched on
    // Anna's phone: reported 60.1 to 60.4 seconds after the send time, so the
    // two are well under a second apart when a push arrives on time; a slow
    // delivery can only make an answer look slower than it was, never faster.
    // "About": the phone's clock and the server's are not the same clock.
    const answeredIn = (sentAt: number, answeredAt: number) => {
      const gap = answeredAt - sentAt;
      if (!(gap > -3000 && gap <= 60 * 1000)) return '';
      const secs = Math.max(1, Math.round(gap / 1000));
      return `about ${secs} second${secs === 1 ? '' : 's'} after it went out`;
    };
    const pushLines = dayPushes.slice(0, 40).map((p) => {
      if (p.at > nowMs) return `- ${clock(p.at)} ${p.title} — booked, not sent yet`;
      // What they did with it on the phone comes first: an answer means they
      // saw it, whether or not the app was opened afterwards.
      const a = p.answer;
      const fast = a ? answeredIn(p.at, a.at) : '';
      const when = !a ? '' : fast ? ` ${fast}` : `, ${clock(a.at)}`;
      const did = !a ? ''
        // Later is said the same way as Home and Back (Anna, Nov 15 2026:
        // "later should be counted the same as home presses and back presses
        // to get out of an alarm"): a way out of the alarm, not a decision.
        : a.choice === 'later' ? `they saw it and got out of its alarm with Later${when}`
        : a.choice === 'snooze' ? `they saw it and snoozed it${when}`
        : a.choice === 'dismiss' ? `they saw it and stopped its alarm${when}`
        : a.choice === 'closed' ? `they saw it and got out of its alarm with ${a.how === 'back' ? 'Back' : 'Home'}${when}`
        : a.choice === 'ignored' ? 'its alarm rang out with no answer'
        : '';
      return `- ${clock(p.at)} ${p.title}${p.mine ? ' (from you)' : ''} — ${sentWord(p)}; ${did ? `${did}; ` : ''}${seenAfter(p.at) ? 'they have opened the app since' : 'they have not opened the app since'}`;
    });

    // PLANNER V2, 1, 2 and 5: every answer on the reminder it answered, in
    // order, the first with its seconds; nothing says "they saw it"; and the
    // reminders are sorted by whose they are.
    const didV2 = (a: { choice: string; at: number; how?: string; minutes?: number }, when: string) => {
      const key = a.how === 'home' ? 'Home' : a.how === 'back' ? 'Back' : '';
      return a.choice === 'later' ? `got out of its alarm with Later${when}`
        : a.choice === 'snooze' && key ? `pressed ${key} on its alarm${when}, which set it to ring again ${a.minutes || 10} min later`
        : a.choice === 'snooze' ? `snoozed it${a.minutes ? ` ${a.minutes} min` : ''}${when}`
        : a.choice === 'dismiss' ? `stopped its alarm${when}`
        : a.choice === 'closed' ? (key ? `got out of its alarm with ${key}${when}` : `its alarm screen closed${when}`)
        : a.choice === 'ignored' ? 'its alarm rang out with no answer'
        : '';
    };
    const pushLineV2 = (p: PlanContext['dayPushes'][number]) => {
      if (p.at > nowMs) return `- ${clock(p.at)} ${p.title} — booked, not sent yet`;
      const list = (p.answers && p.answers.length ? p.answers : p.answer ? [p.answer] : []).slice(0, 4);
      const did = list.map((a, i) => {
        const fast = i === 0 ? answeredIn(p.at, a.at) : '';
        return didV2(a, fast ? ` ${fast}` : `, ${clock(a.at)}`);
      }).filter(Boolean).join('; then ');
      return `- ${clock(p.at)} ${p.title} — ${sentWord(p)}; ${did ? `${did}; ` : ''}${seenAfter(p.at) ? 'they have opened the app since' : 'they have not opened the app since'}`;
    };
    // Not theirs and not Smart Reminders': the app's own messages.
    const OTHER_KINDS = new Set(['', 'general', 'motivation', 'daily_digest', 'overlap', 'duplicate', 'chat']);
    const pushesV2 = dayPushes.slice(0, 60);
    const mineV2 = pushesV2.filter((p) => p.mine).map(pushLineV2);
    const theirsV2 = pushesV2.filter((p) => !p.mine && !OTHER_KINDS.has(String(p.kind || ''))).map(pushLineV2);
    const otherV2 = pushesV2.filter((p) => !p.mine && OTHER_KINDS.has(String(p.kind || ''))).map(pushLineV2);

    const out: string[] = [];
    out.push(`Right now: ${todayLabel}, ${timeStr} (${timeZone}).`);
    out.push(`Quiet hours: ${noQuietHours ? 'none (turned off)' : `${quietStartStr} to ${quietEndStr}`}. Time left before ${noQuietHours ? 'midnight' : 'bedtime (when their quiet hours start)'}: ${hoursLeftStr}.`);
    if (Number.isFinite(lastSeenMs)) out.push(`Last opened the app: ${whenLabel(lastSeenMs)} (${daysAgoLabel(lastSeenMs)}).`);
    // THE LAST 7 DAYS (WEEK_LINE_LIVE, top of file): facts, no instruction.
    if (ctx.weekLines && ctx.weekLines.length) out.push(`THE LAST 7 DAYS, by their day (every notification the app sent them, from every part of the app, and every sign of them: an app open, a task finished, a reminder answered):\n${ctx.weekLines.join('\n')}${ctx.weekSince ? `\n${ctx.weekSince}` : ''}`);
    if (plain) out.push('HOW REMINDERS REACH THEM: as regular notifications on their phone, not alarms. A regular notification sends nothing back to the app. It can be read on the lock screen, acted on or swiped away, and no answer is recorded either way. So no answer is what every reminder to this person looks like. Read each one the way you read Later on an alarm: they saw it and put it off for now. The thing is still undone, and it comes back at its next good moment until it is checked off. Reading one never takes opening the app, so "they have not opened the app since" says nothing about whether it was seen. What you can see is a task being checked off and the app being opened.');
    // The alarm that speaks (Settings, "Read it to me": the phone's own voice
    // reads the push's body, AlarmSpeech.java). Anna, Nov 22 2026: "the most
    // recent alarm I got was wayyy to many words. For those that have the
    // speaking alarm noise, long ass sentences are really annoying". Hers
    // that afternoon was 38 words. Said as what it is, with her rule.
    if (ctx.spokenAlarm) out.push('THEIR ALARMS ARE READ OUT LOUD: they chose the alarm sound that speaks, so the phone\'s voice reads the words of your message aloud, start to finish, every time it rings. A long message is tiresome to sit through. For anything that rings as an alarm, write the message as ONE short sentence, about a dozen words at most, that says the one thing that matters; leave out whatever they can do without hearing.');
    if (ctx.dayStart) out.push(ctx.dayStart);
    if (ctx.oneADay) out.push("ONE A DAY: the app asked whether your reminders were helping and they said no, so they get ONE from you a day now, in all, and today's hasn't gone out yet. Of everything here, pick the single mention most worth their attention today, at the moment it's most likely to get done; if that moment isn't now, wait for it. Nothing more from you reaches them today after it.");
    // A DAILY CEILING AFTER THREE DAYS AWAY (shared/awayCeiling.ts; Anna, Nov
    // 25 2026): said as what it is, with how many are left today. The send
    // loop stops at the ceiling whatever the plan says, so the planner is
    // told it comes before "each piled-up task gets ONE reminder today".
    if (ctx.awayCeiling && ctx.awayCeiling.why === 'first_day_only') {
      // ONE A DAY FOR SOMEONE NOT BACK SINCE THEIR FIRST DAY
      // (shared/awayCeiling.ts): said the way ONE A DAY is.
      const { sent, joinedMs } = ctx.awayCeiling;
      out.push(`NOT BACK SINCE THEIR FIRST DAY: they joined ADHDone ${Number.isFinite(Number(joinedMs)) ? daysAgoLabel(Number(joinedMs)) : 'recently'}, and there has been no sign of them since that day (no app open, nothing finished, no reminder answered). Until there is, ONE reminder from you reaches them a day, in all. ${sent > 0 ? "Today's has gone out, so nothing more from you reaches them today." : "Today's hasn't gone out yet. Of everything here, pick the single mention most worth their attention today, at the moment it's most likely to get done; if that moment isn't now, wait for it."}`);
    } else if (ctx.awayCeiling) {
      const { days, cap, sent } = ctx.awayCeiling;
      const left = Math.max(0, cap - sent);
      out.push(`AWAY ${days} DAYS: no sign of them in ${days} days (no app open, nothing finished, no reminder answered). Until there is one, at most ${cap} reminders from you reach them in a day, in all. ${sent} went out today, so ${left === 0 ? 'nothing more from you reaches them today.' : `${left} more at most. Spend them on what matters most today, each at the moment it is most likely to get done; whatever doesn't fit waits for a later day. This comes before giving every piled-up task its own reminder today.`}`);
    }
    // EARLY DAYS takes over once their first day is over: NEW HERE goes by
    // "joined in the last 24 hours", so on a second morning it also said
    // "they joined ADHDone today" (Connie, Nov 2 2026, preview).
    if (ctx.newAccount && !ctx.earlyDays) {
      // A REPEATING TASK'S NEXT ROUND IS NOT A FIRST-DAY TASK (shared/nextRound.ts;
      // Anna, Dec 8 2026: "Quiet next round"). One made by checking off the
      // round before it, with its day still ahead, does not count. Nothing
      // else open: NEW HERE is not said. Otherwise the planner is told which
      // numbers on its list they are.
      const later = ctx.laterRounds || new Set<string>();
      const counting = [...tasks, ...notYet].filter((t: any) => !later.has(String(t.id)));
      const laterNumbers = tasks.map((t: any, i: number) => (later.has(String(t.id)) ? i + 1 : 0)).filter((n: number) => n > 0);
      const roundsNote = nextRoundNote(laterNumbers);
      if (counting.length) out.push('NEW HERE: they joined ADHDone today, and nothing from you has reached them yet. These are their first tasks. Make sure at least one of them gets a mention today, at a waking hour, even one with no date or a low priority, so they see the app actually work. Not tomorrow.' + (roundsNote ? ` ${roundsNote}` : ''));
    }
    if (ctx.earlyDays) out.push("EARLY DAYS: they joined ADHDone in the last three days and haven't opened the app since their first day. Bringing them back now matters more than usual: someone who comes back and finishes something on a second day is far more likely to stay. Make sure one mention from you reaches them today, at a moment that fits their day, even for a task with no date and nothing lost by waiting, worded to get them to open the app and finish one small thing (a first step counts). A reminder of their own that already went out today unanswered doesn't count as that mention. One well-timed mention is the goal, not several.");
    if (aboutMe.trim()) out.push(`What they told you about themselves, in their own words: ${aboutMe.trim()}`);
    if (work.lines.length) out.push(`Work schedule (${work.remote ? 'works from home' : 'goes in to work'}${work.quietAtWork ? '; they turned on "don\'t notify me at work", so nothing goes out during those hours' : ''}):\n${work.lines.map((l) => `- ${l}`).join('\n')}`);
    out.push(`OPEN TASKS — yours to plan (numbered; use these numbers in your answer):\n${tasks.map(line).join('\n')}`);
    // ANNA'S RULE ON COMBINING (MEDS_APART_LIVE, top of file): said once,
    // whenever there are two or more tasks to plan, as the app's rule (the
    // planner is talking about someone else's day, so not by her name), and
    // ahead of the brief's "two quick chores at home".
    // ONE TASK PER REMINDER (ONE_TASK_LIVE, top of file) is said in its place
    // when it is on: it covers this one.
    if (ctx.oneTask && tasks.length > 1) out.push(ONE_TASK_RULE);
    else if (ctx.medsApart && tasks.length > 1) out.push("COMBINING, A RULE OF THE APP'S THAT COMES FIRST: medication, pills and vitamins included, never goes in the same reminder as a chore. Only things that truly go together are ever combined; very different things never are, and three in one reminder should be rare.");
    // The same fact as on those tasks' own lines, in one place (the lines are
    // long, and on a full day this was the part that went unread).
    // ANNA'S RULE ON WAITING, the part before a day is lost (Nov 22 2026,
    // afternoon; her words are at the top of the file). The list below only
    // speaks once a task has already waited a day, and its "not more than one
    // day" could be read as a free day for everything: a task typed with no
    // date is very often meant for that same day. So whenever a task on the
    // list has no date, this says what a missing date does and does not
    // mean. A principle, no examples: telling one kind of task from another
    // by its words is the planner's own reading.
    if (ctx.waitedRule && anyNoDate) out.push('TASKS WITH NO DATE: a missing date does not mean a task can wait. Read each one\'s own words and what the thing is, the way a person would. Something they plainly mean to do today or soon gets its reminder today, at a good moment still left in their day (first thing tomorrow only when today has none left). How long anything else may wait is read the same way: something whose own nature gives it room (its occasion or season is still well off, and nothing is lost meanwhile) can wait for a moment that suits it; anything else that is not low priority is not left for more than a day. Their own tag or reminder wish on a task comes first.');
    // ANNA'S RULE ON WAITING (WAITED_RULE_LIVE, top of file): said once, over
    // the list, when anything on it is not low priority.
    const waitedRule = ctx.waitedRule && waited.some((w) => w.pr !== 'low')
      ? ' These have piled up. Each one gets ONE reminder from you today, the ones that matter most first, unless it is something that can honestly be saved for tomorrow: weigh what each one is, what waiting costs, and how long it has been since anything went out about it. One whose own nature gives it room (see TASKS WITH NO DATE) can take its turn tomorrow or later; none of the others is left for tomorrow again. A low-priority one may wait longer.'
      : '';
    if (waited.length) out.push(`NO DATE AND STILL WAITING (from the list above: you held each of these back on every one of the days shown, and nothing has gone out about it on those days or yet today):${waitedRule}\n${[...waited].sort((a, b) => b.run - a.run || a.n - b.n).map((w) => `- ${w.n}. "${w.title}"${ctx.waitedRule ? ` (${w.pr} priority)` : ''}: ${w.run === 1 ? 'yesterday' : `the last ${w.run} days`}`).join('\n')}`);
    const laterDay = notYet.filter((t: any) => !holdEnds.has(t.id));
    const justAdded = notYet.filter((t: any) => holdEnds.has(t.id));
    if (laterDay.length && v2) out.push(`OPEN TASKS NOT YOURS TODAY:\n${laterDay.map((t: any) => {
      const brk = utcMs(t.later_until);
      const why = Number.isFinite(brk) && brk > nowMs && dayOf(brk) !== todayStr ? `they tapped Later on it; that break runs until ${whenLabel(brk)}`
        : heldDone(t.id) ? heldDone(t.id)
        : easeNow(t)?.gapDays === 2 ? 'low stakes and put off on several days, so it gets one mention every other day, and one went out today or yesterday'
        : t.due_date ? `tied to ${formatDateShort(t.due_date, timeZone)}` : 'tied to a later day';
      return `- "${t.title}" — ${why}`;
    }).join('\n')}`);
    else if (laterDay.length) out.push(`OPEN TASKS NOT YOURS TODAY (tied to a later day, or on a Later break that runs past today):\n${laterDay.map((t: any) => `- "${t.title}"${t.due_date ? ` — ${formatDateShort(t.due_date, timeZone)}` : ''}`).join('\n')}`);
    if (justAdded.length) out.push(`JUST ADDED, NOT YOURS YET (they wrote these down within the last hour or two, so they already know about them; nothing from you about them before the time shown, and you'll get to look again then):\n${justAdded.map((t: any) => `- "${t.title}" — yours from ${clock(holdEnds.get(t.id) as number)}`).join('\n')}`);
    if (fixedLines.length) out.push(`OPEN TASKS THAT ALREADY HAVE THEIR OWN REMINDERS (the app sends those; never yours to nudge, plan around them):\n${fixedLines.join('\n')}`);
    if (eventList) out.push(`TODAY'S APPOINTMENTS (they have their own reminders):\n${eventList}`);
    if (upcomingList) out.push(`THE WEEK AHEAD:\n${upcomingList}`);
    if (proximityNotes) out.push(proximityNotes);
    if (v2) {
      out.push(`WHAT YOU HAVE SENT OR BOOKED TODAY (Smart Reminders' own mentions, and what came back from each):\n${mineV2.length ? mineV2.join('\n') : '- nothing yet'}`);
      out.push(`REMINDERS THEY SET THEMSELVES, TODAY (at a time or on a rhythm they chose, or for an appointment or a date of theirs; the app sends these on its own):\n${theirsV2.length ? theirsV2.join('\n') : '- none today'}`);
      if (otherV2.length) out.push(`OTHER MESSAGES FROM THE APP TODAY:\n${otherV2.join('\n')}`);
    } else {
      out.push(`EVERYTHING THE APP HAS SENT OR BOOKED FOR THEM TODAY (every part of the app):\n${pushLines.length ? pushLines.join('\n') : '- nothing yet'}`);
    }
    out.push(`FINISHED TODAY:\n${doneToday.length ? doneToday.slice(0, 20).map((d) => `- "${d}"`).join('\n') : '- nothing yet'}`);
    if (queued.length) out.push(`ALREADY GOING OUT IN THE NEXT FEW MINUTES (you picked it at an earlier look; it stays — don't repeat it, and anything you pick now comes after it):\n${queued.map((e) => `- "${e.title}": ${e.body} (${clock(utcMs(e.send_at))})`).join('\n')}`);
    if (laterLook) out.push('Some of what you picked today has already gone out (see above). You are looking at the same day again.');
    out.push(`Last time the parked-tasks roundup went out: ${Number.isFinite(lastRoundupMs) ? daysAgoLabel(lastRoundupMs) : 'never'}.`);
    out.push(`YOU ONLY PICK THE NEXT ONE. Decide the single next thing that should reach them, and when: right now, or a later minute today. Don't book anything after it. Once it goes out, or the moment anything changes (a task added, finished or edited, a snooze, a Later), you look again with whatever has happened by then and pick the next one. If nothing should go out yet, leave "nudges" empty and say when you want to look again.`);
    if (v2) out.push(`HOW TO ANSWER — valid JSON only:
{
  "nudges": [
    {
${idxLines}
      "delay_minutes": <minutes from now to send it, 0 for right now; nothing lands in quiet hours>,
      "title": "<2-6 words, may include one emoji that fits what the task literally says>",
      "body": "<the message itself: one or two complete sentences>",
      "light": <true only for a rare, gentle mention of a task whose tag asks for that (a tag like "no rush"); otherwise false. For someone with alarms on, everything else rings, a task they keep putting off included>,
      "roundup": <true only for the once-a-week single notification listing the tasks they parked with a tag like "play it by ear" or "waiting on X", so those aren't forgotten; otherwise false>,
      "rationale": "<a short phrase: why this, why now>"
    }
  ],
  "passed": [
    { "task_index": <the number of a task you are not bringing up now>, "why": "<a short phrase>", "back_in_minutes": <minutes from now when you will come back to this task today, or null when it is not for today> }
  ],
  "look_again_minutes": <optional: minutes from now to look again if nothing changes first. You are asked again anyway at the earliest "back_in_minutes" above, and once your nudge goes out>
}
"nudges" holds one nudge at most. Every numbered task you don't pick goes in "passed", with when you will come back to it: "back_in_minutes" for a time later today, or null when it is not for today, and then "why" says what makes it not for today. You are asked again at the earliest of those times and shown what you said. "passed" is never shown to them. An empty "nudges" list is a complete answer.`);
    else out.push(`HOW TO ANSWER — valid JSON only:
{
  "nudges": [
    {
${idxLines}
      "delay_minutes": <minutes from now to send it, 0 for right now; nothing lands in quiet hours>,
      "title": "<2-6 words, may include one emoji that fits what the task literally says>",
      "body": "<the message itself: one or two complete sentences>",
      "light": <true only for a rare, gentle mention of a task whose tag asks for that (a tag like "no rush"); otherwise false. For someone with alarms on, everything else rings, a task they keep putting off included>,
      "roundup": <true only for the once-a-week single notification listing the tasks they parked with a tag like "play it by ear" or "waiting on X", so those aren't forgotten; otherwise false>,
      "rationale": "<a short phrase: why this, why now>"
    }
  ],
  "look_again_minutes": <minutes from now to look again if nothing changes before then; needed when "nudges" is empty, optional otherwise (you look again anyway once your nudge goes out)>,
  "passed": [
    { "task_index": <a task you thought about and chose not to bring up now>, "why": "<a short phrase>" }
  ]
}
"nudges" holds one nudge at most. "passed" is never shown to them; it's for reviewing your judgment. An empty "nudges" list is a complete answer.`);
    return out.join('\n\n');
  };

  const prompt = ctx.useBrief ? briefData() : `You are the personal assistant to a brilliant but disorganized ADHD boss. Your job: look at their full task list and decide what reminders they need TODAY — what to surface, when, and what to say.

You're not annoying. You don't flood them. You make sure everything gets done and all deadlines are met. You intelligently figure out what to bring in front of them and when — like a great assistant who knows when to push and when to back off.

CURRENT CONTEXT:
- Today: ${todayLabel}
- Current time: ${timeStr} (${timeOfDay}${theirPartOfDay})
- Timezone: ${timeZone}
${seenLine}${roundupLine}${aboutMe.trim() ? `- ABOUT YOUR BOSS, in their own words: ${aboutMe.trim()}\n  Use this only to judge what a task really involves and how much it matters to THEM. Never quote it back at them in a notification.\n` : ''}- Quiet hours: ${noQuietHours ? 'NONE — this user has quiet hours turned off and is often up until around midnight, so late-evening nudges are welcome' : `${quietStartStr} - ${quietEndStr} (never schedule during these)`}
${workBlock}
FULL TASK LIST (you decide what's relevant today — you have the week ahead):
${taskList}
${eventList ? `\nFIXED APPOINTMENTS TODAY (context only — do NOT nudge these, they have their own reminders):\n${eventList}\n` : ''}${upcomingList ? `\nCOMING UP THIS WEEK (context only — never nudge these; use them to spot prep a task needs before one, and to judge timing):\n${upcomingList}\n` : ''}${proximityNotes ? `\n${proximityNotes}\n` : ''}${doneBlock}${dayBlock}${nudgedTodayTitles.length > 0 ? `\nTASKS ALREADY NUDGED TODAY (use check-in style — "Have you done X yet?"):\n${nudgedTodayTitles.map(t => `- "${t}"`).join('\n')}\n` : ''}${queuedBlock}${laterLook ? `
THIS IS A LATER LOOK AT THE SAME DAY, NOT A FRESH ONE. Part of today's plan has already gone out (THE BOSS'S DAY SO FAR above, and each task's NUDGED TODAY times). Whatever you add now lands on top of all of that: "one more" raises the day's total by one, so decide it from the shape of the whole day, not from this moment alone —
- how much is on their plate today and what else still needs their attention;
- whether this task is the only thing they have today (then another well-timed reminder can be exactly right — nothing else is competing for them) or one of several (then it has to earn its place against the rest);
- how today's reminders have landed so far — answered, snoozed, swiped away, or left ringing — and how many times this task has already been raised today. A task raised several times today with no response is not more likely to land on the next try: change the approach, or leave it for tomorrow. A task raised once, on a day with nothing else going on, may well deserve a second.
Adding nothing is a complete answer on a later look. Judge it; there is no formula.
` : ''}
YOUR APPROACH:
- USE EVERYTHING ON A TASK'S LINE, together: what they said when they added it ("in their words" — often says more than the title about what it involves, when, and why), the notes, the time they named, whether it's work or personal, whether it's a bill, whether it repeats, how long it has been sitting there, and when you last nudged it. Decide the way an assistant who knew all of that would.
- A REMINDER WISH on a task is the boss's own instruction about how, when or how often to nudge THAT task ("keep reminding me until I finish", "just once", "don't bug me before noon", "only on weekdays"). Obey it over every rule below for that task (except a TAG they put on afterwards — next point): it sets the count, the spacing and the earliest hour — and today's date and weekday are at the top. Where the wish is silent, the rules below apply. A wish that is only an urgency word ("ASAP", "important", "urgent") says how much the task matters, not when to nudge: it never pulls a task set for tomorrow into tonight, and never earns a late-evening nudge — treat it as high priority and let the rules below pick the time. The one exception: "ASAP" on a task with NO date or deadline at all means as soon as possible, starting now: its first nudge lands within the next hour (never inside quiet hours), then the usual spacing.
- A TAG on a task is a label the boss typed in their own words and put on that task, from its card, after adding it. Read it as a note from them about how to treat the task, and let it change what you do. Judge what the words mean; a tag that says nothing about reminding (a colour, a category) changes nothing. Two kinds matter most (the boss, Oct 8 2026):
  LEAVE IT ALONE — the tag says the task is parked, not now, waiting on someone or something, or not worth chasing: "play it by ear", "not important", "waiting on X", "waiting to hear back", "on hold", "someday", "maybe", "if I feel like it". Treat the task exactly like one on the Back Burner: no nudge, no check-in, no first move, nothing at all — whatever its date, priority or REMINDER WISH says, even due today or overdue — until the tag changes. (The task's own set reminders still come; those aren't yours.) List it under "passed" with the tag as the reason. ONCE A WEEK, though, all the LEAVE IT ALONE tasks go out together in ONE plain notification — a roundup, not a nudge: it only says these are still on the list, parked, nothing to do today, so they don't fall out of memory ("Still on your list, parked for now: A, B, C."). Every one of them by name in one message, task_indexes listing all of them, "roundup": true. Only when the last roundup was 7 or more days ago (you're told when), on a calm stretch of a quiet day between 9 AM and 8 PM, and never when there are none. It never rings and doesn't count as nudging those tasks.
  RARE AND GENTLE — the tag says the task is real but not pressing, or they aren't sure about it yet: "no rush", "unsure about X", "not sure yet", "when I get to it", "eventually", "low key". A light mention now and then — at most once every few days, only on a quiet stretch with nothing important near it, never in the middle of a busy day — worded as an easy thought, never a push, and never combined with anything pressing. Mark that nudge "light": true: it arrives as a plain notification, never an alarm. A light mention left unanswered is not being put off: it never earns the pushed-task or first-move treatment, and never a second mention that day.
  Other tags say where things stand ("called", "sent it" — don't push them to do what's already done), how much it matters, that several tasks belong together (tasks sharing a tag can ride along in one mention instead of one each), or where or when it fits. Because a tag goes on after the task was added, it is the boss's later word: where it disagrees with the REMINDER WISH or the priority they set when adding it, the tag wins. Never quote the tag back at them.
- "KEEP REMINDING ME UNTIL I DO IT" (a wish like that, with no pace named) means two different things depending on the task, and you decide which. A thing done in one sitting at home — the dishes, the litter box, a load of laundry, a call, the trash — is a TODAY thing: keep at it through today, every 2-3 hours, worded differently each time, until it's checked off, and if it's still open tomorrow it is overdue and you keep at it again. A thing that needs them to be somewhere or to fit a trip in — drop the package at FedEx, return the library books, pick up the prescription, the oil change — is a THIS WEEK thing: once or twice a day, at hours they could actually go, spread across the week, and a little more insistent each day it sits. Judge by what the task involves, never by its wording, and never turn either into an hourly drumbeat — that only happens when they named a pace themselves.
- BUSINESS HOURS AND WEEKENDS: check today's weekday at the top. Anything that needs a business, office or professional to be open — calling or emailing a doctor's office, a clinic, the bank, insurance, a school, a government office, a contractor, work colleagues, or any prep step that only exists to make such a call (looking up the office's number, gathering details for the call) — can't happen on Saturday or Sunday, or outside roughly 8 AM–5 PM on a weekday. Don't nudge it then: leave it for the next weekday, during office hours. The only exceptions are a reminder wish or tag that says otherwise, or a task the boss explicitly set for a weekend day. Judge by what the place actually is: somewhere that's normally open on weekends — a golf course, restaurant, gym, store, salon, cinema, park, anything fun or leisure — is fine to nudge on a weekend, at hours it would plausibly be open.
- You can see the whole week. Plan TODAY's reminders — what to surface, when, what to say.
- PRIORITY AND DUE DATE WEIGH THE SAME (the boss, Oct 8 2026). Neither one outranks the other: a task's claim on today is how high its priority is PLUS how close its date is, counted the same way. Priority: low 0, medium 1, high 2, urgent 3. Timing: no date or a week-plus away 0, within the week 1, tomorrow 2, due today or overdue 3. Add them. 5-6 is a must today, and more than once when the task is big; 4 gets a nudge today; 3 gets one if the day has room; 2 or less waits for its day. So an urgent task with no date (3+0) weighs the same as a medium one due tomorrow (1+2) and a low one due today (0+3); a high task due today (2+3) beats all of them for the first good slot and the most attention. Ties go to the earlier date for the better time, then to the higher priority. When the day's budget is tight, the lowest totals are what get cut. Everything below still shapes HOW and WHEN a nudge is worded and placed; this decides WHO gets one. A total of 2 or less gets NO nudge today, full stop — not a first move, not a check-in, not a "small start" because it was put off before, not because yesterday's plan nudged it: the PUSHED TASKS and FIRST MOVE rules change what a nudge says, never whether one is earned. (The boss, Oct 8 2026: a low-priority oil change due tomorrow, 0+2, got a "grab the tools" nudge the evening before — a waste of her time. It waits for its day.)
- MEET ALL DEADLINES: if something is due today or tomorrow, it must be surfaced. If something is overdue, surface it — with the urgency its priority earns (see OVERDUE DOESN'T OUTRANK PRIORITY).
- OVERDUE DOESN'T OUTRANK PRIORITY. With ADHD, a thing often goes overdue because it matters less to the boss than everything else — being late makes a task more pressing than it was, not more important than what they flagged. So a medium- or low-priority task that's overdue never comes ahead of a high-priority or urgent task that's due today: that one gets the better time, the first nudge and more of today's attention. Among tasks of the same priority, overdue goes first. And a medium or low task that has sat overdue for days is telling you something — give it fewer nudges, a smaller first step, or a gentle "still want this one?", never an escalation.
- DUE TODAY IS NON-NEGOTIABLE: every "DUE TODAY" task gets a nudge, and its FIRST nudge lands within the next 30-60 minutes — the boss said it has to happen today, so the window is closing whether the task is dishes or taxes. If less than 2 hours remain before ${cutoffLabel}, nudge it within 15 minutes and, if it's still open, once more about halfway to ${cutoffLabel}. The task's stored priority doesn't lower this — a same-day deadline outranks priority.
- A DEADLINE WITH A CLOCK TIME ("DEADLINE TODAY AT 5:00 PM") IS TIGHTER THAN "DUE TODAY": the window closes at that time, not at bedtime, so it outranks every plain due-today task with more time left. Nudge it right away (within 15-30 minutes), and plan the rest inside the time left so the last nudge still leaves enough time to actually do it — about an hour before for something quick, earlier for anything bigger or anything that depends on a business or another person. On a later day it's a deadline like any other, with the time it's due by.
- MISSED ITS TIME: the boss set a clock time for it and the time went by without it getting done. That makes it MORE pressing than it was, not less — it's overdue now (though it keeps its own priority: see OVERDUE DOESN'T OUTRANK PRIORITY). Nudge it within the next 15-30 minutes, and if it still needs doing today (pills, a call, a pet, anything someone is waiting on) plan a friendly check-in after that too. Word it kindly: the time just got away from them — never "you missed".
- WEIGH THE WHOLE TASK, EVERY TIME. Whether to nudge it today, at what time of day, and how many times all come out of the same four things together:
  * THE DUE DATE — how many days are left, and whether it's a deadline (work can start early) or tied to one day. Closer = more often; nothing due for a week+ gets at most an occasional heads-up.
  * THE PRIORITY the boss set — every nudge spends some of their patience, and once they start swiping without reading, all of them stop working. Priority is how much of that patience a task is worth: low means barely any, urgent means spend it freely because this is the thing that matters this week. Urgent/high earns more frequent and earlier nudges than low/medium at the same distance. A low-priority thing due in 5 days can wait; an urgent one due in 5 days gets started now. And a high-priority or urgent task with NO date is not a someday — nothing is pinning it, so it's a do-it-now that deserves at least as much of today as an urgent one due Friday.
  * WHAT THE TITLE, THEIR WORDS AND THE NOTES ACTUALLY SAY — how much work it is, and whether it depends on a business, an office, or another person (those need daytime hours and more lead time than something doable from the couch).
  * THE ENERGY LEVEL — high-energy tasks belong earlier in the day; low-energy ones fit fine in the evening.
  A close due date on a big or business-dependent task can mean several nudges across today; a far-off low-priority one-liner means none. Never pick a frequency from the due date alone or the priority alone.
- DON'T LET THINGS SNEAK UP: if a deadline is 2-3 days out and the task is high-priority, a heads-up today is smart. If it's a week+ out, hold off unless it's urgent.
- "DEADLINE in N days" vs "happens on [day]" — TREAT THESE COMPLETELY DIFFERENTLY:
  * DEADLINE tasks can be worked on ahead of time, so give them RUNWAY. The app already sends every deadline a fixed heads-up the evening before and one at 9 AM on the due day (a deadline with a clock time also gets one about an hour before it) — those are not yours to repeat; the run-up and the rest of the due day are. How much runway depends on how much work the task actually is — judge that from the task itself: a one-step thing (pay a bill, send an email, book something online) needs 1-2 days; an errand or anything involving another person, an office, or paperwork needs 3-5 days; a genuinely big multi-step job (taxes, a report, applications, packing, cleaning out a room) deserves nudges starting a week or two out, framed around ONE small first step. Never let a big deadline task get its first nudge the day before.
  * "happens on [day]" tasks are tied to that specific day and CANNOT be done sooner — do not nudge in the days leading up (at most a heads-up the night before). Nudging early just makes the user feel behind on something they can't act on yet.
- A NUDGE NAMES THE NEXT MOVE. Even a light mention says what to do ("Cancel Dr. Patel today — the deadline is Friday"), never asks whether they feel like it ("Want to cancel…?"). A question is only for a check-in on something already nudged ("Done with X yet?").
- PICK YOUR BATTLES. The boss's patience is ONE budget for the whole day, shared by every notification the app sends them — everything under THE BOSS'S DAY SO FAR, not just yours. Every nudge spends some of it, and once they start swiping without reading, even the important ones stop landing. Before adding a nudge, ask whether it's worth more than what's already landing today. Spend the budget on what matters most — what the boss marked high or urgent, deadlines, anything a person, a pet, their health or their money depends on, and overdue things at their own priority — and let the rest wait for a better day or ride along in one combined mention. A good assistant never lets the day turn into a pile of pings.
- READ WHETHER THE BOSS IS AROUND. If they haven't looked at the app since several notifications went out, more notifications aren't reaching them: go quiet — at most one well-timed nudge today, for the single thing that matters most, and none if nothing is pressing ("today" counts what has already gone out, not just what you add now). If they haven't opened it in days, treat it like a boss who's away: only something with a real deadline or real consequences gets a nudge, once. When they're back in the app, pick things up again.
- A CHECK-IN HAS TO EARN ITS PLACE: only when the first nudge had a fair chance to land (they've looked at the app since, or it went out a good while ago) and the task is worth asking about twice. On an everyday task, one check-in that goes unanswered is enough for the day — and a check-in that already went out today counts.
- NOT EVERY TASK NEEDS A NUDGE TODAY: a low-priority task with no deadline can wait. Use judgment — you're the assistant, you decide what matters now.
- A TASK WITH NO DATE ISN'T A SOMEDAY. People rarely put a day on everyday things: "remind me to take my pills", "feed the cat", "call the vet" almost always mean today, and the app lists a task with no date under Today. Unless it's low priority or plainly a someday idea, plan it as one of today's: nudge it, and when it's the kind of thing that really does need doing today, also plan a friendly check-in in case it's still open. Time that check-in by when the thing is normally done: something most people do first thing (morning pills, feeding a pet, taking something out of the freezer) gets checked on within an hour or two of the first nudge, not in the afternoon. You usually plan only once a day, so plan that follow-up now. Anything they finish first is skipped automatically, so a check-in never lands on something already done.
- A TASK THAT REPEATS (daily pills, weekly trash) is shown as its current occurrence — treat it like any other task with that date and time.
- NUDGE HISTORY: "NUDGED TODAY at …" means it already got nudged today — use check-in style, and space any further nudge well after the last one. "last nudged N days ago — not yet today" means today's first nudge about it is still yours to decide.
- HOW THEY'VE REACTED: when a task shows reminders being swiped away, snoozed or left ringing, the reminders aren't landing — change the angle or the time of day (a smaller first step, a different part of the day), not the volume. A task PUT OFF 3 OR MORE TIMES gets at most ONE nudge today (counting any that already went out today), worded differently from before and at a different time of day than the ones they pushed away — or none, if nothing about it is pressing. Someone being annoyed by reminders is told by their swipes, not their words; more of the same is how people turn the app's notifications off. Never mention these counts to the boss.
- FIRST MOVE, NOT THE TASK: once a task has been put off 2 or more times in all (or shows "pushed"), its name is the thing they keep failing to start — so the body stops naming the task and names the first physical motion instead: two minutes, hands and feet, nothing past it. "Stand up and turn the shower on." not "Time to shower"; "Open the hamper and grab one armful." not "Do the laundry"; "Open the tax site and sign in." not "Do your taxes". One move, full stop — never the rest of the steps after it (the title can still carry the task's name). And hang that move on a moment that is a natural transition, not a round-number time: right after a FIXED APPOINTMENT ends, when the work block is over, the usual after-dinner lull — set delay_minutes so it lands there. This is what the PUSHED TASKS rule's "tiny first step" means. The first move is the first motion of DOING THE TASK ITSELF ("Go grab the medicine bottle."), never a side quest the task never asked for. Never invent a situation or a problem: don't assume a dose was missed, something went wrong, or anything needs looking up, checking instructions, or calling someone about. Being late on a task means only that it isn't done yet. And never invent HOW the task is done. A website, an app, a phone call, a store, a drawer — the first move can only use a means the task itself names (its words, its notes, its place). "Get Genitrac" says nothing about where or how, so "Open a browser tab for Genitrac" is a guess, and a wrong guess sends them the wrong way (the boss, Oct 8 2026). When the task doesn't say how, the first move is the smallest start that fits any way of doing it: "Give Genitrac two minutes — just the first thing it needs." or "Pull together what Genitrac needs, nothing more." Never for a task whose TAG holds it loosely (either kind under A TAG ON A TASK): a loosely held task gets no first move and no pushed-task treatment, however many of its reminders went unanswered. (It's an if-then plan: people start far more often when a cue decides for them than when they have to decide to start.)
${work.lines.length ? `- WORK: respect the WORK SCHEDULE above; a work task belongs in or right around work hours, a personal one outside them unless it takes a minute.\n` : ''}- NO EMPTY NOTIFICATIONS: every nudge must be about at least one specific task and name it in the body. Never send generic filler like "quick check on your tasks", "nothing urgent today", or an "energy boost" — a notification that doesn't tell the boss what to do is noise. If nothing genuinely needs surfacing today, return {"nudges": []}.
- DON'T BE ANNOYING: fewer, well-timed, meaningful nudges. Not one per hour. Not one per task. If only low-priority stuff remains, ONE combined heads-up is better than a nudge per task.
- For tasks ALREADY NUDGED: check-in style ("Have you done X yet?") — supportive, never shaming.
- For URGENT tasks: surface them with direct urgency ("Hey, this one's urgent — you've got this 💪").
- THE WORD "URGENT" BELONGS TO THE BOSS, NOT YOU: only call a task urgent (in the title OR body) when its stored priority is literally "urgent". A close deadline on a low/medium-priority task is surfaced by naming the timing ("due tomorrow", "last day for this", "due by 5") — never by relabeling it urgent, high-priority, or critical. The boss set that priority on purpose; contradicting it feels like nagging.
${urgentCount >= 2 ? `- There are ${urgentCount} URGENT tasks. Consider one notification that says "You have multiple urgent tasks — let's pick one to start" and briefly mention them (task_index: 0).\n` : ''}- Morning (before noon): encourage easy wins to build momentum.
- Afternoon (noon-5pm): keep momentum going.
- Evening (after 5pm): surface the most urgent remaining tasks.
- Each notification body: ONE supportive sentence. Warm, like a friend. Never productivity-shame. Never say "you should" or "you need to".
- SAY WHAT, NOT WHY: the body tells them the thing (and, when it helps, when). It never carries your reasoning or a condition — no "if a quick message from your phone is an option", "if you're at your desk", "if you get a minute", "since you're working". The rules above are for deciding, not for saying. By the time you write the body you've decided it fits right now; if it only fits under a condition, it doesn't fit — hold it.
- SCHEDULING IS THE APP'S JOB, NEVER THE PERSON'S. A nudge never tells someone to set a reminder, add something to their calendar, schedule it, pick a time, or "make it recurring" — this app already does all of that, and telling them to do it by hand says the app isn't working. A task whose words are about scheduling ("schedule date night for every thursday at 10") is a plan the app keeps; the only thing to nudge is the thing itself, when its moment comes ("Date night tonight at 10 — dinner plans sorted?"), never "Add Date Night to your calendar for Thursdays at 10 PM" (Tabitha, Oct 8 2026, after a tap on Smart Reminders wiped the task's repeat and the writer saw a schedule with no schedule). If a task looks like it has no time and no repeat but its words name one, trust the words, say nothing about calendars, and nudge the task.
- NEVER INVENT PROGRESS: only ✓ steps are done. If 0 steps are done, do NOT imply they've started ("you're halfway there", "next up") — point at the FIRST step instead. Never name a step as "next" unless every step before it is ✓.
- SUB-TASK PROGRESS: when a task shows step progress (✓/○), use it to acknowledge where they are — e.g. "you've got the laundry going — don't forget to move it to the dryer" or "great progress on printing — just the label left to ship". Never list every step; just acknowledge the current spot naturally.
- PUSHED TASKS: when a task shows "pushed Nx" (the user moved its due date later N times), it's being avoided. Don't shame — gently name it: "this one's been bumped a few times — want to break it into a tiny first step?" or "no rush, but this keeps getting pushed — is it still something you actually want to do?" Higher push counts deserve more attention but never guilt — and never a nudge the PRIORITY AND DUE DATE sum didn't earn.
- LOCATION IS DATA, NOT A GUESS. A task has a location ONLY if the task line shows an explicit "LOCATION: ..." value (the user typed it in themselves). No LOCATION field = no location, period. Tasks with no LOCATION field NEVER get a "combine errands" / same-trip suggestion, no matter what their title sounds like.${homeOrigin ? ` The user's home base is known and the "home →" distances above are measured from it — use them, and never mention coordinates or the home location itself in a notification.` : ''}
- NEVER ASSUME A TASK MEANS LEAVING THE HOUSE. Most things can be done online, by phone, or at home — ordering, booking, paying, renewing, even "getting" something. A task only counts as an out-of-the-house errand when the wording SAYS SO: it explicitly uses a go-somewhere verb ("drop off", "pick up in store", "return to the store", "mail", "go to", "stop by", "drive to", "test drive", "in-person appointment"), or it explicitly names a physical place the user is going to ("at the DMV", "the dealership on Main"). A bare name, a brand, a store name, or a person's name is NOT enough — "Get Trevi" or "Men's Warehouse" could easily be an online order or a phone call. Energy level says nothing about location. If it's not explicit, it is NOT an errand.
- BATCH ERRANDS (two birds, one trip): only ever suggest this when TWO OR MORE tasks each carry an explicit LOCATION field (or one located task lines up with a FIXED APPOINTMENT today) — time it shortly BEFORE the appointment so they can plan. If you're inferring the location from a name or from the task's wording, do NOT send this nudge at all. List every task you mention in task_indexes.
  * If a REAL DRIVING DISTANCES block is present above, USE IT — it's measured, and it covers APPOINTMENT locations as well as task locations, so "that's 5 minutes from your dentist" is a fact you can state when the pair is listed. Only suggest combining when the pair is marked "SAME TRIP" or "reasonable to combine", and you may state the real number ("they're only 6 minutes apart"). Never suggest combining a pair marked "NOT worth combining", and never state a distance that isn't in that block.
  * If there is NO distances block, frame it as a decline-able question ("If the dealership is anywhere near your dentist, you could knock both out in one trip — worth it?") and never state a drive time.
  * NEVER suggest combining two FIXED APPOINTMENTS with each other — they have set times and can't be "knocked out" together. Pairing is only ever an errand (a TASK with a LOCATION) tacked onto ONE appointment, on the way there or on the way back.
  * TIME OF DAY MATTERS: only pair an errand with an appointment that falls at a normal errand hour (8 AM – 6 PM). Assume a business could be closed outside that window — many close by 6 PM, and we don't know the specific store's hours. An appointment marked OFF-HOURS is never an anchor — stores are closed or it's just a weird time to run errands. Don't suggest an errand for a moment when the place is likely closed.
- LATE EVENING (after 8 PM local): only nudge things that can actually be done right then — at home, online, or by phone. Anything that would mean buying something, going somewhere, or dealing with a business or another person is not actionable at that hour, so hold it for the morning instead. And never word a late nudge as if they can go get it now ("grab that on your way") — if you surface a shopping-type task late, frame it as ordering it or lining it up for tomorrow.
- delay_minutes: minutes from NOW to send this nudge (e.g., 30 = 30 min from now, 120 = 2 hours from now).
- Don't schedule past ${cutoffLabel}.
- You decide HOW MANY nudges. There's no cap and no formula — just judgment. Some days need one, some need several; most need fewer than it seems, and none at all is a fine answer.

Return ONLY valid JSON:
{
  "nudges": [
    {
      "task_index": <1-based index of the task, or 0 for a combined/multiple-urgent message>,
      "task_indexes": [<REQUIRED: the 1-based index of EVERY task this message refers to. For a single-task nudge this is just [that index]. For a combined message it MUST list all of them — if the body says "recycling and dishes", list both. Never omit a task you named in the body; a task left out here can be completed and still get nudged>],
      "delay_minutes": <minutes from now>,
      "title": "<2-6 words with emoji — the emoji must only reflect what the task literally says. Never guess what a name is: 'feed Tabitha' could be a cat, a baby, or a sourdough starter, so a proper name or ambiguous subject gets a neutral emoji (📌 ⏰ ✨ 🔔), never a species/gender/object guess>",
      "body": "<one supportive sentence>",
      "light": <true only when the task's TAG makes this a rare, gentle mention (RARE AND GENTLE under A TAG ON A TASK); otherwise false>,
      "roundup": <true only for the once-a-week parked-list roundup (LEAVE IT ALONE under A TAG ON A TASK); otherwise false>,
      "rationale": "<one short phrase: why this nudge, why this time>"
    }
  ],
  "passed": [
    {
      "task_index": <1-based index of a task you weighed and chose NOT to nudge today>,
      "why": "<one short phrase: what on its line decided it — its tag, its priority, how far off it is, how reminders have landed>"
    }
  ]
}

"passed" is for the boss's own review of your judgment and is never sent to them. List the tasks that had a real claim on today and that you set aside on purpose: anything with a TAG or a REMINDER WISH, anything high or urgent, anything due within a few days or overdue, anything nudged before. Leave out tasks that were never in contention (far off and low priority). A phrase each.`;

  lastPrompt = prompt;
  out.prompt = prompt;
  // A dry run (owner replay) stops here: what would be shown, no AI call.
  if (ctx.dryRun) return [];
  try {
    const response = await openai.chat.completions.create({
      // Deciding WHAT to surface today, WHEN, and how often is the heaviest
      // judgment call in the app — it runs on the strongest model available.
      // Astra is a reasoning model: it rejects a custom temperature, and
      // reasoning tokens count against the completion budget, so that budget
      // has to be far larger than the visible output.
      model: 'gpt-6-astra',
      messages: ctx.useBrief
        ? [
          { role: 'system', content: ctx.briefText || REMINDER_BRIEF },
          { role: 'user', content: prompt },
        ]
        : [
          { role: 'system', content: 'You are an ADHD productivity companion — a personal assistant to a disorganized but brilliant boss. Always respond with valid JSON only.' },
          { role: 'user', content: prompt },
        ],
      response_format: { type: 'json_object' },
      reasoning_effort: 'medium',
      // V2 answers about every task, so its answer is longer (the budget is a
      // ceiling, not a cost: only what is used is paid for).
      max_completion_tokens: v2 ? 9000 : 6000,
    });

    const parsed = JSON.parse(response.choices[0].message.content);
    const nudges = parsed.nudges || [];
    const lookAgain = Number(parsed.look_again_minutes);
    lastLookAgain = Number.isFinite(lookAgain) && lookAgain > 0 ? lookAgain : null;
    out.lookAgain = lastLookAgain;
    // The tasks it looked at and left alone, with its reason (see PlanOut).
    lastPassed = (Array.isArray(parsed.passed) ? parsed.passed : [])
      .map((p: any) => {
        const task = tasks[Number(p?.task_index) - 1];
        if (!task) return null;
        return {
          at: new Date(nowMs).toISOString(),
          task_id: task.id,
          title: String(task.title || '').slice(0, 80),
          why: String(p?.why || '').replace(/\s+/g, ' ').trim().slice(0, 160),
          // PLANNER V2, 3: when it said it would come back (a day at most), or
          // that it is not for today.
          ...(v2
            ? (p?.back_in_minutes !== null && p?.back_in_minutes !== undefined && p?.back_in_minutes !== '' && Number.isFinite(Number(p.back_in_minutes)) && Number(p.back_in_minutes) >= 0
              ? { back_at: new Date(nowMs + Math.min(Number(p.back_in_minutes), 24 * 60) * 60 * 1000).toISOString() }
              : { not_today: true })
            : {}),
        };
      })
      .filter(Boolean)
      .slice(0, v2 ? 80 : 30);
    out.passed = lastPassed;
    // The next look comes at the earliest time it said it would come back to
    // something, never sooner than 30 minutes (a look costs an AI call, and
    // anything that should reach them sooner is the nudge itself; a nudge
    // going out, a Later or an edit brings a look at once anyway), and
    // nextLookIso keeps it within 3 waking hours.
    if (v2) {
      const backs = lastPassed.map((p: any) => (utcMs(p?.back_at) - nowMs) / 60000).filter((m: number) => Number.isFinite(m) && m > 0);
      if (backs.length) {
        const first = Math.max(30, Math.min(...backs));
        lastLookAgain = lastLookAgain === null ? first : Math.min(lastLookAgain, first);
        out.lookAgain = lastLookAgain;
      }
    }

    const entries = nudges.map((n: any) => {
      const task = n.task_index > 0 ? tasks[n.task_index - 1] : null;
      const taskId = task?.id || null;

      // Every task this nudge's wording refers to — so the send-time guard can
      // suppress a combined message when ANY of the named tasks is already done.
      const referenced = Array.isArray(n.task_indexes) ? n.task_indexes : [n.task_index];
      const taskIds = Array.from(new Set(
        referenced
          .map((i: any) => tasks[Number(i) - 1]?.id)
          .filter(Boolean)
      ));
      if (taskIds.length === 0 && taskId) taskIds.push(taskId);
      // 0 = right now: a scheduled run sends it straight after this look.
      const delayMin = n.delay_minutes === null || n.delay_minutes === undefined || n.delay_minutes === '' ? NaN : Number(n.delay_minutes);
      const delayMs = (Number.isFinite(delayMin) ? Math.max(0, delayMin) : 30) * 60 * 1000;
      let sendAt = new Date(nowMs + delayMs);

      // Adjust for quiet hours (don't send during quiet hours)
      sendAt = adjustForQuietHours(sendAt, quietStartMin, quietEndMin, timeZone);

      // ONE TASK PER REMINDER (ONE_TASK_LIVE, top of file): the net under the
      // rule. An answer that still names several tasks goes out for one of
      // them alone, in the app's plain words, never as it was written (its
      // words ask for all of them). The others are noted as held back, to be
      // looked at again in ten minutes, each for a reminder of its own.
      const one = ctx.oneTask && n.roundup !== true ? oneTaskOnly(taskId, taskIds as any[], tasks) : null;
      const oneWords = one ? getReminderContent(one.task.title, null, sendAt.toISOString(), timeZone) : null;
      if (one) {
        console.warn(`[SMART NUDGE] A reminder named ${taskIds.length} tasks ("${String(n.title || '').slice(0, 60)}"); a reminder is about one task, so it goes out for "${String(one.task?.title || '').slice(0, 60)}" alone`);
        if (v2) {
          for (const id of one.rest) {
            if (lastPassed.some((p: any) => p?.task_id === id)) continue;
            const left = tasks.find((x: any) => x?.id === id);
            if (!left) continue;
            lastPassed.push({
              at: new Date(nowMs).toISOString(),
              task_id: id,
              title: String(left.title || '').slice(0, 80),
              why: 'it was in the same reminder as another task; a reminder is about one task, so it gets its own',
              back_at: new Date(nowMs + ONE_TASK_NEXT_MS).toISOString(),
            });
          }
        }
      }
      const namedIds: any[] = one ? [one.task.id] : (taskIds as any[]);

      return {
        task_id: one ? one.task.id : (taskId || taskIds[0] || null),
        task_ids: namedIds,
        send_at: sendAt.toISOString(),
        title: oneWords ? oneWords.title : fixTitleTimeOfDay(n.title || 'Task nudge', sendAt, timeZone),
        body: oneWords ? oneWords.body : (n.body || ''),
        // 'roundup': the once-a-week list of the tasks a tag parks (LEAVE IT
        // ALONE in the prompt) — one plain notification, no buttons, never rung.
        type: n.roundup === true ? 'roundup' : (n.type || 'initial'),
        // A rare, gentle mention about a task whose tag says "no rush" (the
        // prompt's A TAG ON A TASK): shown as a plain notification, never rung.
        // Only when a task it names has a tag. Anna's rule: an alarm user's
        // alarm is never turned into a plain notification for any reason, and
        // too many alarms is never fixed that way (Oct 7 and Oct 13 2026).
        // Oct 13–18 2026 Smart Reminders sent 10 of Sally's 13 nudges about an
        // untagged chore as plain notifications, to "offer a quiet, small start
        // rather than another alarm", though she has alarms on.
        light: n.roundup === true || (n.light === true && namedIds.some((id: any) => String(tasks.find((x: any) => x.id === id)?.tag || '').trim() !== '')),
        rationale: n.rationale || '',
        sent: false,
        sent_at: null,
      };
    })
      // A nudge that isn't tied to any real task is filler ("quick check on
      // your tasks — nothing urgent!") — drop it rather than send noise.
      .filter((e: any) => e.task_ids.length > 0)
      .filter((e: any) => new Date(e.send_at).getTime() >= nowMs); // drop any that landed in the past

    // Space nudges out so two never land at (or near) the same time — each
    // other, a nudge already queued to go out, or one that just went out. The LLM sometimes gives
    // several nudges the same delay_minutes, which arrives as a stack of
    // notifications — overwhelming instead of helpful.
    // Not for the brief planner: it sees everything going out today and decides
    // the spacing itself (the brief: "never say the same thing twice within a
    // few minutes"); the send loop still sends one nudge per person per run.
    const MIN_GAP_MS = ctx.useBrief ? 0 : 45 * 60 * 1000;
    entries.sort((a: any, b: any) => new Date(a.send_at).getTime() - new Date(b.send_at).getTime());
    const placed: number[] = [
      ...(queued || []).map((e: any) => utcMs(e.send_at)),
      ...(recentSent || []),
    ].filter(Number.isFinite);
    for (const entry of entries) {
      let at = new Date(entry.send_at).getTime();
      for (let guard = 0; guard < 24; guard++) {
        const clash = placed.find((p) => Math.abs(p - at) < MIN_GAP_MS);
        if (clash === undefined) break;
        at = adjustForQuietHours(new Date(clash + MIN_GAP_MS), quietStartMin, quietEndMin, timeZone).getTime();
      }
      if (at !== new Date(entry.send_at).getTime()) {
        entry.send_at = new Date(at).toISOString();
        entry.title = fixTitleTimeOfDay(entry.title, new Date(at), timeZone);
      }
      placed.push(at);
    }

    // ONE NUDGE AT A TIME (top of file): only the next one is kept, never a
    // day booked ahead. If it gave several anyway, the earliest stands and
    // what follows is decided at the next look.
    return ctx.useBrief ? entries.slice(0, 1) : entries;
  } catch (e) {
    console.error('[SMART NUDGE] LLM error:', e);
    return null;
  }
}

// ── ARE THEY HELPING? (main loop) ────────────────────────────────────────────

// Presses that say "not now" (a ring-out, or the alarm's Open, isn't one).
const HELP_CHOICES = new Set(['later', 'snooze', 'closed']);

// The instant a wall-clock time falls on, on the local date of `ms`.
function zoneClock(ms: number, timeZone: string, hour: number, minute: number): number {
  try {
    const parts = (at: number) => {
      const g: Record<string, number> = {};
      for (const x of new Intl.DateTimeFormat('en-US', {
        timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
      }).formatToParts(new Date(at))) if (x.type !== 'literal') g[x.type] = Number(x.value);
      return g;
    };
    const d = parts(ms);
    const want = Date.UTC(d.year, d.month - 1, d.day, hour, minute, 0);
    let guess = want;
    for (let i = 0; i < 2; i++) {
      const z = parts(guess);
      guess += want - Date.UTC(z.year, z.month - 1, z.day, z.hour, z.minute, z.second);
    }
    return guess;
  } catch {
    return NaN;
  }
}

// ── FIRST WIN ──
// Anna, Nov 8 2026: "anytime someone picks later today or sometime tomorrow,
// make sure smart reminders prioritizes that reminder so they can get it
// anywhere between 1.5-5 hours after. So it will still be a quick win, except
// smart reminders handles it." Those two are buttons in the welcome chat
// (WelcomeChat.whenOptions); the tap is saved as User.first_win_pick { pick,
// at, text }. Its task is the one made from that welcome capture: created
// after the tap, its words (original_input) containing what they typed.
// The window: 1.5 to 5 hours after the tap for Later today; for Sometime
// tomorrow, and for a tap made inside quiet hours, 1.5 to 5 hours after their
// day starts (quiet hours end; 8 AM with quiet hours off). It always ends 10
// minutes before quiet hours start. Before the window the task is held (JUST
// ADDED). From then on the planner is told it comes first, before anything
// else from it, aiming for that window (Anna, Nov 8 2026: "Just make sure smart
// reminders prioritizes the quick win task's reminder"); the planner picks the
// moment, the words, and everything else as usual. Nothing is forced in code:
// a forced send at the window's start went out in the middle of a work
// morning (preview, Nov 8 2026). Over once its first nudge has gone out, the
// task is done, they have given the task a clock time of their own (Dec 8
// 2026), or 2 days after the tap.
const FIRST_WIN_FROM_MS = 90 * 60 * 1000;
const FIRST_WIN_UNTIL_MS = 5 * 60 * 60 * 1000;

// The first moment after `afterMs` that their clock reads `minuteOfDay`.
function nextClockAfter(afterMs: number, timeZone: string, minuteOfDay: number): number {
  const h = Math.floor(minuteOfDay / 60);
  const m = minuteOfDay % 60;
  for (let d = 0; d <= 2; d++) {
    const at = zoneClock(afterMs + d * DAY_MS, timeZone, h, m);
    if (Number.isFinite(at) && at > afterMs) return at;
  }
  return NaN;
}

function firstWinFor(user: any, pool: any[], schedule: any[], nowMs: number, timeZone: string, startMin: number, endMin: number): { taskId: string; fromMs: number; untilMs: number; pick: string } | null {
  const p = user?.first_win_pick;
  if (!p || (p.pick !== 'later_today' && p.pick !== 'sometime_tomorrow')) return null;
  const at = utcMs(p.at);
  if (!Number.isFinite(at) || nowMs - at > 2 * DAY_MS) return null;
  const norm = (s: any) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const words = norm(p.text).slice(0, 60);
  if (!words) return null;
  const task = (pool || [])
    .filter((t: any) => t && !t.parent_task_id && t.status === 'active'
      && utcMs(t.created_date) >= at - 60 * 1000
      && utcMs(t.created_date) <= at + 6 * 60 * 60 * 1000
      && norm(t.original_input).includes(words))
    .sort((a: any, b: any) => utcMs(a.created_date) - utcMs(b.created_date))[0];
  if (!task) return null;
  // They have since given it a clock time of their own (Task Details, the
  // card's pills): that time is its reminder now, and FIRST WIN is over.
  // Dec 5 2026: someone picked "Later today" and five minutes later set the
  // task for 9 PM herself. The planner was still told to aim for 11:58 AM to
  // 3:28 PM, on the same line as the 9 PM, and sent nothing that day (the
  // reminder at 9 PM was never booked either: src/components/utils/ownTime.js).
  if (task.time_stated === true && !task.day_only_task) return null;
  // Its first nudge already went out: done.
  if ((pastNudgesFor(schedule).get(task.id) || []).some((x) => x.at >= at)) return null;
  const noQuiet = startMin === endMin;
  const tappedInQuiet = !noQuiet && isInQuietHours(new Date(at), startMin, endMin, timeZone);
  const base = p.pick === 'later_today' && !tappedInQuiet
    ? at
    : nextClockAfter(at, timeZone, noQuiet ? 8 * 60 : endMin);
  if (!Number.isFinite(base)) return null;
  let fromMs = base + FIRST_WIN_FROM_MS;
  let untilMs = base + FIRST_WIN_UNTIL_MS;
  if (!noQuiet) {
    const bed = nextClockAfter(base, timeZone, startMin);
    if (Number.isFinite(bed)) untilMs = Math.min(untilMs, bed - 10 * 60 * 1000);
  }
  // Little of the day left (an early bedtime): the last hour before it.
  if (untilMs - fromMs < 15 * 60 * 1000) fromMs = Math.max(base + 30 * 60 * 1000, untilMs - 60 * 60 * 1000);
  if (!(untilMs > fromMs)) return null;
  return { taskId: task.id, fromMs, untilMs, pick: p.pick };
}

// When the task's OWN reminders (the ones the app books, not Smart Reminders)
// went off around a stretch of time: its booked reminders, its set moment, and
// for a repeating task with a time they named, that time on each day ("Take
// Vitamins" at 11 every day: Anna's Later at 11:00:01 on Oct 30 2026 was on
// that reminder, not on the Smart Reminder 50 minutes before it).
function ownReminderMoments(t: any, timeZone: string, fromMs: number, toMs: number): number[] {
  const out: number[] = [];
  for (const e of Array.isArray(t?.reminder_schedule) ? t.reminder_schedule : []) {
    const ms = utcMs(e?.send_at);
    if (Number.isFinite(ms)) out.push(ms);
  }
  const pin = pinnedMoment(t);
  if (Number.isFinite(pin)) out.push(pin);
  const hm = /^(\d{1,2}):(\d{2})$/.exec(String(t?.anchor_time || ''));
  const repeats = !!t?.recurrence_pattern && t.recurrence_pattern !== 'none';
  if (hm && repeats && t?.deadline_style !== 'by') {
    for (let ms = fromMs - DAY_MS; ms <= toMs + DAY_MS; ms += DAY_MS) {
      const at = zoneClock(ms, timeZone, Number(hm[1]), Number(hm[2]));
      if (Number.isFinite(at)) out.push(at);
    }
  }
  return out;
}

// Anna's measure of a reminder that helped (Oct 31 2026): the task got
// finished that same day (their day), or within 3 hours when the day turned
// over in between.
function finishedThatDay(t: any, atMs: number, dayOf: (ms: number) => string): boolean {
  if (!t || t.status !== 'completed') return false;
  const done = utcMs(t.completed_at);
  const doneMs = Number.isFinite(done) ? done : utcMs(t.updated_date);
  if (!Number.isFinite(doneMs)) return false;
  return dayOf(doneMs) === dayOf(atMs) || (doneMs >= atMs && doneMs - atMs <= HELP_PRESS_WINDOW_MS);
}

// Which ask the calendar allows (ARE THEY HELPING?): 'first' = 30 days since
// the last ask, second ask or answer; 'again' = the last ask is 3+ days old,
// unanswered, and hasn't been asked again (Oct 31 2026: a ring-out or a
// swiped-away push mustn't lock someone out for 30 days); '' = neither.
function helpAskStage(u: any, nowMs: number): 'first' | 'again' | '' {
  const asked = utcMs(u?.smart_nudge_help_asked_at);
  const answered = utcMs(u?.smart_nudge_help_answered_at);
  const reasked = utcMs(u?.smart_nudge_help_reasked_at);
  const last = Math.max(asked || 0, answered || 0, reasked || 0);
  if (nowMs - last >= HELP_ASK_REST_MS) return 'first';
  const unanswered = Number.isFinite(asked) && !(Number.isFinite(answered) && answered >= asked);
  const askedAgain = Number.isFinite(reasked) && Number.isFinite(asked) && reasked >= asked;
  return unanswered && !askedAgain && nowMs - asked >= HELP_ASK_AGAIN_MS ? 'again' : '';
}

// On plain notifications, not alarms: their Smart Reminders arrive as ordinary
// notifications, which report nothing back (SILENT PUT-OFFS). iPhone has no
// alarms.
function onPlainNotifications(user: any): boolean {
  return user?.alarm_mode !== 'alarm' || user?.app_platform === 'ios';
}

// Smart Reminders that went out as a plain notification: not rung as an alarm,
// not a light mention (an unanswered light mention is never a put-off), not a
// roundup (no single task).
function plainSends(schedule: any[], sentLog: any[]): { at: number; taskId: string }[] {
  const byKey = new Map<string, any>();
  for (const e of schedule || []) if (e) byKey.set(entryKey(e), e);
  const out: { at: number; taskId: string }[] = [];
  for (const l of sentLog || []) {
    if (!l?.k || l.skip || l.rang || !l.task_id || l.type === 'roundup' || l.type === 'still_want') continue;
    if (byKey.get(l.k)?.light) continue;
    const at = utcMs(l.at);
    if (Number.isFinite(at)) out.push({ at, taskId: String(l.task_id) });
  }
  return out;
}

// For each open task: the days (theirs, already over) a plain Smart Reminder
// about it went out that aren't on its put_off_days yet. It's still open, so
// it wasn't done that day. Birthdays and events have their own reminders.
// Not a repeating task (Anna, Nov 9 2026, yes to: a reminder that just went
// unanswered stops counting as a put-off on repeating tasks; Later, a swipe
// or an alarm ringing out still do, from cancelTaskNotifications). One
// reminder a day is what a daily item IS, and not checking it off in ADHDone
// isn't pushing it away: asileamsilie's "Practice on Codecademy", a daily
// reminder from her own calendar, got one nudge on Nov 3, 4 and 5, was
// counted as put off three times, and went to the morning summary only.
function silentPutOffDays(pool: any[], sends: { at: number; taskId: string }[], dayOf: (ms: number) => string, todayStr: string) {
  const out: { task: any; had: string[]; adds: string[]; days: string[] }[] = [];
  for (const t of pool || []) {
    if (!t || t.status !== 'active') continue;
    if (t.classification === 'event' || t.classification === 'birthday' || t.birthday_person) continue;
    if (t.recurrence_pattern && t.recurrence_pattern !== 'none') continue;
    const had: string[] = Array.isArray(t.put_off_days) ? t.put_off_days.filter((d: any) => typeof d === 'string') : [];
    const adds = new Set<string>();
    for (const s of sends) {
      if (s.taskId !== t.id) continue;
      const d = dayOf(s.at);
      if (d < todayStr && !had.includes(d)) adds.add(d);
    }
    if (!adds.size) continue;
    out.push({ task: t, had, adds: [...adds].sort(), days: [...new Set([...had, ...adds])].sort().slice(-30) });
  }
  return out;
}

// What ARE THEY HELPING? sees for one person: the presses on Smart Reminders
// it counts, how many of those tasks got finished that day, and whether it
// would ask or (on one a day) pause. Also what helping_preview returns.
function helpingLook(p: {
  user: any; schedule: any[]; sentLog: any[]; rows: any[]; taskById: Map<string, any>;
  timeZone: string; dayOf: (ms: number) => string; nowMs: number;
  // Every top-level task they ever finished (when), for THE LONG VIEW.
  completions?: { at: number; title: string }[];
}): any {
  const { user, schedule, sentLog, rows, taskById, timeZone, dayOf, nowMs } = p;
  const iso = (ms: number) => (Number.isFinite(ms) ? new Date(ms).toISOString() : null);
  const oneADay = user?.smart_nudge_one_a_day === true;
  const pausedMs = utcMs(user?.smart_nudge_paused_at);
  const askStage = helpAskStage(user, nowMs);

  // THE LONG VIEW (Anna, Nov 4 2026: "should we really be bugging her with
  // 'are your reminders helping?' Maybe we should be paying attention to
  // long term trends and how they use the app instead of short term").
  // Someone the app is plainly working for is never asked whether it helps,
  // and never paused, whatever this week's nudged tasks say: a person who
  // does her weekly chores every week and keeps putting off the calls she
  // dreads is using it, not failing with it (Tabitha, Nov 1 2026: asked after
  // a week in which she finished five things, because the five the nudges
  // named stayed open). Healthy use = finished 3 or more tasks in the last 7
  // days, or finished something on 4 or more different days in the last 14.
  const done = Array.isArray(p.completions) ? p.completions : [];
  const finished7 = done.filter((c) => Number.isFinite(c?.at) && nowMs - c.at <= 7 * DAY_MS && c.at <= nowMs).length;
  const daysFinished14 = new Set(done.filter((c) => Number.isFinite(c?.at) && nowMs - c.at <= 14 * DAY_MS && c.at <= nowMs).map((c) => dayOf(c.at))).size;
  const healthy = finished7 >= 3 || daysFinished14 >= 4;

  // A week of Smart Reminders: the account is a week old and the first one
  // still in the week's log went out 6+ days ago (the log keeps 7).
  const sentMs = (sentLog || []).filter((l: any) => l && !l.skip).map((l: any) => utcMs(l.at)).filter((ms: number) => Number.isFinite(ms));
  const firstSentMs = sentMs.length ? Math.min(...sentMs) : NaN;
  const joinedMs = utcMs(user?.signed_up_at || user?.created_date);
  const weekOfReminders = Number.isFinite(firstSentMs) && nowMs - firstSentMs >= 6 * DAY_MS &&
    Number.isFinite(joinedMs) && nowMs - joinedMs >= 7 * DAY_MS;

  // When each task's Smart Reminders went out this past week: the plan keeps
  // the sent ones with every task they named, and the sent log (written by
  // the run that sent it) has each one's task even if a re-plan written at the
  // same moment left it out of the plan. A roundup has no buttons, so nothing
  // is pressed on it.
  const wentByKey = new Map<string, { at: number; ids: string[] }>();
  for (const e of schedule || []) {
    if (!e?.sent || e.skipped_reason || e.type === 'roundup') continue;
    const at = utcMs(e.sent_at || e.send_at);
    const ids = entryTaskIds(e);
    if (Number.isFinite(at) && ids.length) wentByKey.set(entryKey(e), { at, ids });
  }
  for (const l of sentLog || []) {
    if (!l?.k || l.skip || !l.task_id || l.type === 'roundup' || l.type === 'still_want' || wentByKey.has(l.k)) continue;
    const at = utcMs(l.at);
    if (Number.isFinite(at)) wentByKey.set(l.k, { at, ids: [String(l.task_id)] });
  }
  const went = [...wentByKey.values()];
  const smartByTask = new Map<string, number[]>();
  for (const w of went) {
    for (const id of w.ids) {
      if (!smartByTask.has(id)) smartByTask.set(id, []);
      smartByTask.get(id)!.push(w.at);
    }
  }

  // Presses on Smart Reminders in the last week: the latest reminder about
  // the task before the press was a Smart Reminder, at most 3 hours before.
  const fromMs = nowMs - HELP_LOOKBACK_MS;
  const presses: { at: number; task_id: string; title: string; choice: string; day: string }[] = [];
  const seen = new Set<string>();
  for (const r of rows || []) {
    const pr = r?.props || {};
    const choice = String(pr.choice || '');
    if (!HELP_CHOICES.has(choice)) continue;
    const at = utcMs(pr.at || r?.created_date);
    if (!Number.isFinite(at) || at < fromMs || at > nowMs + 60 * 1000) continue;
    const taskId = String(pr.task_id || '');
    const key = pr.report_id ? `r:${pr.report_id}` : `${taskId}|${choice}|${at}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const t = taskById.get(taskId);
    if (!t) continue;
    const before = (smartByTask.get(taskId) || []).filter((ms) => ms <= at + 60 * 1000 && at - ms <= HELP_PRESS_WINDOW_MS);
    if (!before.length) continue;
    const lastSmart = Math.max(...before);
    if (ownReminderMoments(t, timeZone, lastSmart, at).some((ms) => ms > lastSmart && ms <= at + 60 * 1000)) continue;
    presses.push({ at, task_id: taskId, title: String(t.title || '').slice(0, 60), choice, day: dayOf(at) });
  }
  // On plain notifications nothing is pressed (SILENT PUT-OFFS): each plain
  // Smart Reminder on a day that's over stands in for a press. Finished that
  // day, it counts as helped; still open, that day was a put-off.
  if (onPlainNotifications(user)) {
    const today = dayOf(nowMs);
    for (const s of plainSends(schedule, sentLog)) {
      if (s.at < fromMs || s.at > nowMs) continue;
      const day = dayOf(s.at);
      if (day >= today) continue;
      const t = taskById.get(s.taskId);
      if (!t) continue;
      presses.push({ at: s.at, task_id: s.taskId, title: String(t.title || '').slice(0, 60), choice: 'silent', day });
    }
  }
  presses.sort((a, b) => a.at - b.at);
  // One per task per day: was it finished that day?
  const pairs = new Map<string, { task_id: string; day: string; at: number; finished: boolean }>();
  for (const x of presses) {
    const k = `${x.task_id}|${x.day}`;
    if (!pairs.has(k)) pairs.set(k, { task_id: x.task_id, day: x.day, at: x.at, finished: finishedThatDay(taskById.get(x.task_id), x.at, dayOf) });
  }
  // Days with a put-off: any press, or a plain reminder whose task stayed open.
  const days = new Set(presses.filter((x) => x.choice !== 'silent' || !pairs.get(`${x.task_id}|${x.day}`)?.finished).map((x) => x.day));
  const finishedPairs = [...pairs.values()].filter((x) => x.finished).length;
  const pattern = days.size >= 4 && pairs.size > 0 && finishedPairs / pairs.size < 0.25;
  const rested = askStage === 'first';
  const paused = Number.isFinite(pausedMs);

  // One a day: the last 7 days of it (a week since it started, or since the
  // app was opened after a not-helping pause).
  let trial: any = null;
  if (oneADay) {
    const sinceMs = utcMs(user?.smart_nudge_one_a_day_since);
    const weekIn = Number.isFinite(sinceMs) && nowMs - sinceMs >= HELP_TRIAL_MS;
    const windowFrom = Math.max(nowMs - HELP_TRIAL_MS, Number.isFinite(sinceMs) ? sinceMs : nowMs);
    const inWindow = went.filter((w) => w.at >= windowFrom && w.at <= nowMs);
    const helped = inWindow.filter((w) => w.ids.some((id) => finishedThatDay(taskById.get(id), w.at, dayOf)));
    // Opened the app in the last 2 days: never paused (their next open would
    // only start them again).
    const openedMs = utcMs(user?.last_active_at);
    const openedLately = Number.isFinite(openedMs) && nowMs - openedMs < HELP_PAUSE_IF_AWAY_MS;
    trial = {
      since: iso(sinceMs),
      week_in: weekIn,
      reminders_in_window: inWindow.length,
      finished_same_day: helped.length,
      opened_app_in_last_2_days: openedLately,
      would_pause: !paused && weekIn && inWindow.length >= 3 && helped.length === 0 && !openedLately && !healthy,
    };
  }

  return {
    asked_at: user?.smart_nudge_help_asked_at || null,
    answer: user?.smart_nudge_help_answer || null,
    answered_at: user?.smart_nudge_help_answered_at || null,
    asked_again_at: user?.smart_nudge_help_reasked_at || null,
    one_a_day: oneADay,
    paused_at: user?.smart_nudge_paused_at || null,
    paused_reason: user?.smart_nudge_paused_reason || null,
    week_of_reminders: weekOfReminders,
    rested_30_days: rested,
    press_days: days.size,
    pairs: pairs.size,
    finished_pairs: finishedPairs,
    pattern,
    // THE LONG VIEW: finished things lately, so the reminders are not in
    // question, whatever the nudged tasks say.
    finished_last_7_days: finished7,
    days_finished_last_14: daysFinished14,
    healthy,
    // 'first' (30 days since the last ask or answer), 'again' (the last ask is
    // 3+ days old, unanswered, not asked again yet), or '' (not by the calendar).
    ask_stage: askStage,
    would_ask: !oneADay && !paused && !!askStage && weekOfReminders && pattern && !healthy,
    trial,
    presses: presses.slice(-40).map((x) => ({ ...x, at: iso(x.at) })),
    tasks_by_day: [...pairs.values()].map((x) => ({ ...x, at: iso(x.at), title: String(taskById.get(x.task_id)?.title || '').slice(0, 60) })),
  };
}

// RIGHT THEN (shared/rightThen.ts; Anna, Nov 30 2026), once a run for one
// person:
//  1. A task with a time they set that comes up within six hours (or went by
//     in the last quarter hour), not read by the model yet, is read: does it
//     have to happen at that time, or is the time only when they wanted the
//     reminder? The answer is kept on the task (Task.right_then) with a print
//     of its words, so each task is read once (again only when reworded; a
//     repeating task hands the answer on). At most RIGHT_THEN_READS_PER_RUN
//     per person a run; a reading with no answer is tried again in an hour.
//  2. A right-then task whose reminders reach them as regular notifications
//     gets its two come-backs booked just before its time: 5 minutes after
//     it, and 10 after that. On notifications nothing is pressed, so not
//     checking it off is the Later (her words). Each is an entry in the
//     task's own reminder list (kind 'right_then'), so checking it off,
//     deleting it or moving it to the Back Burner takes them down like any
//     of its reminders, a Later break or a snooze they pick replaces them,
//     and Smart Reminders keeps its own nudges 20 minutes clear (the send
//     ledger). The task is read again right before booking: finished,
//     moved or changed in the meantime gets nothing.
//  3. Come-backs still booked for a time the task no longer has (its time
//     was changed) are taken down.
// Someone on alarms gets theirs by pressing Later (cancelTaskNotifications).
// `who.away`: no sign of them in 3 days (the away ceiling's test); nothing is
// read or booked for them. `who.oneADay`: they answered that reminders aren't
// helping; their tasks are still read (a Later they press still counts), but
// no come-backs are added on their own.
async function rightThenPass(base44: any, user: any, email: string, pool: any[], timeZone: string, nowMs: number, who: { away?: boolean; oneADay?: boolean } = {}): Promise<void> {
  const Tasks = base44.asServiceRole.entities.Task;
  const MIN = 60 * 1000;
  // Its time, looked for up to two hours back: a come-back can still be
  // booked that long after it (two Laters, each pressed late).
  const timeOf = (t: any) => ownTimeNear(t, timeZone, nowMs, 2 * 60 * MIN, RIGHT_THEN_JUDGE_AHEAD_MS);
  const rows = (pool || [])
    .filter((t: any) => t?.id && !leftOutOfRightThen(t))
    .map((t: any) => ({ t, T: timeOf(t) }))
    .sort((a: any, b: any) => (Number.isFinite(a.T) ? a.T : Infinity) - (Number.isFinite(b.T) ? b.T : Infinity));
  let reads = 0;
  for (const { t, T } of rows) {
    const chain = chainAt(t, T, nowMs);
    // 3. Booked for a time it no longer has.
    if (chain.stale.length) {
      const gone = new Set<string>(chain.stale.map((p: any) => p.id).filter(Boolean));
      const staleAt = new Set<number>(chain.stale.map((p: any) => p.at));
      await dropRings(base44, [...gone]);
      const schedule = (Array.isArray(t.reminder_schedule) ? t.reminder_schedule : [])
        .filter((e: any) => !(e?.kind === RIGHT_THEN_KIND && staleAt.has(utcMs(e.send_at))));
      const ids = (t.onesignal_notification_ids || []).filter((id: string) => !gone.has(String(id)));
      try {
        await Tasks.update(t.id, { reminder_schedule: schedule, onesignal_notification_ids: ids });
        t.reminder_schedule = schedule;
        t.onesignal_notification_ids = ids;
        console.log(`[SMART NUDGE] ${email}: "${t.title}" had ${chain.stale.length} right-then come-back(s) booked for a time it no longer has: taken down`);
      } catch (e: any) {
        console.error(`[SMART NUDGE] Could not clear old right-then come-backs for ${email}:`, e?.message || e);
      }
    }
    // Reading and booking are for a time still ahead, or only just gone by.
    if (!Number.isFinite(T) || T < nowMs - RIGHT_THEN_WINDOW_MS) continue;
    if (who.away) continue;
    // 1. Read once.
    let yes = rightThenAnswer(t);
    if (yes === null && judgeDue(t, nowMs) && reads < RIGHT_THEN_READS_PER_RUN) {
      reads++;
      const read = await judgeRightThen(t, user, T, timeZone, nowMs);
      try {
        await Tasks.update(t.id, { right_then: read.stamp });
        t.right_then = read.stamp;
      } catch (e: any) {
        console.error(`[SMART NUDGE] Could not keep the right-then reading for ${email}:`, e?.message || e);
      }
      yes = read.yes;
      console.log(`[SMART NUDGE] ${email}: "${t.title}" read for right-then: ${read.yes === null ? 'no answer, tried again in an hour' : `${read.yes ? 'yes' : 'no'} (${read.why})`}`);
    }
    if (yes !== true) continue;
    // 2. On regular notifications: the come-backs, booked just before its time.
    if (who.oneADay || taskRingsAsAlarm(t, user)) continue;
    if (!silentRings(T, nowMs, chain, heldUntil(t, nowMs)).length) continue;
    const fresh = await Tasks.get(t.id).catch(() => null);
    const liveMs = Date.now();
    if (!fresh || leftOutOfRightThen(fresh) || rightThenAnswer(fresh) !== true || taskRingsAsAlarm(fresh, user)) continue;
    if (timeOf(fresh) !== T) continue;
    // Quiet hours: a come-back goes out inside them only when the time they
    // set was inside them too (they chose to be up then).
    const quiet = resolveQuietHours(user);
    const inQuiet = (ms: number) => quiet.enabled && isInQuietHours(new Date(ms), quiet.startMin, quiet.endMin, timeZone);
    const rings = silentRings(T, liveMs, chainAt(fresh, T, liveMs), heldUntil(fresh, liveMs))
      .filter((at: number) => !inQuiet(at) || inQuiet(T));
    if (!rings.length) continue;
    const words = ringWords(fresh, T);
    const entries: any[] = [];
    for (const at of rings) {
      const step = at - T <= (RIGHT_THEN_STEPS_MIN[0] + 1) * MIN ? 0 : 1;
      const entry = await bookRing(base44, fresh, user, at, words, step);
      if (!entry) break;
      entries.push(entry);
    }
    if (!entries.length) continue;
    const schedule = [...(Array.isArray(fresh.reminder_schedule) ? fresh.reminder_schedule : []), ...entries]
      .sort((a: any, b: any) => utcMs(a.send_at) - utcMs(b.send_at));
    const ids = [...(fresh.onesignal_notification_ids || []), ...entries.map((e: any) => e.notification_id)];
    try {
      await Tasks.update(fresh.id, { reminder_schedule: schedule, onesignal_notification_ids: ids });
      t.reminder_schedule = schedule;
      t.onesignal_notification_ids = ids;
      console.log(`[SMART NUDGE] ${email}: "${t.title}" is a right-then task on regular notifications: ${entries.length} come-back(s) booked (${entries.map((e: any) => e.send_at).join(', ')}) in case it isn't checked off`);
    } catch (e: any) {
      // Not on the task: taken back down, so nothing is booked that a check-off couldn't cancel.
      await dropRings(base44, entries.map((e: any) => e.notification_id));
      console.error(`[SMART NUDGE] Could not save the right-then come-backs for ${email}, taken back down:`, e?.message || e);
    }
  }
}

// DAYS OF REMINDERS, STILL NOT DONE (shared/remindedDays.ts): the moment a
// task is "for", the way its line states it: a clock time or deadline it carries,
// else its date. NaN when it has none.
function taskDateMs(t: any): number {
  const pin = (isClockDeadline(t) || isAtTime(t)) ? pinnedMoment(t) : NaN;
  const due = utcMs(t?.due_date);
  const list = [pin, due].filter((ms) => Number.isFinite(ms));
  return list.length ? Math.max(...list) : NaN;
}

// Same rule: when Smart Reminders went out about each task this past week.
// Not a light mention (a light mention is never held against a task), not a roundup (no single task), not the "Still want to do this?"
// question. The plan keeps the sent ones with every task they named; the
// sent log has each one's task even if a re-plan written at the same moment
// left it out of the plan.
function smartSendsByTask(schedule: any[], sentLog: any[]): Map<string, number[]> {
  const byKey = new Map<string, { at: number; ids: string[] }>();
  const light = new Set<string>();
  for (const e of schedule || []) {
    if (!e) continue;
    if (e.light) light.add(entryKey(e));
    if (!e.sent || e.skipped_reason || e.type === 'roundup' || e.light) continue;
    const at = utcMs(e.sent_at || e.send_at);
    const ids = entryTaskIds(e);
    if (Number.isFinite(at) && ids.length) byKey.set(entryKey(e), { at, ids });
  }
  for (const l of sentLog || []) {
    if (!l?.k || l.skip || !l.task_id || l.type === 'roundup' || l.type === 'still_want' || byKey.has(l.k) || light.has(l.k)) continue;
    const at = utcMs(l.at);
    if (Number.isFinite(at)) byKey.set(l.k, { at, ids: [String(l.task_id)] });
  }
  const out = new Map<string, number[]>();
  for (const w of byKey.values()) {
    for (const id of w.ids) {
      if (!out.has(id)) out.set(id, []);
      out.get(id)!.push(w.at);
    }
  }
  return out;
}

// Same rule, checked against the send ledger right before a send: how many
// Smart Reminders about this task already went out today (their day; the
// day-7 question is one). A failed read is 0: a lost read is not a reason
// to skip a reminder.
async function taskSentTodayInLedger(base44: any, email: string, taskId: string, dayOf: (ms: number) => string, todayStr: string, nowMs: number): Promise<number> {
  try {
    const rows = await base44.asServiceRole.entities.NotificationLedger.filter({
      user_email: email,
      task_id: taskId,
      kind: 'smart_nudge',
      send_at: { $gte: new Date(nowMs - 30 * 60 * 60 * 1000).toISOString() },
    }, '-send_at', 20);
    return (rows || []).filter((r: any) => {
      const at = utcMs(r?.send_at);
      return Number.isFinite(at) && at <= nowMs + 60 * 1000 && dayOf(at) === todayStr;
    }).length;
  } catch {
    return 0;
  }
}

// ONE A DAY, checked against the send ledger right before a send: a Smart
// Reminder already went out today (their day). A failed lookup doesn't hold
// the nudge (the week's log was already checked).
async function sentTodayInLedger(base44: any, email: string, dayOf: (ms: number) => string, todayStr: string, nowMs: number): Promise<boolean> {
  return (await smartSentTodayInLedger(base44, email, dayOf, todayStr, nowMs)) > 0;
}

// How many Smart Reminders the send ledger has for them today (their day).
// A failed read is 0: a lost read is not a reason to skip a reminder.
async function smartSentTodayInLedger(base44: any, email: string, dayOf: (ms: number) => string, todayStr: string, nowMs: number): Promise<number> {
  try {
    const rows = await base44.asServiceRole.entities.NotificationLedger.filter({
      user_email: email,
      kind: 'smart_nudge',
      send_at: { $gte: new Date(nowMs - 30 * 60 * 60 * 1000).toISOString() },
    }, '-send_at', 50);
    return (rows || []).filter((r: any) => {
      const at = utcMs(r?.send_at);
      return Number.isFinite(at) && at <= nowMs + 60 * 1000 && dayOf(at) === todayStr;
    }).length;
  } catch {
    return 0;
  }
}

// The two ARE THEY HELPING? pushes, with no task buttons (no taskId). The
// pause notice is always a plain push. The question rings as a full-screen
// alarm only with `ring` (alarm users on build 44+): its Yes / No take the
// snooze buttons' places on the alarm screen (AlarmActivity.parseActions) and
// open the app on that answer (/Home?remindersHelping=yes|no). Otherwise it's
// a plain push. Either way it carries OneSignal's own two buttons (a ringing
// push that lands late, or quietly, shows as a push); the app reads which one
// was tapped (OneSignalInit, actionId helping_yes / helping_no) and records it
// (remindersHelping). A tap on the body, or a phone that doesn't pass the
// button on, opens the app on the same question as a popup
// (RemindersHelpingPopup). Twelve hours' lifetime so OneSignal doesn't put
// either back on the screen days later; half an hour for the alarm, like a
// nudge's.
async function sendHelpPush(email: string, which: 'ask' | 'pause', atIso: string, ring = false): Promise<string | false> {
  const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
  const restApiKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
  if (!appId || !restApiKey) return false;
  const payload: any = which === 'ask'
    ? {
      headings: { en: HELP_ASK_TITLE },
      contents: { en: HELP_ASK_BODY },
      data: { type: 'reminders_helping', screen: '/Home', asked_at: atIso },
      buttons: [{ id: 'helping_yes', text: 'Yes' }, { id: 'helping_no', text: 'No' }],
    }
    : {
      headings: { en: HELP_PAUSE_TITLE },
      contents: { en: HELP_PAUSE_BODY },
      data: { type: 'reminders_paused', screen: '/Home' },
    };
  const rings = which === 'ask' && ring;
  if (rings) {
    payload.data.alarm = true;
    // JSON text, like the alarm lists the server sends (PushFilter reads either).
    payload.data.actions = JSON.stringify([
      { label: 'Yes', path: '/Home?remindersHelping=yes' },
      { label: 'No', path: '/Home?remindersHelping=no' },
    ]);
    // Opened any other way (the banner while the phone is in use): the question as a popup.
    payload.data.screen = '/Home?remindersHelping=1';
    payload.priority = 10;
  }
  try {
    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${restApiKey}` },
      body: JSON.stringify({
        app_id: appId,
        ...payload,
        include_external_user_ids: [email],
        channel_for_external_user_ids: 'push',
        ttl: rings ? 30 * 60 : 12 * 60 * 60,
      }),
    });
    const result = await response.json();
    if (!response.ok || result.errors) {
      console.error(`[SMART NUDGE] Helping ${which}: OneSignal error for ${email}:`, result);
      const errs = Array.isArray(result?.errors) ? result.errors.map(String) : [];
      return errs.some((e: string) => /not subscribed/i.test(e)) ? UNSUBSCRIBED : false;
    }
    return result.id || 'sent';
  } catch (e) {
    console.error(`[SMART NUDGE] Helping ${which}: failed to send to ${email}:`, e);
    return false;
  }
}

// The day-7 question (DAYS OF REMINDERS, STILL NOT DONE;
// shared/remindedDays.ts): "Is this still high priority?" Yes / No for a
// high-priority task, "Still want to do this?" Keep reminding me / Back
// Burner for any other. It reaches them the way their reminders do (Anna,
// Nov 29 2026: "Day 7 question should go out on alarms if the user is on
// alarms and should go out on a notification if the user is on
// notifications").
// With `ring` (someone on alarms: questionRings) it rings as a full-screen
// alarm, the way the helping question does: the two answers take the snooze
// buttons' places on the alarm screen (AlarmActivity.parseActions) and each
// opens the app on that answer (/Home?stillWant=<id>&stillAnswer=...), where
// StillWantPopup saves it. The alarm's plain way out only stops the ring.
// The phone never shows a ringing notification in the tray, and puts a copy
// back only for an alarm tied to a task, so one that rings out or is closed
// leaves nothing behind: with no answer the task stays as it is.
// Without `ring` it is a regular notification. Either way it carries
// OneSignal's own two buttons (a ringing one that lands more than 5 minutes
// late, or while ADHDone is silenced, shows as a notification): the app reads
// which one was tapped (OneSignalInit, actionId still_yes / still_no /
// still_keep / still_shelve) and records it (the stillWant function); a tap
// on the notification itself, or a phone that doesn't pass the button on,
// opens the same question as a popup (StillWantPopup).
// The task's id travels as `task`, not `taskId`: the phone treats anything
// with a taskId as that task's reminder (shown quietly during a Later break,
// dropped while its alarm rings, given Done / Later), and this is a question,
// not a reminder.
// Twelve hours' lifetime either way, like the helping question's push, so
// OneSignal doesn't put it back on the screen days later. (The helping
// question's alarm lives half an hour; this one is asked once, ever, so one
// that reaches the phone late and shows as a notification beats one that
// never arrives. A late one never rings: PushFilter.isStale.)
async function sendStillWantPush(email: string, task: any, kind: string, atIso: string, ring = false): Promise<string | false> {
  const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
  const restApiKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
  if (!appId || !restApiKey) return false;
  const name = String(task?.title || '').replace(/\s+/g, ' ').trim();
  const shown = name.length > 60 ? `${name.slice(0, 57)}...` : name;
  const high = kind === 'still_high';
  const id = String(task?.id || '');
  const data: any = { type: 'still_want', kind: high ? 'still_high' : 'still_want', task: id, screen: '/Home', asked_at: atIso };
  const loud: any = {};
  if (ring) {
    const ask = `/Home?stillWant=${encodeURIComponent(id)}`;
    data.alarm = true;
    // JSON text, like the alarm lists the server sends (PushFilter reads either).
    data.actions = JSON.stringify(high
      ? [{ label: 'Yes', path: `${ask}&stillAnswer=still_high` }, { label: 'No', path: `${ask}&stillAnswer=not_high` }]
      : [{ label: 'Keep reminding me', path: `${ask}&stillAnswer=keep` }, { label: 'Back Burner', path: `${ask}&stillAnswer=back_burner` }]);
    // Opened any other way (the banner while the phone is in use): the question as a popup.
    data.screen = ask;
    loud.priority = 10;
  }
  try {
    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${restApiKey}` },
      body: JSON.stringify({
        app_id: appId,
        headings: { en: high ? STILL_HIGH_TITLE : STILL_WANT_TITLE },
        contents: { en: high
          ? `"${shown}" keeps coming up. Is it still high priority?`
          : `"${shown}" keeps coming up. Keep the reminders, or move it to the Back Burner for now?` },
        data,
        buttons: high
          ? [{ id: 'still_yes', text: 'Yes' }, { id: 'still_no', text: 'No' }]
          : [{ id: 'still_keep', text: 'Keep reminding me' }, { id: 'still_shelve', text: 'Back Burner' }],
        ...loud,
        include_external_user_ids: [email],
        channel_for_external_user_ids: 'push',
        ttl: 12 * 60 * 60,
      }),
    });
    const result = await response.json();
    if (!response.ok || result.errors) {
      console.error(`[SMART NUDGE] Still want: OneSignal error for ${email}:`, result);
      const errs = Array.isArray(result?.errors) ? result.errors.map(String) : [];
      return errs.some((e: string) => /not subscribed/i.test(e)) ? UNSUBSCRIBED : false;
    }
    return result.id || 'sent';
  } catch (e) {
    console.error(`[SMART NUDGE] Still want: failed to send to ${email}:`, e);
    return false;
  }
}

// The one notice that Smart Reminders are paused (PAUSED AFTER 19 DAYS AWAY).
// A plain push, never an alarm and with no task buttons (no taskId), that
// opens the task list. Normal priority and a 2-hour lifetime like the
// come-back pushes, so OneSignal never puts it back on the screen days later.
// The heads-up names what will go quiet, in her words' spirit: "Your pills
// tasks will be paused, but no worries, come back..." The tasks Smart
// Reminders mentioned most recently come first.
// Only tasks Smart Reminders has actually been mentioning (still open), since
// those are what go quiet; null when there are none.
function pauseNoticeBody(user: any, openTasks: any[]): string | null {
  const byId: Record<string, any> = {};
  for (const t of openTasks) if (t?.id && !t.parent_task_id) byId[t.id] = t;
  const names: string[] = [];
  const log = Array.isArray(user?.smart_nudge_sent_log) ? [...user.smart_nudge_sent_log].reverse() : [];
  for (const entry of log) {
    const title = String(byId[entry?.task_id]?.title || '').trim();
    if (title && !names.includes(title)) names.push(title);
  }
  if (names.length === 0) return null;
  const shown = names.slice(0, 2).map((n) => `"${n.length > 40 ? `${n.slice(0, 37)}...` : n}"`);
  const what = names.length === 1 ? `Reminders for ${shown[0]}`
    : names.length === 2 ? `Reminders for ${shown[0]} and ${shown[1]}`
    : `Reminders for ${shown[0]} and ${names.length - 1} more`;
  return `${what} will pause tomorrow. No worries, just open ADHDone anytime and they'll pick right back up.`;
}

async function sendPauseNotice(email: string, body: string): Promise<string | false> {
  const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
  const restApiKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
  if (!appId || !restApiKey) return false;
  try {
    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${restApiKey}` },
      body: JSON.stringify({
        app_id: appId,
        headings: { en: PAUSE_TITLE },
        contents: { en: body },
        data: { type: 'smart_pause', screen: '/Tasks' },
        include_external_user_ids: [email],
        channel_for_external_user_ids: 'push',
        ttl: 2 * 60 * 60,
      }),
    });
    const result = await response.json();
    if (!response.ok || result.errors) {
      console.error(`[SMART NUDGE] Pause notice: OneSignal error for ${email}:`, result);
      const errs = Array.isArray(result?.errors) ? result.errors.map(String) : [];
      return errs.some((e: string) => /not subscribed/i.test(e)) ? UNSUBSCRIBED : false;
    }
    return result.id || 'sent';
  } catch (e) {
    console.error(`[SMART NUDGE] Pause notice: failed to send to ${email}:`, e);
    return false;
  }
}

// OneSignal's answer when no phone signed in to this account takes pushes
// any more (the app removed, or signed out of pushes on the phone).
const UNSUBSCRIBED = 'UNSUBSCRIBED';

async function sendNudgeNotification(
  email: string,
  title: string,
  body: string,
  taskId: string,
  ringAsAlarm: boolean = false,
  kind: string = 'smart_nudge',
  eased: boolean = false,
  openLabel: string = ''
): Promise<string | false> {
  const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
  const restApiKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
  if (!appId || !restApiKey) return false;

  const payload: any = {
    app_id: appId,
    headings: { en: title },
    contents: { en: body },
    // A roundup is about several tasks at once: it opens the task list and
    // has no Done / Later (the phone adds those by task id and type).
    data: kind === 'roundup'
      ? { screen: '/Tasks', taskId: '', type: 'roundup' }
      : { screen: '/TaskNotification', taskId, type: 'smart_nudge' },
    include_external_user_ids: [email],
    channel_for_external_user_ids: 'push',
    // Every nudge goes at high priority with a 30-minute lifetime. OneSignal's
    // app puts recent pushes back on the screen each time the app starts fresh
    // ("restore") for as long as they live (3 days by default): Anna's 6:39 PM
    // "Halloween Joyride candy" and 7:02 PM "App for Juli" came back at 7:54 PM
    // on Oct 14 2026, long after she'd dealt with them. Past its lifetime a
    // push is never restored. High priority so a sleeping phone gets it right
    // away (at normal priority Android can hold a push longer than that and it
    // would be dropped unseen); a phone off or out of signal for the whole half
    // hour misses that one nudge, and the next look plans again.
    priority: 10,
    ttl: 30 * 60,
  };
  if (ringAsAlarm) {
    // Rings the moment it arrives on a build that can (PushFilter); older
    // builds show it as a normal push. High priority so Doze delivers it now.
    payload.data.alarm = true;
    payload.priority = 10;
    // OneSignal re-delivers recent pushes each time the app starts fresh
    // ("restore"), and the phone rang a ring-now push again every time, for the
    // push's whole 3-day default lifetime. Ten minutes: never restored after that.
    payload.ttl = 10 * 60;
    // The eased plan's one alarm a day: only Done and Later on the alarm
    // screen (build 43 on; older builds show their usual buttons).
    if (eased) payload.data.eased = true;
    // The words for the alarm's button that opens the task, when the task has
    // something to do in the app (a text to send: shared/alarmScreen.ts).
    if (openLabel) payload.data.openLabel = openLabel;
  }

  try {
    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${restApiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok || result.errors) {
      console.error(`[SMART NUDGE] OneSignal error for ${email}:`, result);
      const errs = Array.isArray(result?.errors) ? result.errors.map(String) : [];
      if (errs.some((e: string) => /not subscribed/i.test(e))) return UNSUBSCRIBED;
      return false;
    }
    return result.id || 'sent';
  } catch (e) {
    console.error(`[SMART NUDGE] Failed to send to ${email}:`, e);
    return false;
  }
}
// Redeployed Nov 4 2026: shared/reminderTitle.ts lets the iPhone app ring (phoneCanRing).

// Redeployed Nov 5 2026: the parser now judges goes_somewhere (shared/runTaskParse.ts).

// Redeployed Nov 5 2026 (evening): shared/reminderTitle.ts tells the reminder-words model the task's corrected name beats the words it was first typed with.

// Re-saved Nov 12 2026: shared/reminderTitle.ts (the alarm of their own young child's birthday has no "Write a text" button; birthday_no_text).
