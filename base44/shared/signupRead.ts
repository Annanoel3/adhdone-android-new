// WHO IS BEHIND EACH SIGN-UP STEP (Dec 9 2026).
//
// Anna, Dec 9 2026: "we tried to fix our retention problem... it seems like
// none of it is helping?" The first week of sign-up steps (logSignupStep, on
// phones since Dec 3 2026) read "133 phones seen, 2 got an account". Read row
// by row it was not 133 people. 95 were the log-in page opened once by
// something that kept no memory of it, up to 11 of them inside 7 seconds (the
// app shows a new phone the sign-up page, never log-in). Most of the 38 on the
// sign-up page were test devices: the same taps in the same order (Facebook,
// Facebook, Google, a second apart), 14 of them arriving inside 10 minutes at
// 4 AM Central, some with a clock 3 weeks ahead. About 6 looked like people.
//
// So every device is sorted before anything is counted, and the numbers that
// answer "where do new people stop" are only the new phones:
//
//   robot             says so itself (logSignupStep keeps a yes/no from how
//                     the caller names itself), or its clock was hours ahead
//                     of the real time, or it tapped the sign-in buttons
//                     faster than a person can, or it opened the sign-up
//                     page twice about 40 seconds apart before touching
//                     anything (what the test devices of the first week
//                     did), or it arrived in a batch of brand-new devices.
//                     One that typed something, or ended up signed in, is
//                     never sorted as a robot.
//   signed_out_phone  the app, on a phone that had an account before and was
//                     shown log-in: someone who got signed out
//   website           a browser on adhdone.space, not the app
//   login_page_only   rows from before steps said app or website (Dec 9
//                     2026): only ever the log-in page. Not a new install.
//   new_phone         everything else: a new phone on the try-first cards
//                     (from Dec 9 2026) or the sign-up page
//
// Pure: rows in, counts out. Tests: docs/smart-reminders/signupRead.test.ts

// A phone sets its own clock from the network; one this far ahead of the real
// time is a test device (they run with the clock moved on).
export const CLOCK_AHEAD_MS = 2 * 60 * 60 * 1000;
// This many taps on the sign-in buttons inside this long: each tap leaves the
// page, so a person can't.
export const FAST_TAPS = 3;
export const FAST_TAPS_MS = 5000;
// Two different sign-in buttons inside this long: the first tap already left
// the page.
export const TWO_BUTTONS_MS = 2000;
// The sign-up page opened, then opened again this long after with nothing in
// between. The test devices of Dec 3 to 9 2026 did it at 36 to 43 seconds;
// neither person who made an account did, nor anyone who looked and left.
export const REOPEN_MIN_MS = 30 * 1000;
export const REOPEN_MAX_MS = 50 * 1000;
// First seen within this long of this many other brand-new devices.
export const BATCH_OTHERS = 3;
export const BATCH_MS = 5 * 60 * 1000;

const BUTTON: Record<string, string> = { google_tapped: 'google', facebook_tapped: 'facebook', apple_tapped: 'apple' };
const TYPED = new Set([
  'email_submitted', 'passwords_differ', 'register_error', 'code_shown', 'code_submitted',
  'code_error', 'code_resent', 'code_verified', 'login_submitted', 'login_error', 'login_done',
]);
const PAGE_SHOWN = new Set(['register_shown', 'login_shown']);
// What a phone with no account is shown first: the try-first cards (TRY
// FIRST, Dec 9 2026), or the sign-up page before that and after them.
const NEW_PHONE_SCREEN = new Set(['register_shown', 'try_shown']);

// Base44 timestamps can come back without a zone marker; they are UTC.
export function utcMs(v: any): number {
  if (!v) return NaN;
  const s = String(v);
  return Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
}

// The id a device makes for itself starts with its own clock, in base 36
// (src/lib/signupTrack.js).
export function idClockMs(id: any): number {
  const head = String(id || '').split('-')[0];
  if (!/^[a-z0-9]{7,10}$/.test(head)) return NaN;
  const n = parseInt(head, 36);
  return Number.isFinite(n) ? n : NaN;
}

const stepOf = (r: any) => String(r?.props?.step || '');
const minute = (ms: number) => (Number.isFinite(ms) ? new Date(ms).toISOString().slice(0, 16) + 'Z' : '');

function gap(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 90) return `+${s}s`;
  if (s < 90 * 60) return `+${Math.round(s / 60)}m`;
  return `+${Math.round(s / 3600)}h`;
}

// "register_shown · google_tapped +3s · register_shown +13s"
export function stepsWithGaps(rows: any[]): string {
  return rows.map((r, i) => {
    if (i === 0) return stepOf(r);
    const d = utcMs(r.created_date) - utcMs(rows[i - 1].created_date);
    return Number.isFinite(d) ? `${stepOf(r)} ${gap(d)}` : stepOf(r);
  }).join(' · ');
}

// A sign-up or log-in page shown right after a tap on a sign-in button: they
// came back from Google's or Facebook's page without being signed in.
export function cameBack(rows: any[]): { button: string; back_after_s: number }[] {
  const out: { button: string; back_after_s: number }[] = [];
  for (let i = 1; i < rows.length; i++) {
    const button = BUTTON[stepOf(rows[i - 1])];
    if (!button || !PAGE_SHOWN.has(stepOf(rows[i]))) continue;
    const d = utcMs(rows[i].created_date) - utcMs(rows[i - 1].created_date);
    out.push({ button, back_after_s: Number.isFinite(d) ? Math.round(d / 1000) : 0 });
  }
  return out;
}

// Why this device is a robot, or '' when nothing says it is.
export function robotWhy(id: string, rows: any[], allFirstSeen: number[]): string {
  if (rows.some((r) => r?.props?.robot === true)) return 'says it is one';
  const firstMs = utcMs(rows[0]?.created_date);
  const clock = idClockMs(id);
  if (Number.isFinite(clock) && Number.isFinite(firstMs) && clock - firstMs > CLOCK_AHEAD_MS) {
    const ahead = clock - firstMs;
    return ahead >= 86400000 ? `clock ${Math.round(ahead / 86400000)} days ahead` : `clock ${Math.round(ahead / 3600000)} hours ahead`;
  }
  if (rows.some((r) => TYPED.has(stepOf(r)))) return '';
  const taps = rows.filter((r) => BUTTON[stepOf(r)] && Number.isFinite(utcMs(r.created_date)));
  const tapAts = taps.map((r) => utcMs(r.created_date));
  for (let i = 0; i + FAST_TAPS - 1 < tapAts.length; i++) {
    if (tapAts[i + FAST_TAPS - 1] - tapAts[i] <= FAST_TAPS_MS) return 'taps faster than a person';
  }
  for (let i = 1; i < taps.length; i++) {
    if (stepOf(taps[i]) !== stepOf(taps[i - 1]) && tapAts[i] - tapAts[i - 1] <= TWO_BUTTONS_MS) return 'taps faster than a person';
  }
  if (rows.length > 1 && NEW_PHONE_SCREEN.has(stepOf(rows[0])) && stepOf(rows[1]) === stepOf(rows[0])) {
    const again = utcMs(rows[1].created_date) - firstMs;
    if (again >= REOPEN_MIN_MS && again <= REOPEN_MAX_MS) return 'opened twice about 40 seconds apart';
  }
  if (Number.isFinite(firstMs)) {
    const others = allFirstSeen.filter((ms) => Math.abs(ms - firstMs) <= BATCH_MS).length - 1;
    if (others >= BATCH_OTHERS) return 'arrived in a batch of new devices';
  }
  return '';
}

export type Sorted = { kind: 'robot' | 'signed_out_phone' | 'website' | 'login_page_only' | 'new_phone'; why: string; plat: string };

export function sortDevice(id: string, rows: any[], signedIn: boolean, allFirstSeen: number[]): Sorted {
  let plat = '';
  for (const r of rows) {
    const p = String(r?.props?.plat || '');
    if (p === 'android' || p === 'ios' || p === 'web') plat = p;
  }
  if (!signedIn) {
    const why = robotWhy(id, rows, allFirstSeen);
    if (why) return { kind: 'robot', why, plat };
  }
  const sawSignUp = rows.some((r) => NEW_PHONE_SCREEN.has(stepOf(r)));
  const hadAccount = rows.some((r) => r?.props?.had === true);
  if ((plat === 'android' || plat === 'ios') && (hadAccount || !sawSignUp)) return { kind: 'signed_out_phone', why: '', plat };
  if (plat === 'web') return { kind: 'website', why: '', plat };
  if (!plat && !sawSignUp && rows.every((r) => String(r?.page || '') === '/login')) return { kind: 'login_page_only', why: '', plat };
  return { kind: 'new_phone', why: '', plat };
}

export const HOW_SORTED = [
  'new_phones: the app on a phone with no account yet, on the try-first cards or the sign-up page. These are the people to read.',
  'robots: named itself one, or its clock was 2+ hours ahead of the real time, or 3 taps on the sign-in buttons inside 5 seconds, or two different sign-in buttons inside 2 seconds, or the sign-up page opened twice 30 to 50 seconds apart before anything else, or first seen within 5 minutes of 3 other brand-new devices. Never one that typed something or ended up signed in.',
  'signed_out_phones: the app on a phone that had an account before and was shown log-in.',
  'website: a browser on adhdone.space, not the app.',
  'login_page_only: rows from before steps said app or website (Dec 9 2026) that only ever saw the log-in page. The app shows a new phone sign-up, so none of these is a new install.',
];

// stepRows: AppEvent 'signup_step' rows. linkRows: AppEvent 'signup_linked'
// rows (props.anon = the device id that ended up signed in).
export function readSignupSteps(stepRows: any[], linkRows: any[]) {
  const signedInIds = new Set((linkRows || []).map((l: any) => String(l?.props?.anon || '')).filter(Boolean));
  const byId: Record<string, any[]> = {};
  for (const s of stepRows || []) {
    const id = String(s?.session_id || '');
    // 'test-' ids are the owner's own checks of logSignupStep, not devices.
    if (!id || id.startsWith('test-')) continue;
    (byId[id] ||= []).push(s);
  }
  const all = Object.entries(byId).map(([id, rows]) => {
    rows.sort((a: any, b: any) => (utcMs(a.created_date) || 0) - (utcMs(b.created_date) || 0));
    return { id, rows, firstMs: utcMs(rows[0]?.created_date), lastMs: utcMs(rows[rows.length - 1]?.created_date) };
  });
  const allFirstSeen = all.map((d) => d.firstMs).filter(Number.isFinite);

  const newPhones = {
    seen: 0, made_account: 0,
    // TRY FIRST (Dec 9 2026): the three cards before sign-up.
    saw_try_first: 0, typed_a_first_task: 0, picked_when: 0, added_more: 0, finished_try_first: 0, skipped_try_first: 0,
    reached_sign_up: 0,
    tapped_facebook: 0, tapped_google: 0, tapped_apple: 0,
    typed_email: 0, got_the_code_screen: 0, code_accepted: 0,
    only_looked: 0, came_back_from_a_button_without_an_account: 0,
    by_step: {} as Record<string, { devices: number; made_account: number }>,
  };
  const signedOut = { shown_log_in: 0, got_back_in: 0 };
  const website = { seen: 0, signed_in: 0 };
  const loginOnly = { seen: 0, signed_in: 0, by_day: {} as Record<string, number> };
  const robots = { seen: 0, why: {} as Record<string, number> };
  const errors: Record<string, number> = {};
  const devices: any[] = [];
  const robotList: any[] = [];

  for (const d of all) {
    const signedIn = signedInIds.has(d.id);
    const sorted = sortDevice(d.id, d.rows, signedIn, allFirstSeen);
    const steps = d.rows.map(stepOf);
    const has = (s: string) => steps.includes(s);

    if (sorted.kind === 'robot') {
      robots.seen++;
      robots.why[sorted.why] = (robots.why[sorted.why] || 0) + 1;
      robotList.push({ first: minute(d.firstMs), why: sorted.why, steps: steps.join('>').slice(0, 160) });
      continue;
    }
    if (sorted.kind === 'login_page_only') {
      loginOnly.seen++;
      if (signedIn) loginOnly.signed_in++;
      const day = minute(d.firstMs).slice(0, 10);
      loginOnly.by_day[day] = (loginOnly.by_day[day] || 0) + 1;
      if (!signedIn) continue;
    }
    for (const r of d.rows) {
      if (r?.props?.detail) {
        const key = `${stepOf(r)}: ${r.props.detail}`;
        errors[key] = (errors[key] || 0) + 1;
      }
    }
    const back = cameBack(d.rows);
    if (sorted.kind === 'signed_out_phone') {
      signedOut.shown_log_in++;
      if (signedIn) signedOut.got_back_in++;
    } else if (sorted.kind === 'website') {
      website.seen++;
      if (signedIn) website.signed_in++;
    } else if (sorted.kind === 'new_phone') {
      newPhones.seen++;
      if (signedIn) newPhones.made_account++;
      if (has('try_shown')) newPhones.saw_try_first++;
      if (has('try_task')) newPhones.typed_a_first_task++;
      if (has('try_when')) newPhones.picked_when++;
      if (has('try_more')) newPhones.added_more++;
      if (has('try_done')) newPhones.finished_try_first++;
      if (has('try_skipped')) newPhones.skipped_try_first++;
      if (has('register_shown')) newPhones.reached_sign_up++;
      if (has('facebook_tapped')) newPhones.tapped_facebook++;
      if (has('google_tapped')) newPhones.tapped_google++;
      if (has('apple_tapped')) newPhones.tapped_apple++;
      if (has('email_submitted')) newPhones.typed_email++;
      if (has('code_shown')) newPhones.got_the_code_screen++;
      if (has('code_verified')) newPhones.code_accepted++;
      if (!steps.some((s) => BUTTON[s] || TYPED.has(s) || s === 'try_task')) newPhones.only_looked++;
      if (!signedIn && back.length) newPhones.came_back_from_a_button_without_an_account++;
      for (const st of new Set(steps)) {
        newPhones.by_step[st] ||= { devices: 0, made_account: 0 };
        newPhones.by_step[st].devices++;
        if (signedIn) newPhones.by_step[st].made_account++;
      }
    }
    devices.push({
      first: minute(d.firstMs),
      last: minute(d.lastMs),
      kind: sorted.kind,
      ...(sorted.plat ? { plat: sorted.plat } : {}),
      signed_in: signedIn,
      steps: stepsWithGaps(d.rows),
      ...(back.length ? { came_back: back } : {}),
    });
  }
  devices.sort((a, b) => b.first.localeCompare(a.first));
  robotList.sort((a, b) => b.first.localeCompare(a.first));

  return {
    devices_seen: all.length,
    new_phones: newPhones,
    signed_out_phones: signedOut,
    website,
    login_page_only: loginOnly,
    robots,
    errors,
    how_sorted: HOW_SORTED,
    devices,
    robot_list: robotList,
  };
}
