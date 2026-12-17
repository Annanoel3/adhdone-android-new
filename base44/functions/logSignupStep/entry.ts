// SIGN-UP STEPS (Anna, Nov 29 2026: "Sign up tracking sounds good", after
// "We really need to figure out why people download and dont stay... We need
// to know what they did before leaving"). About half of installs never make an
// account, and until now nothing was recorded before someone was signed in, so
// where they stopped (the sign-up screen, the Google button, the email form,
// the 6-digit code from their email) was invisible.
//
// The sign-up and sign-in pages call this with no account yet, so it takes no
// sign-in. It only ever writes one AppEvent row ('signup_step') through the
// service role: a step name from the fixed list below, a random id the phone
// made for itself (so one person's steps line up, including someone who leaves
// for their email and comes back), and for an error step the error's own words
// with anything that looks like an email address taken out. Never an email,
// password or code. Once that phone is signed in, the app writes 'signup_linked'
// (an ordinary signed-in AppEvent) with the same id, which ties the steps to the
// account (src/lib/signupTrack.js). Read with ownerFirstDays { "signup": true }.
//
// WHO SENT IT (Dec 9 2026). The first week read "133 phones, 2 accounts", and
// most of the 133 were not people: test devices tapping the buttons a second
// apart, and the log-in page opened once by things that keep no memory. So a
// step also says where it came from, in three small facts and nothing else:
// plat (the Android app, the iPhone app, or a browser on the website), had
// (this phone had an account before, which is why the app showed it log-in)
// and robot (the caller names itself a search engine or a page checker; only
// that yes/no is kept, never the name). ownerFirstDays sorts on them
// (shared/signupRead.ts).

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

const PLATS = new Set(['android', 'ios', 'web']);
// How search engines, link previews, page checkers and scripts name themselves.
// A phone's model name can end in "bot", so that alone is not enough: it has
// to be a known name, or "...bot/" the way robots write their version.
const ROBOT_NAME = new RegExp([
  '[a-z]bot/', 'googlebot', 'bingbot', 'adsbot', 'applebot', 'yandex', 'baiduspider', 'duckduckbot',
  'petalbot', 'bytespider', 'gptbot', 'claudebot', 'ccbot', 'facebookexternalhit', 'facebot',
  'whatsapp', 'pinterest', 'google-inspectiontool', 'googleother', 'storebot', 'apis-google',
  'mediapartners', 'feedfetcher', 'headlesschrome', 'lighthouse', 'pagespeed', 'prerender',
  'phantomjs', 'puppeteer', 'playwright', 'selenium', 'uptimerobot', 'pingdom', 'statuscake',
  'site24x7', 'datadog', 'newrelic', 'python-requests', 'python-urllib', 'aiohttp', 'httpx',
  'curl/', 'wget/', 'go-http-client', 'node-fetch', 'axios/', 'libwww', 'scrapy', 'crawler', 'spider',
].join('|'), 'i');

const STEPS = new Set([
  'register_shown', 'login_shown',
  'google_tapped', 'facebook_tapped', 'apple_tapped',
  'email_submitted', 'register_error', 'passwords_differ',
  'code_shown', 'code_submitted', 'code_error', 'code_resent', 'code_verified',
  'login_submitted', 'login_error', 'login_done',
  'to_login', 'to_register',
  // TRY FIRST (Dec 9 2026): the three cards a new phone sees before sign-up
  // (src/components/auth/TryFirst.jsx). The card was shown, a first task was
  // typed, a time was picked, one more was added, Done, Skip, "Log in".
  'try_shown', 'try_task', 'try_when', 'try_more', 'try_done', 'try_skipped', 'try_to_login',
  // SIGN-IN THROUGH THE PHONE'S BROWSER (Dec 17 2026, src/lib/browserSignIn.js):
  // the app got the sign-in back from the browser, or the wait ended without
  // one (detail: it ran out, or they chose email).
  'browser_done', 'browser_left',
]);

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') return Response.json({ ok: false }, { status: 405 });
    const body: any = await req.json().catch(() => ({}));
    const step = String(body?.step || '');
    const anon = String(body?.anon || '');
    if (!STEPS.has(step) || !/^[a-z0-9-]{8,40}$/.test(anon)) return Response.json({ ok: false }, { status: 400 });
    const detail = String(body?.detail || '')
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<email>')
      .slice(0, 160);
    const page = String(body?.page || '').slice(0, 40);
    const plat = PLATS.has(String(body?.plat || '')) ? String(body.plat) : '';
    const robot = ROBOT_NAME.test(req.headers.get('user-agent') || '');
    const base44 = createClientFromRequest(req);
    await base44.asServiceRole.entities.AppEvent.create({
      event: 'signup_step',
      user_email: '',
      session_id: anon,
      page,
      props: {
        step,
        ...(detail ? { detail } : {}),
        ...(Number(body?.build) ? { build: Number(body.build) } : {}),
        ...(plat ? { plat } : {}),
        ...(body?.had === true ? { had: true } : {}),
        ...(robot ? { robot: true } : {}),
      },
    });
    return Response.json({ ok: true });
  } catch (e) {
    console.error('[logSignupStep]', (e as any)?.message || e);
    return Response.json({ ok: false }, { status: 500 });
  }
});
