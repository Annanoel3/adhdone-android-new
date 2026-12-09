import { appParams } from '@/lib/app-params';
import { trackFire } from '@/lib/appTrack';
import { phonePlatform } from '@/lib/phonePlatform';

// SIGN-UP STEPS (Anna, Nov 29 2026: "Sign up tracking sounds good"). Before
// someone has an account nothing could be recorded, and about half of installs
// never make one. These steps go to the logSignupStep function (it needs no
// sign-in) with a random id this phone keeps, so one person's steps line up,
// including someone who leaves for the code in their email and comes back.
// Never an email, password or code: only the step's name, and for an error
// step the error's own words (the function takes out anything that looks like
// an email address). Silent and fire-and-forget, like appTrack: a tracking
// problem can never get in the way of signing up.
//
// WHERE A STEP CAME FROM (Dec 9 2026). The first week of steps read "133
// phones, 2 accounts", and most of the 133 were test devices and visits to the
// website's log-in page, not new installs. So each step also says which it is:
// plat (the Android app, the iPhone app, or a browser on the website) and had
// (this phone had an account before; Layout sets that marker, and it is why
// the app shows such a phone log-in instead of sign-up). Two small facts about
// the device, nothing about the person.

const ANON_KEY = 'adhd_signup_anon';
const LINKED_KEY = 'adhd_signup_linked';
// Same marker LandingPage reads to pick log-in over sign-up.
const HAD_ACCOUNT_KEY = 'adhdone_has_account';

function hadAccount() {
  try {
    return localStorage.getItem(HAD_ACCOUNT_KEY) === '1';
  } catch (e) {
    return false;
  }
}

export function signupAnonId() {
  try {
    let id = localStorage.getItem(ANON_KEY);
    if (!id) {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(ANON_KEY, id);
    }
    return id;
  } catch (e) {
    return '';
  }
}

// Which way they signed up, for Meta's "Complete registration" (metaEvents.js).
const METHOD_OF = { google_tapped: 'google', facebook_tapped: 'facebook', apple_tapped: 'apple', email_submitted: 'email' };

export function signupStep(step, detail = '') {
  try {
    if (METHOD_OF[step]) localStorage.setItem('adhd_signup_method', METHOD_OF[step]);
  } catch (e) {
    // Intentionally silent.
  }
  try {
    const anon = signupAnonId();
    if (!anon) return;
    // A plain request that survives the page changing (keepalive): the Google
    // and Facebook buttons, and a verified code, leave this page right away.
    // Same address the app uses for every function (base44Client: base44.app).
    const url = `${appParams.serverUrl || 'https://base44.app'}/api/apps/${appParams.appId}/functions/logSignupStep`;
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        step,
        anon,
        detail: detail ? String(detail).slice(0, 160) : '',
        page: typeof window !== 'undefined' ? window.location.pathname : '',
        plat: phonePlatform(),
        had: hadAccount(),
      }),
      keepalive: true,
    }).catch(() => {});
  } catch (e) {
    // Intentionally silent.
  }
}

// Once signed in: ties this phone's sign-up steps to the account (one
// 'signup_linked' event per id). Called from UsageTracker when the user is known.
export function linkSignupSteps() {
  try {
    const anon = localStorage.getItem(ANON_KEY);
    if (!anon || localStorage.getItem(LINKED_KEY) === anon) return;
    localStorage.setItem(LINKED_KEY, anon);
    trackFire('signup_linked', { props: { anon } });
  } catch (e) {
    // Intentionally silent.
  }
}
