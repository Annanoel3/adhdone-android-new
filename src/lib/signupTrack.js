import { base44 } from '@/api/base44Client';
import { trackFire } from '@/lib/appTrack';

// SIGN-UP STEPS (Anna, Nov 29 2026: "Sign up tracking sounds good"). Before
// someone has an account nothing could be recorded, and about half of installs
// never make one. These steps go to the logSignupStep function (it needs no
// sign-in) with a random id this phone keeps, so one person's steps line up,
// including someone who leaves for the code in their email and comes back.
// Never an email, password or code: only the step's name, and for an error
// step the error's own words (the function takes out anything that looks like
// an email address). Silent and fire-and-forget, like appTrack: a tracking
// problem can never get in the way of signing up.

const ANON_KEY = 'adhd_signup_anon';
const LINKED_KEY = 'adhd_signup_linked';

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

export function signupStep(step, detail = '') {
  try {
    const anon = signupAnonId();
    if (!anon) return;
    Promise.resolve(base44.functions.invoke('logSignupStep', {
      step,
      anon,
      detail: detail ? String(detail).slice(0, 160) : '',
      page: typeof window !== 'undefined' ? window.location.pathname : '',
    })).catch(() => {});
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
