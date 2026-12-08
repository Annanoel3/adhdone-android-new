// HOW LONG "QUIET NOTIFICATIONS" CAN RUN (Dec 8 2026).
//
// Anna, Dec 3 2026: she quieted ADHDone for 3 hours at 6:30 AM, before a
// flight. Three hours was the longest there was, it ran out at 9:30, and her
// 10:00 AM alarm rang on the plane. Her rule (Dec 8): "if someone silences the
// app for however many hours, ALL reminders must go". While a quiet is on,
// they already do (ReminderPause on the phone: every alarm is held, every
// push shows quietly). What was missing was a quiet long enough.
//
// The phone takes 1, 2 or 3 hours at a time (AlarmBridge.quietFor, every
// build that has it), and "extend" adds onto a quiet already running. So a
// longer quiet is the same call made a few times in a row: 8 hours is 3, then
// 3 more, then 2 more. Nothing on the phone changes, so this needs no new
// build. The pinned notification's and the widget's own buttons stay at 1, 2
// and 3 hours until a build changes them.
// Tests: docs/smart-reminders/ownTime.test.ts.

// The lengths the side menu offers, in hours.
export const QUIET_CHOICES = [1, 2, 3, 4, 5, 6, 8, 10, 12];
// The most one call to the phone may ask for.
export const QUIET_STEP_MAX = 3;
// Never longer than this in one go, whatever is asked.
export const QUIET_MAX_HOURS = 24;

// The calls that add up to `hours`: [3, 3, 2] for 8.
export function quietSteps(hours) {
  let left = Math.round(Number(hours) || 0);
  if (!(left >= 1)) return [];
  left = Math.min(QUIET_MAX_HOURS, left);
  const out = [];
  while (left > 0) {
    const step = Math.min(QUIET_STEP_MAX, left);
    out.push(step);
    left -= step;
  }
  return out;
}

export const quietLabel = (h) => (h === 1 ? '1 hour' : `${h} hours`);
