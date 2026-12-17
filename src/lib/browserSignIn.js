import { appParams } from '@/lib/app-params';
import { base44 } from '@/api/base44Client';
import { phonePlatform } from '@/lib/phonePlatform';

// SIGN-IN THROUGH THE PHONE'S BROWSER (Dec 17 2026, TEMPORARY until the build
// that does this properly).
//
// Google stopped letting people sign in inside the app's built-in browser
// (Anna's phone, Dec 17 2026: "Couldn't sign you in. This browser or app may
// not be secure."). So on the Android app, Continue with Google and Continue
// with Facebook open the sign-in in the phone's own browser, where it is
// allowed, and the app signs itself in when the person comes back to it. Her
// words: "I guess for now you can do the temporary fix.... ughhh"
// (YES_LIST.md). base44/functions/signInHandoff has the whole story.
//
// HOW THE SIGN-IN GETS BACK. The app makes a key pair and an id, and opens
// adhdone.space/app-sign-in in the browser with the id and the PUBLIC half
// (NotifyBridge.openUrl, in the app since build 43). After the person signs in
// there, that page locks the sign-in with the public half and leaves it with
// the signInHandoff function. Only the private half, which never leaves this
// phone app, can open it. Back in the app, the gate
// (components/auth/BrowserSignInGate.jsx) asks the function for it, opens it
// and signs in.
//
// NOT on the iPhone app, not on the website, not on an Android build older
// than 43: there the buttons do what they always did.

// One switch for the whole thing. false: the buttons go back to signing in
// inside the app.
export const BROWSER_SIGNIN_LIVE = true;
// Which buttons take this way on the Android app.
const VIA_BROWSER = { google: true, facebook: true };

const PENDING_KEY = 'adhd_browser_signin';
// What the browser page keeps between "opened from the app" and "back from Google".
export const BROWSER_SIDE_KEY = 'adhd_app_signin';
// How long the app waits for one sign-in (the function keeps the same clock).
export const WAIT_MS = 10 * 60 * 1000;
const CURVE = { name: 'ECDH', namedCurve: 'P-256' };

export const HANDOFF_ID = /^[a-f0-9]{32}$/;
export const HANDOFF_KEY = /^[A-Za-z0-9_-]{80,100}$/;
export const HANDOFF_PROVIDERS = ['google', 'facebook'];

const functionUrl = () => `${appParams.serverUrl || 'https://base44.app'}/api/apps/${appParams.appId}/functions/signInHandoff`;

function toB64(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64(text) {
  const s = atob(String(text).replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

async function call(body, token) {
  const r = await fetch(functionUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data };
}

const bridge = () => {
  try { return window.Capacitor?.Plugins?.NotifyBridge || null; } catch (e) { return null; }
};

// Can this button, on this phone, sign in through the browser?
export function canBrowserSignIn(provider) {
  try {
    return BROWSER_SIGNIN_LIVE
      && !!VIA_BROWSER[provider]
      && phonePlatform() === 'android'
      && !!bridge()?.openUrl
      && !!window.crypto?.subtle;
  } catch (e) {
    return false;
  }
}

// The sign-in this app is waiting for, or null. One past its time is dropped.
export function pendingBrowserSignIn() {
  try {
    const p = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
    if (!p?.id || !p?.priv) return null;
    if (Date.now() - Number(p.at || 0) > WAIT_MS) {
      localStorage.removeItem(PENDING_KEY);
      return null;
    }
    return p;
  } catch (e) {
    return null;
  }
}

const listeners = new Set();
const tell = () => { listeners.forEach((fn) => { try { fn(); } catch (e) { /* a listener's own problem */ } }); };
// Told whenever a sign-in starts or ends, so the gate shows and hides itself.
export function onBrowserSignInChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function cancelBrowserSignIn() {
  try { localStorage.removeItem(PENDING_KEY); } catch (e) { /* nothing was kept */ }
  tell();
}

const linkFor = (p) => `${window.location.origin}/app-sign-in?p=${p.provider}&id=${p.id}&k=${p.pub}`;

// Opens the browser again on the same sign-in (they closed it, or it never opened).
export async function reopenBrowserSignIn() {
  const p = pendingBrowserSignIn();
  if (!p) return false;
  await bridge().openUrl({ url: linkFor(p) });
  return true;
}

// Starts one: makes the key pair, tells the function, opens the browser.
// Throws when any of it can't be done; the caller then signs in the old way.
export async function startBrowserSignIn(provider, returnTo = '/') {
  if (!canBrowserSignIn(provider)) throw new Error('not here');
  const pair = await window.crypto.subtle.generateKey(CURVE, true, ['deriveKey']);
  const pub = toB64(await window.crypto.subtle.exportKey('raw', pair.publicKey));
  const priv = await window.crypto.subtle.exportKey('jwk', pair.privateKey);
  const idBytes = window.crypto.getRandomValues(new Uint8Array(16));
  const id = Array.from(idBytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  const opened = await call({ action: 'open', id });
  if (!opened.data?.ok) throw new Error('could not start');
  const p = { id, pub, priv, provider, returnTo, at: Date.now() };
  localStorage.setItem(PENDING_KEY, JSON.stringify(p));
  tell();
  try {
    await bridge().openUrl({ url: linkFor(p) });
  } catch (e) {
    cancelBrowserSignIn();
    throw e;
  }
  return id;
}

let checking = null;
// Asks whether the browser has left the sign-in yet.
//   'none'     nothing is being waited for
//   'waiting'  not yet
//   'gone'     it ran out, or was already used
//   'done'     signed in: the token is saved, go to .returnTo
export function checkBrowserSignIn() {
  if (checking) return checking;
  checking = (async () => {
    const p = pendingBrowserSignIn();
    if (!p) return { state: 'none' };
    const { data } = await call({ action: 'take', id: p.id });
    if (!data?.ok) return { state: 'waiting' };
    if (!data.ready) {
      if (data.gone) {
        cancelBrowserSignIn();
        return { state: 'gone' };
      }
      return { state: 'waiting' };
    }
    const subtle = window.crypto.subtle;
    const priv = await subtle.importKey('jwk', p.priv, CURVE, false, ['deriveKey']);
    const theirs = await subtle.importKey('raw', fromB64(data.epk), CURVE, false, []);
    const key = await subtle.deriveKey({ name: 'ECDH', public: theirs }, priv, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plain = await subtle.decrypt({ name: 'AES-GCM', iv: fromB64(data.iv) }, key, fromB64(data.ct));
    const token = new TextDecoder().decode(plain);
    if (!token) throw new Error('empty');
    localStorage.removeItem(PENDING_KEY);
    base44.auth.setToken(token);
    return { state: 'done', returnTo: p.returnTo || '/', provider: p.provider };
  })().catch(() => {
    // The locked sign-in could not be opened (or the answer was cut off after
    // the function had already emptied the row): this one is over.
    const still = pendingBrowserSignIn();
    return { state: still ? 'waiting' : 'gone' };
  }).finally(() => { checking = null; });
  return checking;
}

// THE BROWSER'S SIDE (src/pages/AppSignIn.jsx): locks the sign-in with the
// app's public key and leaves it with the function. true when it was left.
export async function leaveSignInForApp({ id, k, token }) {
  const subtle = window.crypto.subtle;
  const mine = await subtle.generateKey(CURVE, true, ['deriveKey']);
  const apps = await subtle.importKey('raw', fromB64(k), CURVE, false, []);
  const key = await subtle.deriveKey({ name: 'ECDH', public: apps }, mine.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(token));
  const epk = toB64(await subtle.exportKey('raw', mine.publicKey));
  const { status, data } = await call({ action: 'put', id, epk, iv: toB64(iv), ct: toB64(ct) }, token);
  return { ok: !!data?.ok, status };
}
