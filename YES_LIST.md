# YES LIST: what Anna has said yes to that is not built yet

Read this right after RULES.md, every conversation. The moment Anna says yes to
something, write it here in her words BEFORE doing anything else. Take a line
off only when the thing is built, tested, and she has been told. A chat can be
condensed or closed; this file is what keeps a yes from being lost
(RULES.md section 0, Dec 9 2026).

| What | Her yes | State |
|---|---|---|
| Try first: a new phone opens on three cards before any sign-up screen: type the first task, pick when to be reminded, then "anything else on your mind?". The sign-up screen then says "Save your list" and everything saves in one go. Name and about-you stay after sign-in. Typing only (the mic can't work before sign-in). | Agreed in chat about Nov 30 2026 to exactly that design (she sent the screenshot of it Dec 9 2026). "I agreed like a week ago", said again Dec 9 2026. It was never written down, so it was never built until then. | BUILT Dec 9 2026 (RULES.md section 5, row "TRY FIRST"). Walked through in a phone-size browser the same day: 21 checks (three cards, "Save your list" with their lines, Skip, a task that says when, closing half way, nothing typed leaves the phone). Goes to phones with her next Publish. |
| Fast open: Tasks and Home show the list saved on the phone right away and refresh behind it; less is downloaded on each open; how long each open takes is recorded. | "Also, yes on the fast open.." (Dec 9 2026) | BUILT Dec 9 2026 (RULES.md section 5, row "FAST OPEN"). Walked through against a stand-in backend the same day: 22 checks (saved list on screen in under half a second while a 5-second download runs, fresh list replaces it, "Loading your tasks" instead of "No tasks found", "Couldn't load" with Try again, another sign-in never sees the copy). Goes to phones with her next Publish. |

## Asked, no answer yet

Not a yes. Build nothing from this table. It is here so that her answer, when it
comes, still means something after a chat has been condensed. When she says the
word, move the line up into the table above first, then build.

| What was offered | When | Her word that starts it |
|---|---|---|
| Narrow the "remind me" exemption (description corrected Dec 10 2026; the Nov 29 one was loose). WHAT IS TRUE TODAY: `leftAlone` in `base44/shared/remindedDays.ts` leaves a task out of the one-a-day rule and the day-7 question whenever it has ANY words in `reminder_wish`, not only "keep reminding me until I finish". A time counts too. Looked Dec 10 2026: 14 open one-time tasks are left out this way (12 on real accounts), all 14 for words that are only a time, at least 11 of them the sentence the welcome's "When should it remind you?" buttons write for the person ("Remind me in 30 minutes."). None asks to be kept at. TRY FIRST uses the same buttons, so every new person's first task lands here. Since the sent record began (Dec 7 2026) those 14 got one Smart Reminder between them, so today this changes next to nothing for anyone; it matters for new sign-ups. OFFER: the AI answers one yes/no per task, "did they ask to be kept at until it is done?". Yes: as today, no daily limit, no question. No (only a time, or a limit like "just once"): the reminder still goes at the time they picked and the planner still obeys their words; if it is still not done it is reminded like any other task, until it is finished: the planner picks the moments, then from the third day of reminders one a day (two if high priority), with the one-time day-7 question. Urgent, repeating, goal steps, events, named rhythms and the due day itself do not change. This takes reminders away from some tasks (several a day becomes one or two a day from day 3), so RULES.md section 9 point 6 applies: say it back in one line before building. Anna, Dec 10 2026: "anytime somebody says remind me, it means remind them until they finish it ... the behavior of the notifications ... depends on what it is and the priority and all of the other factors ... obviously it shouldn't be annoying." (Both sides of the offer remind until it is finished; only the daily limit after day 2 differs.) | Nov 29 2026, asked again Dec 9 2026, described again Dec 10 2026 | "yes wish" (or "no wish" to drop it) |
