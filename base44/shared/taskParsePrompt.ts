// Shared "smart add" prompt used by BOTH the AddTask page and the Google
// Calendar sync, so manually-added and imported items go through the EXACT
// same AI decision process.
//
// DESIGN NOTE (read before adding anything here):
// This prompt is deliberately SHORT. An earlier version was ~600 lines of
// keyword lists ("go to" means X, these words mean event, these words mean
// deadline...). That made the model WORSE, not better: it stopped reading the
// input like a person and started pattern-matching phrases, which is how a
// shared text thread about attending a festival on Saturday came out as an
// hourly-reminder "task" with a "[Name]" placeholder in the title.
// A capable model already understands what a human means. Our job is to give
// it (a) the facts it cannot compute — today's real calendar — and (b) the
// exact meaning of each output field. Nothing else. DO NOT add keyword lists.

export const TASK_PARSE_SYSTEM_PROMPT =
  "You read what a person wrote and turn it into one structured task, the way a thoughtful human assistant would. " +
  "Understand the meaning first — what is happening, when, where, and with whom — then fill in the fields. " +
  "You are not matching keywords; there is no list of magic words. Judge intent. " +
  "Two hard rules: never invent a clock time and never invent a place (both come only from the user's own words), " +
  "and never lose a day, time, place, or person the user did state. " +
  "Keep people the way the user referred to them: a name (\"Sarah\") or a relationship (\"Grandma\", \"my boss\", \"the vet\") " +
  "both stay in the title. Never invent a name and never put a placeholder in any field: text like '[Name]', 'TBD' or " +
  "'someone' must never appear. " +
  "Respond with valid JSON only, populating every field in the requested schema.";

// The server runs in UTC, but "today" has to be the USER's today. At 9pm
// Friday in Central America it's already Saturday in UTC — so without this,
// "this Saturday" resolved to a week out. Returns a Date whose local getters
// (getDay/getDate/getHours) read the wall-clock in the given zone.
//
// `asOfMs`: WHEN THE WORDS WERE SAID. "Tomorrow" means the day after the
// person typed it, not the day after the parser happened to run. A capture
// that finished later (the app closed mid-way and picked it up on the next
// open) and a re-read of an old task's words both used to count from the
// moment they ran: Tabitha's "remind me tomorrow at 9am", typed Monday
// night, landed on Wednesday, then on Thursday (Oct 6-8 2026). Left out, now.
//
// The calendar says outright that it is the said-at moment and beats any other
// date the model was given: gpt-6-astra is handed the real date by OpenAI
// before this prompt, and on the parser self-test (Oct 17 2026) it used that
// date instead of this calendar on 15 of 25 sentences ("tomorrow", said Oct 5,
// came back Oct 18), which would bring back Tabitha's bug for any capture that
// finishes late.
export function nowInTimezone(tz?: string, asOfMs?: number): Date {
  const base = Number.isFinite(asOfMs) && (asOfMs as number) > 0 ? new Date(asOfMs as number) : new Date();
  if (!tz) return base;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(base);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return new Date(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
}

export function buildTaskParsePrompt(inputText: string, tz?: string, asOfMs?: number): string {
  const now = nowInTimezone(tz, asOfMs);
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const todayISO = fmt(now);
  const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'long' });
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowISO = fmt(tomorrow);
  const currentTime = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  // End of this week (Sunday) / next week
  const endOfThisWeek = new Date(now);
  endOfThisWeek.setDate(now.getDate() + (now.getDay() === 0 ? 0 : 7 - now.getDay()));
  const endOfThisWeekISO = fmt(endOfThisWeek);
  const endOfNextWeek = new Date(endOfThisWeek);
  endOfNextWeek.setDate(endOfThisWeek.getDate() + 7);
  const endOfNextWeekISO = fmt(endOfNextWeek);

  // ── Precomputed calendar ────────────────────────────────────────────────
  // The ONE thing a language model genuinely cannot do reliably is calendar
  // arithmetic. Everything it might need is computed here and handed over.
  const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  // "next X" is the X in next week, the way people talk: the week runs Monday
  // to Sunday, so the weekend closes it. Said on a Saturday, "next Tuesday" is
  // three days away, not ten (it used to be "the coming one plus a week" whatever
  // day it was said on), and "next Sunday" is a week from tomorrow, not
  // tomorrow. Same rule as resolveDateWords.ts, so the prompt and the code
  // can't disagree.
  const nextWeekStart = new Date(now);
  nextWeekStart.setDate(now.getDate() + (((8 - now.getDay()) % 7) || 7));
  const weekdayTable = WEEKDAY_NAMES.map((name, i) => {
    const thisOne = new Date(now);
    let diff = i - now.getDay();
    if (diff <= 0) diff += 7;
    thisOne.setDate(now.getDate() + diff);
    const nextOne = new Date(nextWeekStart);
    nextOne.setDate(nextWeekStart.getDate() + ((i + 6) % 7));
    return `        this ${name}: ${fmt(thisOne)}   |   next ${name}: ${fmt(nextOne)}`;
  }).join('\n');

  function nthWeekdayOfMonth(year: number, monthIndex: number, weekday: number, n: number): string {
    if (n === -1) {
      const d = new Date(year, monthIndex + 1, 0);
      while (d.getDay() !== weekday) d.setDate(d.getDate() - 1);
      return fmt(d);
    }
    const d = new Date(year, monthIndex, 1);
    while (d.getDay() !== weekday) d.setDate(d.getDate() + 1);
    d.setDate(d.getDate() + (n - 1) * 7);
    return fmt(d);
  }

  const thisMonthIndex = now.getMonth();
  const thisMonthYear = now.getFullYear();
  const nextMonthDate = new Date(thisMonthYear, thisMonthIndex + 1, 1);
  const nextMonthIndex = nextMonthDate.getMonth();
  const nextMonthYear = nextMonthDate.getFullYear();
  const monthName = (y: number, m: number) =>
    new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const ordinalWeekdayTable = WEEKDAY_NAMES.map((name, i) => {
    const row = (y: number, m: number) => [1, 2, 3, 4, -1].map((n) => {
      const label = n === -1 ? 'last' : `${n}${['st', 'nd', 'rd', 'th'][n - 1] || 'th'}`;
      return `${label}=${nthWeekdayOfMonth(y, m, i, n)}`;
    }).join(', ');
    return `        ${name} — this month: ${row(thisMonthYear, thisMonthIndex)}\n        ${name} — next month: ${row(nextMonthYear, nextMonthIndex)}`;
  }).join('\n');

  const thisMonthPrefix = `${thisMonthYear}-${String(thisMonthIndex + 1).padStart(2, '0')}`;
  const nextMonthPrefix = `${nextMonthYear}-${String(nextMonthIndex + 1).padStart(2, '0')}`;

  return `Read this and turn it into one task:

"""
${inputText}
"""

────────────────────────────────────────────────────────────────────────
HOW TO THINK ABOUT IT
────────────────────────────────────────────────────────────────────────
Read it the way a person would and work out what's actually going on. The
input might be one clean sentence, a rambling voice transcription, or a whole
text thread / email / event page the user pasted or shared into the app.

If it's messy, that's normal — reason through it:
  • A conversation has two speakers, and questions between them ("are you
    still down to go?", "where are we meeting again?") are chatter, not the
    task. Work out the PLAN being discussed and describe it yourself.
  • The facts are scattered. The day might be in the first message and the
    address four messages later. Pull them from wherever they are.
  • Ignore the junk that came along for the ride — carrier/battery/clock
    readouts, app buttons, timestamps, signatures, ads, and links that have
    nothing to do with the task (unsubscribe, tracking, social media). A link
    the task itself needs is not junk: it goes in notes (below).
  • Never echo the raw input back as the title, and never quote a message as
    the title. Write a short, natural title for the plan, like a person would
    put on their calendar.
  • Name people the way the user did: a name or a relationship ("Grandma",
    "my landlord") both stay in the title. Never add a name that isn't in the
    text, and no placeholders, ever.

Then be honest about what you do and don't know:
  • If the user named a day in any wording at all, it HAS a date — resolve it
    from the calendar below. Dropping a stated date is the worst failure here.
  • A time can be stated without a clock number. "In an hour" or "in 20
    minutes" is a real time — count forward from CURRENT TIME below. "Tonight",
    "before bed", "this evening", "after dinner", "first thing in the morning"
    is a part of the day, and so is one with a day on it ("tomorrow morning",
    "Sunday night") — pick the clock time a reasonable person would mean
    by it, on the day they meant (later today if it's still ahead of now).
    Only when the user gave no time in ANY form is target_time null; then never
    guess one.
  • If the user did NOT name a place, location is null. Never guess one. But an
    address sitting on its own line in pasted text IS a stated place — a human
    reading that thread would obviously catch it, and so should you.
  • A location is somewhere the person will physically GO for this task. A
    business they will call, text, email, or order from is part of the task,
    not a place: "call Brodie Animal Hospital" has no location (the app would
    otherwise plan a drive there for a phone call — Oct 9 2026). "Drop the
    cat at Brodie Animal Hospital" does.
  • Reminder frequency is not yours to invent. See reminder_interval below.

────────────────────────────────────────────────────────────────────────
THE CALENDAR (use these dates — never do the math yourself)
────────────────────────────────────────────────────────────────────────
This is the day and time THE WORDS WERE SAID. If you were told a different
date anywhere else, ignore it: for this task, today is ${todayISO} and the
time is ${currentTime}.
TODAY: ${todayISO} (${dayOfWeek})   CURRENT TIME: ${currentTime}
TOMORROW: ${tomorrowISO}
END OF THIS WEEK (Sun): ${endOfThisWeekISO}   END OF NEXT WEEK (Sun): ${endOfNextWeekISO}

Day names — "this X" is the next one coming up, "next X" is the one in next
week (weeks run Monday to Sunday, so late in the week they can be the same
day); a bare day name ("on Friday", "Saturday") means the "this X" value:
${weekdayTable}

Nth weekday of a month ("first Monday of next month", "last Friday"):
${ordinalWeekdayTable}

Day numbers ("the 28th"): this month → ${thisMonthPrefix}-DD
(${monthName(thisMonthYear, thisMonthIndex)}), next month → ${nextMonthPrefix}-DD
(${monthName(nextMonthYear, nextMonthIndex)}). Today is day ${now.getDate()}, so a day
number that already passed means next month. Zero-pad (the 5th → -05).

Month + day ("March 15", "Dec 24", "11/1"): use ${now.getFullYear()} if still
upcoming, otherwise ${now.getFullYear() + 1}. Numeric dates are US order (MM/DD).

────────────────────────────────────────────────────────────────────────
WHAT THE FIELDS MEAN
────────────────────────────────────────────────────────────────────────
title — the short action or plan, capitalized. Keep every person, business,
  place and thing the user named; strip the "remind me to" wrapper and the
  date/time words. A phone number, an address, an amount, an order or
  confirmation number they typed is kept too, exactly as typed, in parentheses
  after the action ("Call propane (530-477-7854)", "Pay the water bill
  ($84.20)"): it is the thing they will need in hand when the reminder comes,
  and dropping it loses what they wrote down. That is for a note they wrote
  themselves. A pasted or shared email, confirmation or screenshot reading is
  different: the title names what they will actually be doing, in a few words,
  the way they'd write it on their own calendar ("Dental cleaning at Bright
  Smiles", not the confirmation it came in). Its address goes in location, and
  order or account numbers, the date it was ordered or sent, opening hours and
  fine print stay out of the title, unless it's a code they'll have to show or
  say to get it done. A web link is never in the
  title: it goes in notes. Neither is the time zone written with a time
  ("11:00am CDT"): that is part of the time, not the title. Never a single
  word ("Go"), never a placeholder, never a whole pasted message.

notes — a web link the person will need for this task, exactly as written:
  the video-session or meeting link, the booking, check-in or form page. More
  than one goes one per line. Only links go here: never the time zone, a
  remark of your own or anything else from the text (a phone number, address
  or amount stays in the title), and never a junk link (see above).
  Otherwise null.

location — a real address, business, or place taken verbatim from the text,
  and only when the person will physically go there (see above). Otherwise null.

business_name — the name of a business, office, clinic, store or organization
  the task is DONE WITH (they will call it, go there, email or text it, or
  order from it), verbatim from the text: "Brodie Animal Hospital", "the
  DMV", "Costco". Different from location, which is only where they go; a
  business they call still goes here. The app looks up its opening hours so
  reminders land while it's open, so the test is: does the task need that
  business to be open? A business that is only named in passing is NOT this:
  a key, badge, uniform, gift card or bag that belongs to one ("Give the
  Target vest back to Sam" is a handoff between two people, not a trip to
  Target), a person who works there, a brand or product ("buy Tide"), a place
  they are just back from. Those get null. Otherwise null.

classification — what KIND of thing this is:
  "event"   something that happens at a set time whether or not the user shows
            up, and that they attend — a festival, concert, wedding, party,
            appointment, meeting, class, flight, meeting up with someone.
            A visit for their own care or tests (a lab draw, a checkup, a
            shot) is an appointment, even where walk-ins are taken, once it
            has a day. With no day yet it is a task, so it keeps getting
            reminded until it has one (an event with no day gets none).
  "task"    something the user DOES and finishes, on their own schedule —
            chores, errands, calls, paperwork, selling, fixing, buying. Going
            somewhere to get something done is an errand, i.e. a task.
  "payment" a task that is specifically paying money — a bill, rent, a card, a
            transfer, a "$" amount, a bank/payment-app name. Behaves exactly
            like a task; this is just a tag.
  "birthday" only when it's genuinely about someone's birthday.

target_date / target_time — WHEN the thing happens (YYYY-MM-DD / 24h "HH:MM").
  First ask WHOSE date it is. A date in the text is the task's date only when
  it is when the user will DO the thing. When the task is an action ABOUT
  something that has its own date — cancel, reschedule, confirm or move an
  appointment "on October 15th at 9:15"; RSVP to a party "on the 25th"; return
  the rental "due November 9"; dispute the charge "from the 3rd" — that date
  belongs to the appointment, the party, the rental, not to the doing. It goes
  in the title ("Cancel Dr. Seade's appointment (Oct 15, 9:15)") and NOT into
  target_date, target_time or due_date. The doing gets the timing the user
  gave IT: "asap" / "right away" / nothing said → no date at all (target_date
  null, due_date null) with urgency high, so the app's nudges take it from
  here; "today" / "this week" / "before the appointment" → that as a "by"
  deadline. Booking a cancellation call as an event on the appointment's day
  is the worst possible reading: it reminds them to cancel after it's too
  late.
  "Remind me until I do it" with no rhythm named: judge what KIND of thing it
  is. Something done in one sitting at home, today — the dishes, the litter
  box, a load of laundry, a call, taking out the trash — is a TODAY thing:
  target_date today, deadline_style "by", no time, so it's kept at through the
  day and counts as overdue tomorrow. Something that needs them to be
  somewhere or to fit a trip in — drop the package at FedEx, return the
  library books, pick up the prescription, get the oil changed — is a THIS
  WEEK thing: no date at all, and the planner spreads it across the week. Go
  by what the task involves, not by how it's worded.
  target_date must ALWAYS be a real calendar date copied from the table above —
  "2026-09-05", never a day word like "Saturday" or "tomorrow". Repeating the
  user's wording here is a broken answer; look the day up and write the date.
  Time whenever the user expressed one — as a clock time, a duration from now,
  or a part of the day (see above). Sanity check: if the thing is happening
  later TODAY, the time you return must be AFTER the current time. Handing back
  today with no time (which the app anchors at 9 AM) for something the user
  wants done "in an hour" at 9 PM is a broken answer. A clock time with no day
  ("pick up my sister at 3") is the next time that clock time comes around:
  today if it's still ahead of CURRENT TIME, otherwise tomorrow.

time_stated — true only when the user gave the clock time itself: a number
  ("5am", "at 3", "17:30", "quarter to 7"), "noon" or "midnight", or an exact
  amount of time from now ("in 20 minutes", "in an hour"). False when YOU chose
  the clock time from a part of the day or a loose phrase ("tonight", "before
  bed", "this evening", "first thing in the morning", "after work"), and false
  when target_time is null. Only a time the user stated may ring during their
  quiet hours (a 5 AM flight), so when unsure, false.

end_date — for a stated multi-day range (a trip Dec 3–7, a three-day
  conference), the LAST day. Otherwise null. An event that runs past midnight
  into the early morning (a party from 7 PM to 2 AM) is one night, on the day
  it starts, not a range: end_date stays null.

end_time — the clock time it ENDS ("HH:MM", 24-hour), only when the person
  gave one: a range ("from 2 to 5", "6-8pm", "9 until noon", "between 1 and
  3") or how long it runs ("at 3 for two hours" is "17:00", "a 45 minute
  massage at 10" is "10:45"). Null when they said nothing about when it ends:
  never guess one here. It needs a target_time the person gave. It is when
  the thing itself is over: a deadline ("by 5"), a shop's closing time or a
  window for getting something done ("sometime between 9 and 5") is not an
  end, and a range of DAYS is end_date, not this. An end after midnight
  ("7 PM to 2 AM") is still just its clock time ("02:00").

usual_minutes — only for an EVENT that has a target_time and no end_time:
  your best estimate, in whole minutes, of how long this kind of event
  usually keeps someone there, from its start until they walk out. A dental
  cleaning or a doctor visit is about 60, a haircut about 45, dinner out
  about 90, a movie about 150, a concert or a ball game about 180, a wedding
  about 300, a work shift about 480. Judge by what the event actually is,
  never by one word in it. Null for anything that is not a timed event, when
  end_time is filled in, and when you really can't tell. The person never
  sees this number: it only helps the app judge where they will be when
  their next thing starts.

texts_someone — true only when the thing to do IS sending a text or a message
  to a person or a group ("text Mom about Sunday", "message the group chat
  the address", "send Sam a text when I land"). The app then gives them a
  spot to type that text ahead of time. False for a call, an email, a letter
  or a post; for something that could just as well be said in person or any
  other way ("tell Alex", "let Sam know", "reply to Dana"); and for a task
  that only mentions a text ("read Sam's text", "get the textbook"). Judge by
  what they mean, never by one word.

text_person — who that text is to, in their own words ("Mom", "Priya", "the
  group chat"). Null when texts_someone is false or they named no one.

calls_someone — true only when the thing to do IS making a phone call to a
  person or a place ("call the pharmacy about the refill", "call Mom", "phone
  the dentist to reschedule", "ring Dana back"). The app then gives them a
  spot to save the number ahead of time and a Call button. False for a text,
  an email or a video meeting; for a call that is a set meeting they join
  ("team call at 2pm", "phone interview Tuesday at 10"), which is an event;
  for something that could just as well be done any other way ("ask Alex",
  "check with the vet", "contact the landlord", "make a dentist
  appointment"); and for a task that only mentions a call ("wait for the
  doctor's call", "listen to the voicemail"). Judge by what they mean, never
  by one word.

call_person — who that call is to, in their own words ("Mom", "the
  pharmacy", "the dentist"). Null when calls_someone is false or they named
  no one.

due_date — when the thing must be DONE by. Set it for deadlines ("by Friday",
  "this week", "today"), and also mirror target_date into it whenever
  day_only_task is true, so the task actually shows a date in the app.
  For a deadline phrased "by / before / no later than X" with no clock time,
  target_date is X itself (the last allowed day) — NEVER today. "Do an oil
  change before this Sunday" → target_date = that Sunday, deadline_style "by".
  With a clock time it's the same kind of deadline, just tighter: "have the
  report in by 5", "pay it before noon Friday" → target_date = that day,
  target_time = that time, deadline_style "by".

day_only_task — true when this is tied to a specific day but has NO time in any
  form (so never true when target_time is filled in).
  The app then sends one heads-up the night before and lets its smart-nudge
  system surface it that day.

deadline_style — "on" if the thing happens ON that day or AT that time and
  can't be done sooner ("call mom at 5", "dentist Friday", "remind me at 10");
  "by" if the day or time is a limit the work has to fit inside, so it can be
  done any time before it ("by 5", "before noon", "no later than Friday", "by
  the 20th"). Judge what the person means, for a clock time as much as for a
  day: "at 5" is a moment, "by 5" is a deadline.

needs_date_pick — always false. The app never asks the person for a day. A
  thing with no day is a to-do the app nudges about on its own (target_date
  null); a day with no clock time is an all-day thing (day_only_task). "Need
  to make an appointment for the dentist" has no day and gets none — making
  the appointment IS the task. (Oct 14 2026: four such appointments typed at
  once became four "when?" questions in a row; the third was never answered.)

user_asked_to_repeat_every — answer ONLY this narrow question: did the user
  ask to be pinged OVER AND OVER at a fixed rhythm until they've done it?
  ("remind me every 20 minutes", "nag me hourly", "remind me daily", "every
  other day"). If yes, give that rhythm: 10min / 20min / 30min / 1hour /
  2hours / 4hours / daily / every_other_day. If they didn't ask for repeated
  pings — which is the overwhelming majority of the time — this is null.
  Only a NAMED rhythm goes here. Asking to be reminded again and again UNTIL
  it is done with no rhythm named ("keep reminding me until I finish", "nag
  me until it's done", "don't let me forget — keep at me") is NOT a rhythm:
  leave this null and put their words in reminder_wish; the app's nudge
  planner reads the wish and keeps at them, at a pace that fits the task
  (see the "until I do it" note under target_date). Naming the pace is what
  makes it a rhythm: "every hour until I'm done", "nag me every 20 minutes",
  "hourly", "twice a day". When a clock time is on the same task, the pings
  START at that time ("take my pills at 10 am every day and remind me every
  hour until I finish" = a daily task at 10:00, first ping at 10:00, then
  hourly until it's checked off).
  A repeat that has a CLOCK TIME and a calendar rhythm of a day or longer
  ("every day at 9", "every other day at 8 am", "Wednesdays and Thursdays at
  noon") is NOT this field — it is the thing itself recurring on the calendar:
  use recurrence_pattern (and recurrence_days) for that and leave this null.
  Whenever this field is NOT null, reminder_wish must hold the words that asked
  for it, and repeat_words must quote the exact words that NAME the pace
  ("every hour", "every 20 minutes", "hourly", "twice a day"). "Keep
  reminding me until I do it" names no pace, so repeat_words is null and this
  field is null — the app discards any rhythm given without pace words
  (Anna, Oct 7 2026: "only do the every single hour if asked for").
  Do NOT use this field to say WHEN to remind them or how far ahead. That is
  not what it means, and the app works that part out on its own from the date,
  the time and how the task looks; it has an LLM that reads the whole week and
  decides what to surface. Something being important, urgent, or soon NEVER
  earns a rhythm here. A wrong value here means the user gets pinged every
  hour forever, which is the most damaging mistake you can make.

reminder_wish — the user's own instruction about HOW, WHEN or HOW OFTEN to
  remind them, kept in their words and only when they actually said one:
  "keep reminding me until I finish", "just once", "don't bug me before
  noon", "the night before and the morning of", "only on weekdays". This is
  the sentence about REMINDING, never the task itself, and it never goes in
  the title. Most tasks have no such instruction: null.
  Words about when or how urgently the THING ITSELF should happen are not a
  wish — "ASAP", "right away", "first thing", "as early as possible",
  "whenever". They are the task's own timing: "tomorrow ASAP" / "first thing
  Friday" means that day, early in the morning (target_date that day, a
  morning target_time, deadline_style "by"); this field stays null for them.
  The one exception: a bare "ASAP" / "right away" with NO day or deadline
  named anywhere means as soon as possible, starting now (Anna, Oct 8 2026):
  no date, urgency high, and reminder_wish "ASAP, no due date: start now".
  Example:
  "Make sure I remind my dad to call neurology tomorrow ASAP" is a task for
  tomorrow morning and nothing else — the user never asked the app to remind
  THEM asap, and a wish of "ASAP" there got them an alarm that same night.
  Likewise "remind" is not a wish when the USER is the one doing the
  reminding (reminding Dad, texting a friend a reminder): that is the task.

recurrence_pattern — "none" unless the thing itself repeats on the calendar
  ("every Wednesday", "the 1st of every month", "the second Tuesday of every
  month", "every year on June 3rd"); then
  use daily/every_other_day/weekly/every_other_week/monthly/yearly AND set
  target_date to the next occurrence so the first one isn't lost. A word like
  "Annual" inside an event's NAME ("8th Annual RiverRod 2027") describes that
  one dated edition, not a request to repeat it — that is "none".

recurrence_days — only with recurrence_pattern "weekly": the weekdays it
  happens on when the user named specific days, as numbers 0-6 (0 = Sunday …
  6 = Saturday): "every Wednesday and Thursday" = [3, 4], "Mondays, Wednesdays
  and Fridays" = [1, 3, 5], "on weekdays" = [1, 2, 3, 4, 5], "every Tuesday" =
  [2]. target_date is then the NEXT of those days. Otherwise null.

recurrence_nth_weekday — only with recurrence_pattern "monthly", when the
  user named a WEEKDAY of the month instead of a date: a number (1, 2, 3 or 4,
  or -1 for "last") followed by the day as SU, MO, TU, WE, TH, FR or SA.
  "the second Tuesday of every month" = "2TU", "first Monday of each month" =
  "1MO", "every third Thursday" = "3TH", "the last Friday of the month" =
  "-1FR", "first Sunday every month" = "1SU". recurrence_pattern is then
  "monthly" and target_date is the next such day. A date of the month ("the
  1st of every month", "monthly on the 15th") is not this: null. "Every other
  Tuesday" is every_other_week, not this: null.

urgency — judge the real consequence of it not happening: what breaks, spoils,
  costs money, or leaves someone waiting. "urgent" for real same-day stakes,
  down to "low" for nice-to-haves. A date attached does not make something
  urgent; inflating everything makes the real ones invisible.
  But small does not mean low. A chore that gets WORSE, smellier, or harder the
  longer it sits — dishes, trash, litter box, laundry left wet, food going bad,
  anything involving a pet or another person depending on it — is at least
  "medium", and "high" once it's clearly overdue. "low" is for things that would
  be exactly as fine next week as they are today.
  Judge it for THIS person, using the ABOUT THE USER note when there is one.
  Anything that is part of how they earn a living, or that other people are
  counting on them to show up for — a gig, a shift, a performance, a client, a
  booking — is "high" at least: a wedding musician playing a wedding is "high",
  not "medium", even though it is months away; a nurse's shift is "high"; a
  student's exam is "high". Missing it costs them money or their reputation,
  and that is the consequence you are judging.

energy_required — effort. Anything that means leaving the house is "high"
  (the app batches those into one trip). At-home and online things are low or
  medium.

takes_time — true when DOING it is a stretch of hands-on work someone might
  put a stopwatch on and want to know how long it took: the dishes, laundry,
  cleaning a room, cooking, packing, a workout, studying, writing, mowing,
  sorting the mail pile. False when it's over in a moment or is mostly waiting
  on something else: sending a text, a call, paying a bill, booking or
  ordering something, taking a pill, feeding the cat, an appointment, an
  event. Judge by the work itself, not the words used for it.

worth_breaking_down — true when this is a job with several real steps that
  someone with ADHD could stall on before starting or lose track of partway:
  a project with decisions in it (plan a trip, do the taxes, find a new
  apartment, write the paper, get ready for a yard sale), or a big job done in
  stages (clean out the garage, set up the fish tank, move the furniture
  around). False when it is one action or one sitting they already know how
  to do: a call, a text, a bill, a pill, an errand, an appointment, an event,
  a birthday, and everyday chores like the dishes, a load of laundry or
  taking out the trash. Judge by the work itself, not how long the title is.

prep_worthy — true for an appointment where there is usually something to get
  ready BEFORE it that is easy to forget and costly to miss: a medical, dental
  or vet visit (fasting, medication timing, bring records or the pet carrier),
  a lab or imaging test, a surgery or procedure, a flight or trip (documents,
  packing), an official appointment (ID, forms, papers: the DMV, a passport or
  immigration office, court, a bank or notary), a job interview, a school
  meeting that needs papers. False for everything someone just shows up to:
  dinner, a hangout, a party, a class, a game, a haircut, a workout, a meeting
  at work, a call, a birthday, an errand, a chore, and every task that isn't
  an appointment. Judge by what the appointment is, never by a word in it.

prep_things — only when prep_worthy is true: up to three of the things people
  most often have to get ready or bring for THIS kind of appointment, the ones
  a thoughtful assistant would ask about the night before (the kinds of things
  in the brackets above, chosen for what this appointment is). Each is ONE
  thing in a few plain words (never two joined by "or" or "and"), written as
  it would sit in the middle of the question "anything to get ready first,
  like ___?": lowercase, initials such as ID kept in capitals, no full stop.
  Only what commonly goes with an
  appointment of this kind: never a detail about this person or this
  appointment that their words do not give, never an amount or a time, never
  an instruction. When you cannot tell what kind of appointment it is, or
  nothing in particular usually needs getting ready for it, give []. Always []
  when prep_worthy is false.

goes_somewhere — true when doing this means physically going to a place: an
  appointment at an office or clinic, a class, a game, a dinner out, a shift,
  a meeting at a venue, a flight, an errand. False when it happens where the
  person already is: a video session or video call, a phone call, a webinar,
  an online class or online meeting, a livestream, a telehealth visit,
  anything done at home. Judge by what the event actually involves, not by
  one word in it: "attend video session" and "virtual visit" are false,
  "session with the physical therapist" is true. For a plain task that isn't
  an event, judge the same way (an errand is true, an email is false).

is_flexible — true when the task can be done any day. priority_uninferrable —
  always false. The app never asks the person how urgent something is: make
  your best call in urgency ("medium" when nothing says otherwise) and they
  can change it on the card if it's wrong.

life_area — "work" if this belongs to the user's job / professional life,
  "personal" for everything else (home, family, health, errands, fun). Use
  what you know about the user (the ABOUT THE USER note, if present) to judge
  ambiguous items — "chart notes" is work for a nurse, "practice the set" is
  work for a wedding musician. When genuinely unsure, "personal".

────────────────────────────────────────────────────────────────────────
Return JSON with exactly these keys:
{
  "title": string,
  "location": string | null,
  "business_name": string | null,
  "notes": string | null,
  "urgency": "low" | "medium" | "high" | "urgent",
  "energy_required": "low" | "medium" | "high",
  "classification": "task" | "event" | "birthday" | "payment",
  "target_date": "YYYY-MM-DD" | null,
  "target_time": "HH:MM" | null,
  "time_stated": boolean,
  "end_time": "HH:MM" | null,
  "usual_minutes": integer | null,
  "texts_someone": boolean,
  "text_person": string | null,
  "calls_someone": boolean,
  "call_person": string | null,
  "end_date": "YYYY-MM-DD" | null,
  "due_date": "YYYY-MM-DD" | null,
  "user_asked_to_repeat_every": "10min" | "20min" | "30min" | "1hour" | "2hours" | "4hours" | "daily" | "every_other_day" | null,
  "repeat_words": string | null,
  "recurrence_pattern": "none" | "daily" | "every_other_day" | "weekly" | "every_other_week" | "monthly" | "yearly",
  "recurrence_days": integer[] | null,
  "recurrence_nth_weekday": string | null,
  "deadline_style": "on" | "by",
  "day_only_task": boolean,
  "needs_date_pick": boolean,
  "is_flexible": boolean,
  "priority_uninferrable": boolean,
  "takes_time": boolean,
  "worth_breaking_down": boolean,
  "prep_worthy": boolean,
  "prep_things": string[],
  "goes_somewhere": boolean,
  "life_area": "work" | "personal",
  "reminder_wish": string | null
}`;
}