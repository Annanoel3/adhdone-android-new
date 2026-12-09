// Free check of "an unanswered alarm stops holding its task once they or
// their phone have been heard from" (no model call, no network). Run:
// NO_COLOR=1 deno run docs/smart-reminders/liveAlarm.test.ts
// or: node --experimental-strip-types docs/smart-reminders/liveAlarm.test.ts
import { alarmStillUp, latestOf, HEARD_AFTER_MS, LIVE_ALARM_WINDOW_MS } from '../../base44/shared/liveAlarm.ts';

let fails = 0;
let passes = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) passes++; else { fails++; console.log(`FAIL ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`); }
};
const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const T = Date.UTC(2026, 2, 10, 18, 0, 0); // when the alarm went out
const up = (o: any) => alarmStillUp({ rangAts: [T], nowMs: T + 2 * HOUR, seenAt: NaN, choiceAt: NaN, heardAts: [], ...o });

// The numbers the rule runs on.
eq('an alarm holds for a day at most', LIVE_ALARM_WINDOW_MS, 24 * HOUR);
eq('a sign counts from 5 minutes after the alarm', HEARD_AFTER_MS, 5 * MIN);

// As before Dec 8 2026.
eq('no ringing reminder went out: nothing is up', up({ rangAts: [] }), false);
eq('one rang and nothing since: still up', up({}), true);
eq('still up a minute after it rang', up({ nowMs: T + MIN }), true);
eq('still up 23 hours later with nothing since', up({ nowMs: T + 23 * HOUR }), true);
eq('a day old: gone', up({ nowMs: T + 24 * HOUR }), false);
eq('older than a day: gone', up({ nowMs: T + 30 * HOUR }), false);
eq('they opened the app after it rang: gone', up({ seenAt: T + 10 * MIN }), false);
eq('they opened the app the moment it went out: gone', up({ seenAt: T }), false);
eq('they last opened the app before it rang: still up', up({ seenAt: T - HOUR }), true);
eq('the phone reported its answer: gone', up({ choiceAt: T + 20 * 1000 }), false);
eq('the answer on file is from before it rang: still up', up({ choiceAt: T - HOUR }), true);

// The rule added Dec 8 2026: heard from since.
eq('another alarm answered an hour later: gone', up({ heardAts: [T + HOUR] }), false);
eq('heard from exactly 5 minutes later: gone', up({ heardAts: [T + 5 * MIN] }), false);
eq('heard from 4 minutes later: too close to say, still up', up({ heardAts: [T + 4 * MIN] }), true);
eq('heard from in the same minute: still up', up({ heardAts: [T + 30 * 1000] }), true);
eq('last heard from before it rang: still up', up({ heardAts: [T - 10 * MIN] }), true);
eq('the latest sign is the one that counts', up({ heardAts: [T - HOUR, T + HOUR] }), false);
eq('junk in the list is ignored', up({ heardAts: [NaN, undefined, null, 'x', T + HOUR] as any }), false);
eq('only junk in the list: still up', up({ heardAts: [NaN, undefined, null] as any }), true);
eq('no list at all: still up', alarmStillUp({ rangAts: [T], nowMs: T + 2 * HOUR, seenAt: NaN, choiceAt: NaN }), true);

// Several ringing reminders about the same task.
eq('an older one cleared, a newer one not: still up', alarmStillUp({ rangAts: [T, T + 3 * HOUR], nowMs: T + 4 * HOUR, seenAt: NaN, choiceAt: NaN, heardAts: [T + HOUR] }), true);
eq('both cleared by a later sign: gone', alarmStillUp({ rangAts: [T, T + 3 * HOUR], nowMs: T + 5 * HOUR, seenAt: NaN, choiceAt: NaN, heardAts: [T + 4 * HOUR] }), false);
eq('times that are not numbers hold nothing', alarmStillUp({ rangAts: [NaN, undefined, 'x'] as any, nowMs: T, seenAt: NaN, choiceAt: NaN }), false);
eq('nothing passed in', alarmStillUp(null as any), false);
eq('no clock', alarmStillUp({ rangAts: [T], nowMs: NaN, seenAt: NaN, choiceAt: NaN }), false);

// The days it was found on (Anna's phone account, times in UTC; she is 6 hours behind).
{
  const appOpened = Date.UTC(2026, 11, 3, 12, 30);          // Dec 3, 6:30 AM: the last app open before the trip
  const rang = Date.UTC(2026, 11, 8, 4, 59, 20);            // Dec 7, 10:59 PM: heart pill alarm, never answered
  const otherAnswer = Date.UTC(2026, 11, 8, 14, 0, 37);     // Dec 8, 8:00 AM: she answers another alarm
  const laterAnswer = Date.UTC(2026, 11, 8, 17, 59, 56);    // Dec 8, 11:59 AM: Later on a vitamins alarm
  const pick = Date.UTC(2026, 11, 8, 16, 39, 19);           // Dec 8, 10:39 AM: the planner's first heart pill pick
  eq('Dec 8, as it ran: the old alarm holds the 10:39 AM pick', alarmStillUp({ rangAts: [rang], nowMs: pick, seenAt: appOpened, choiceAt: NaN, heardAts: [] }), true);
  eq('Dec 8, now: she answered another alarm at 8, so it goes', alarmStillUp({ rangAts: [rang], nowMs: pick, seenAt: appOpened, choiceAt: NaN, heardAts: [otherAnswer] }), false);
  eq('Dec 8, the afternoon picks go too', alarmStillUp({ rangAts: [rang], nowMs: Date.UTC(2026, 11, 8, 20, 39, 19), seenAt: appOpened, choiceAt: NaN, heardAts: [otherAnswer, laterAnswer] }), false);

  const lastHeard = Date.UTC(2026, 11, 5, 1, 0, 38);        // Dec 4, 7:00 PM: the last thing her phone reported
  const rangOff = Date.UTC(2026, 11, 6, 4, 59, 19);         // Dec 5, 10:59 PM: sent to a phone that was off
  eq('Dec 6, phone off: nothing heard since, so it still holds', alarmStillUp({ rangAts: [rangOff], nowMs: Date.UTC(2026, 11, 6, 17, 45), seenAt: appOpened, choiceAt: NaN, heardAts: [lastHeard] }), true);
}

// latestOf
eq('latest of none', Number.isNaN(latestOf([])), true);
eq('latest of junk', Number.isNaN(latestOf([NaN, undefined, 'x'] as any)), true);
eq('latest of some', latestOf([3, NaN, 9, 4] as any), 9);
eq('not a list', Number.isNaN(latestOf(null as any)), true);

console.log(fails ? `${fails} FAILED, ${passes} passed` : `all ${passes} passed`);
if (fails) { try { (globalThis as any).Deno?.exit(1); } catch (_) {} try { (globalThis as any).process?.exit(1); } catch (_) {} }
