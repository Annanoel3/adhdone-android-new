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
// META_EVENTS_LIVE waited, false, until the privacy policy named Meta (Anna's
// call, like the Anthropic one: data goes to a company only once the policy
// says it does). Turned on Nov 29 2026 together with the policy's Advertising
// paragraph (src/pages/PrivacyPolicy.jsx), Anna: "you can add the privacy
// policy line". Turning it off again is a web change, no new phone build: the
// next open calls stop(). A phone app without the SDK (Android before build
// 51, an older iPhone build) or without the client token sends nothing.
//
// What goes to Meta once it's on: the install and each app open (Meta's own
// automatic events, with the phone's advertising ID, which Android and iPhone
// let people reset or turn off), "Complete registration" once when a new
// account is first seen on a phone (with how they signed up: google,
// facebook, apple or email), and "Complete tutorial" once when the welcome
// is finished. Never a task, a name, an email, or anything typed. Screen titles
// and screen layouts are switched off in the phone app itself.
export const META_EVENTS_LIVE = true;

import { appParams } from '@/lib/app-params';

const REG_KEY = 'meta_registration_logged';
const TOKEN_KEY = 'meta_client_token_v1';
const TOKEN_KEEP_MS = 7 * 24 * 60 * 60 * 1000;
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

// The app's client token, from the Base44 secret FACEBOOK_CLIENT_TOKEN through
// the metaConfig function (no sign-in: installs count before an account
// exists). Kept on the phone for a week so it isn't asked for every open. ''
// until the secret is there; then the phone apps send nothing.
async function clientToken() {
  try {
    const kept = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null');
    if (kept?.token && Date.now() - kept.at < TOKEN_KEEP_MS) return kept.token;
  } catch (e) { /* asked again below */ }
  try {
    const url = `${appParams.serverUrl || 'https://base44.app'}/api/apps/${appParams.appId}/functions/metaConfig`;
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    const data = await r.json();
    const token = String(data?.client_token || '').trim();
    if (token) {
      try { localStorage.setItem(TOKEN_KEY, JSON.stringify({ token, at: Date.now() })); } catch (e) { /* asked again next open */ }
    }
    return token;
  } catch (e) {
    return '';
  }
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
      const token = await clientToken();
      const r = await p.start?.({ clientToken: token });
      return !!r?.ok;
    } catch (e) {
      return false;
    }
  })();
  return starting;
}

// Resolves true only when the phone's SDK took the event.
export function metaEvent(name, params = {}) {
  if (!META_EVENTS_LIVE) return Promise.resolve(false);
  return startMetaEvents()
    .then((ok) => (ok ? plugin()?.log?.({ name, params }) : null))
    .then((r) => !!r?.ok)
    .catch(() => false);
}

const remember = (key, value) => {
  try { localStorage.setItem(key, value); } catch (e) { /* may log again on a later open */ }
};

// A new account, the first time it's seen on this phone. Marked as sent only
// once the SDK took it, so a phone on an older build (no SDK yet) that
// updates within the two days still gets it counted.
let regSending = false;
export function metaRegistrationOnce(user) {
  try {
    if (!META_EVENTS_LIVE || !user?.id || regSending) return;
    const made = Date.parse(user.signed_up_at || user.created_date || '');
    if (!Number.isFinite(made) || Date.now() - made > NEW_ACCOUNT_MS) return;
    if (localStorage.getItem(REG_KEY) === user.id) return;
    const method = localStorage.getItem(SIGNUP_METHOD_KEY) || '';
    regSending = true;
    metaEvent('fb_mobile_complete_registration', method ? { fb_registration_method: method } : {})
      .then((sent) => { if (sent) remember(REG_KEY, user.id); })
      .finally(() => { regSending = false; });
  } catch (e) { /* never in the way */ }
}

// The welcome finished, once per phone (marked only once the SDK took it).
let tutSending = false;
export function metaTutorialOnce() {
  try {
    if (!META_EVENTS_LIVE || tutSending) return;
    if (localStorage.getItem(TUT_KEY) === '1') return;
    tutSending = true;
    metaEvent('fb_mobile_tutorial_completion', { fb_success: 1 })
      .then((sent) => { if (sent) remember(TUT_KEY, '1'); })
      .finally(() => { tutSending = false; });
  } catch (e) { /* never in the way */ }
}
