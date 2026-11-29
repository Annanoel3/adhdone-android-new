// FACEBOOK (META) APP EVENTS (Anna, Nov 29 2026: "You were supposed to put
// facebooks tracking in the code like 5+ builds ago"). Her ads run on Facebook
// only, and Ads Manager's Results column stayed blank: nothing told Meta that
// an ad tap became an install, an account or a finished setup, so Facebook
// couldn't aim the ads at people who stay.
//
// The phone app carries Meta's own SDK (Android: MetaEventsBridge, from build
// 51; iPhone: MetaEventsBridge.swift, from the next iPhone build), and it sends
// NOTHING until this file says so: every open, the app calls start() when
// META_EVENTS_LIVE is true and stop() when it isn't.
//
// META_EVENTS_LIVE stays false until the privacy policy names Meta (Anna's
// call, like the Anthropic one: data goes to a company only once the policy
// says it does). Flipping it is a web change, no new phone build.
//
// What goes to Meta once it's on: the install and each app open (Meta's own
// automatic events, with the phone's advertising ID, which Android and iPhone
// let people reset or turn off), "Complete registration" once when a new
// account is first seen on a phone (with how they signed up: google,
// facebook, apple or email), and "Complete tutorial" once when the welcome
// is finished. Never a task, a name, an email, or anything typed. Screen titles
// and screen layouts are switched off in the phone app itself.
export const META_EVENTS_LIVE = false;

const REG_KEY = 'meta_registration_logged';
const TUT_KEY = 'meta_tutorial_logged';
// How they signed up, kept by signupTrack.js when a sign-up button is tapped.
export const SIGNUP_METHOD_KEY = 'adhd_signup_method';
const NEW_ACCOUNT_MS = 2 * 24 * 60 * 60 * 1000;

const plugin = () => {
  try { return window.Capacitor?.Plugins?.MetaEvents || null; } catch (e) { return null; }
};

// The phone's plugins attach a moment after the page loads.
function waitForPlugin(ms = 20000) {
  return new Promise((resolve) => {
    const started = Date.now();
    const look = () => {
      const p = plugin();
      if (p) return resolve(p);
      if (Date.now() - started > ms) return resolve(null);
      setTimeout(look, 500);
      return undefined;
    };
    look();
  });
}

let starting = null;
// Once per app open. Resolves true when Meta's SDK is on and ready.
export function startMetaEvents() {
  if (starting) return starting;
  starting = (async () => {
    try {
      if (typeof window === 'undefined' || !window.Capacitor?.isNativePlatform?.()) return false;
      const p = await waitForPlugin();
      if (!p) return false;
      if (!META_EVENTS_LIVE) {
        await p.stop?.();
        return false;
      }
      const r = await p.start?.();
      return !!r?.ok;
    } catch (e) {
      return false;
    }
  })();
  return starting;
}

export function metaEvent(name, params = {}) {
  if (!META_EVENTS_LIVE) return;
  startMetaEvents()
    .then((ok) => { if (ok) return plugin()?.log?.({ name, params }); return undefined; })
    .catch(() => { /* never in the way */ });
}

// A new account, the first time it's seen on this phone.
export function metaRegistrationOnce(user) {
  try {
    if (!META_EVENTS_LIVE || !user?.id) return;
    const made = Date.parse(user.signed_up_at || user.created_date || '');
    if (!Number.isFinite(made) || Date.now() - made > NEW_ACCOUNT_MS) return;
    if (localStorage.getItem(REG_KEY) === user.id) return;
    localStorage.setItem(REG_KEY, user.id);
    const method = localStorage.getItem(SIGNUP_METHOD_KEY) || '';
    metaEvent('fb_mobile_complete_registration', method ? { fb_registration_method: method } : {});
  } catch (e) { /* never in the way */ }
}

// The welcome finished, once per phone.
export function metaTutorialOnce() {
  try {
    if (!META_EVENTS_LIVE) return;
    if (localStorage.getItem(TUT_KEY) === '1') return;
    localStorage.setItem(TUT_KEY, '1');
    metaEvent('fb_mobile_tutorial_completion', { fb_success: 1 });
  } catch (e) { /* never in the way */ }
}
