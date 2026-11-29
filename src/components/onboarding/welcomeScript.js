import { phoneOs } from '@/lib/phonePlatform';

// The first-run questions, as data. Each beat is one line; a beat with `input`
// waits for the user before moving on; a beat with `skip` is left out when it
// returns true. Keeping the script separate from the flow component means the
// copy can be reworded without touching logic.
//
// HOW IT SHOWS (since Nov 15 2026, WelcomeChat.jsx): as cards, not a typed-out
// chat. A beat with `input` (or `final`) is one card: the sentence that asks
// is the bold question, anything before it in the same line sits above in
// small type and anything after it below (cardParts). A beat with no `input`
// has no card of its own: its line is small print at the top of the next
// card. So when wording a line, put the question in its own sentence.
//
// Voice: the first line is the ONE place the builder introduces herself — after
// that it's the app talking to the user, so everything below stays in the app's
// voice ("this app", "we") and never says "I'm Anna" again.
//
// Shape: the whole first sitting is one permission, a name, one task, one time,
// any more tasks they want (from Nov 29 2026), then the alert-style question —
// under a minute. (The permission was fourth
// until Nov 22 2026; see the notifications beat.) It used to open with a bio
// and a Places explainer before the first task, and most new people left
// inside four minutes with nothing set up that could reach them.
// The about-you question is NOT in the first sitting any more (Anna, Nov 4
// 2026: "Make about me on second open"): it comes on the second open
// (CatchUpDialog, ABOUT_NOW scripts in catchUpScript.js), and someone who
// skips it there or never opens the app a second time gets one push about it
// (cronDailyTips). Nov 1 – Nov 4 2026 it was the last beat here, optional;
// Sep 29 – Nov 1 2026 it waited for the first checked-off task instead, and
// almost nobody got it: 3 of 16 new accounts. Someone on night shifts had
// nowhere to say so, and kept quiet hours of 10 PM to 8 AM — silent through
// their shift, ringing while they sleep (Anna, Nov 1 2026: "someone with a
// night shift would have nowhere to put that").
// Did they already say when, inside the task itself? "call the dentist at 3",
// "dentist tomorrow", "pay rent friday", "in 20 minutes" — then "when should
// it remind you?" is a question they just answered, so it isn't asked; the
// parser reads the time out of their words the same as it does on Home. Only
// plain time words count — a bare number ("pick up 3 things") is not a time.
export function saysWhen(text) {
  const t = String(text || '').toLowerCase();
  return /\b\d{1,2}(:\d{2})?\s*(am|pm|a\.m\.|p\.m\.)\b/.test(t)
    || /\bat\s+\d{1,2}(:\d{2})?\b/.test(t)
    || /\b(today|tonight|tomorrow|tmrw|this (morning|afternoon|evening|weekend)|next week|noon|midnight)\b/.test(t)
    || /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|tues|wed|thu|thurs|fri|sat|sun)\b/.test(t)
    || /\bin\s+(a|an|\d+)\s*(min|mins|minute|minutes|hour|hours|hr|hrs|day|days|week|weeks)\b/.test(t)
    || /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}\b/.test(t)
    || /\b\d{1,2}\/\d{1,2}\b/.test(t);
}

const SCRIPT = [
  {
    text: () => "Hey, welcome to ADHDone. Built by Anna, who got tired of missing doctor's appointments and of apps that don't work.",
  },
  {
    // THE NOTIFICATIONS QUESTION, FIRST (Anna, Nov 22 2026: "Move the
    // notifications"). Until then it was the fourth card, after the name, the
    // first task and its time, "at the one moment it makes sense". But a phone
    // is only linked for reminders once this is answered, and of the last 12
    // new accounts 3 left before ever reaching it (one after 44 seconds, on the
    // name card): nothing could reach them again. Asked first, anyone who sees
    // even one card has been asked. Its "Not now" is the app's own button, so
    // a no here doesn't use up the phone's one real permission question.
    // The words are the ones Anna settled on Nov 15 2026 ("Android will ask
    // for notification permission or something shorter"; before that the line
    // was "So it can reach you, Android's about to ask if ADHDone can send
    // notifications"). In a script that still asks it after a time was
    // picked, it says the time first. Only in the phone app; the browser has
    // nothing to ask (WelcomeChat waits a moment for the phone's bridge before
    // deciding it is a browser).
    text: (name, handle, about, task, when) =>
      task
        ? `${when ? `Set for ${when}. ` : ''}${phoneOs({ capital: true })} will ask to allow notifications.`
        : `${phoneOs({ capital: true })} will ask to allow notifications.`,
    input: 'notify',
  },
  {
    // Anna, Nov 15 2026 (the cards' wording, as few words as get the point
    // across): "what can we call you" for "First things first: what should
    // we call you?".
    text: () => "What can we call you? You can change this any time in Settings.",
    input: 'name',
    // The one question that used to have no way past it. Nov 11 2026 a new
    // account left 14 seconds in, right as this question finished appearing
    // (another did the same Oct 4); Anna, Nov 12 2026: "I guess we can skip
    // the name". Skip moves straight on to the first task; lines that would
    // say their name go without it (`ctx.named`).
    skippable: true,
  },
  {
    // The first win comes right after the name. One real thing on the list
    // inside the first minute, before a bio or a tour — so there is a reminder
    // to arrive, and a reason to come back. (The about-you question comes on
    // the second open, CatchUpDialog. The notifications question came after
    // this until Nov 22 2026; it is the first card now, so the phone is
    // already linked when this task goes in.)
    // (The @handle line that used to sit here promised sharing with friends,
    // which the app doesn't have; Anna, Oct 27 2026: no advertising what isn't there.)
    // It asks for something they can do today, so their first real reminder can
    // land on something they can check off. After 9 PM it says tomorrow. The
    // "When should it remind you?" buttons are In 30 minutes, then Later today
    // (In an hour from 7 PM), then Tomorrow at 9 (Anna, Nov 8 2026), so
    // someone who means tomorrow can still pick it (Anna, Nov 2 2026, after
    // Connie and Caterina's first reminders were both the next morning).
    text: (name, handle, about, task, when, notify, ctx) => `${ctx?.named === false ? '' : `Nice to meet you, ${name}! `}What's one thing you keep forgetting that you could knock out ${new Date().getHours() >= 21 ? 'tomorrow' : 'today'}? Type it in and it's on your list.`,
    input: 'task',
  },
  {
    // Three taps, no typing. Skipped when they skipped the task, and when the
    // task already says when (Anna, Oct 13 2026: "it already has a time" as a
    // button made no sense — the app can tell, so it doesn't ask).
    text: () => "When should it remind you?",
    input: 'when',
    skip: (name, handle, about, task) => !task || saysWhen(task),
  },
  {
    // MORE THAN ONE (Anna, Nov 29 2026: "Yes, we can ask for more than one
    // task"). After the first task and its time, a box for anything else on
    // their mind, as many as they like, then Done. Each one goes in the same
    // way as typing it on Home (WelcomeChat, addMore). Not asked when they
    // skipped the first task: there is nothing to add "else" to.
    text: (name, handle, about, task, when) => `${when ? `Set for ${when}. ` : ''}Anything else on your mind? Add as many as you want.`,
    input: 'more',
    skip: (name, handle, about, task) => !task,
  },
  {
    // The closing line. Nothing that reaches them comes after this; the
    // about-you question waits for the second open.
    text: (name, handle, about, task, when, notify) =>
      notify === 'declined'
        ? "Reminders can't reach you without notifications. Turn them on anytime at the top of Home."
        : task
          ? `You're set. ${when ? `First reminder: ${when}.` : "It'll remind you when it's time."}`
          : "You're set. Add a task from Home anytime.",
    final: true,
  },
];

// Picking the first run back up. Someone who gave their name and then closed
// the app (Anna, Nov 4 2026, halfway through on the iPhone, closed it for an
// update: "if somebody doesn't complete the whole thing, it needs to come
// back") used to count as done, because having a name looked like having
// finished. Now the chat returns on the next open at the beat they left:
// a one-line "welcome back", then the notifications question (unless already
// answered on this account), the task (unless one is already on their list),
// its time, and the closing line. Nothing already answered is asked twice.
export function resumeScript({ hasTask = false, notifyAnswered = false } = {}) {
  // By what each beat is, not by where it sits in SCRIPT: the notifications
  // question (first, as in the first run, and stepped over once answered),
  // the task, its time, the closing line. The name is never asked again here.
  const pick = (test) => SCRIPT.find(test);
  const rest = [
    pick((b) => b.input === 'notify'),
    pick((b) => b.input === 'task'),
    pick((b) => b.input === 'when'),
    pick((b) => b.input === 'more'),
    pick((b) => b.final),
  ].map((beat) => {
    if (beat.input === 'task') {
      return {
        ...beat,
        text: () => `What's one thing you keep forgetting that you could knock out ${new Date().getHours() >= 21 ? 'tomorrow' : 'today'}? Type it in and it's on your list.`,
        skip: () => hasTask,
      };
    }
    if (beat.input === 'notify') {
      return { ...beat, skip: () => notifyAnswered };
    }
    if (beat.final && hasTask) {
      // Their first task went in last time; this sitting didn't add one.
      return {
        ...beat,
        text: () => "You're set — your first task is already on your list.",
      };
    }
    return beat;
  });
  return [
    { text: (name, handle, about, task, when, notify, ctx) => `Welcome back${ctx?.named === false ? '' : `, ${name}`}! Let's pick up where we left off.` },
    ...rest,
  ];
}

export default SCRIPT;
