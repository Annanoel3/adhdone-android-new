import { appParams } from '@/lib/app-params';
import { base44 } from '@/api/base44Client';
import { phonePlatform, pagesInsideApp, WEBSITE } from '@/lib/phonePlatform';

// SIGN-IN THROUGH THE PHONE'S BROWSER (Dec 17 2026).
//
// TWO WAYS, ONE PATH. Android build 52 on (it has NotifyBridge.openSignIn):
// the sign-in page opens in a browser SHEET on top of the app (a Custom Tab,
// the phone's real browser), and when the person has signed in the page
// sends them straight back into the app, which closes the sheet. Nothing for
// the person to do but pick their account. Anna: "make the next ... build and
// get this working the way it's supposed to!!!" Builds 43 to 51 (TEMPORARY,
// until 52 is on phones): the same page opens in the phone's browser app, and
// the person comes back to the app themselves. Everything below is shared;
// "the sheet" marks what only build 52 does.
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
// THE IPHONE APP WITH ITS PAGES INSIDE (Dec 18 2026; phonePlatform.js,
// pagesInsideApp). The same path, for a different reason. Pages inside the
// app are not at a web address, so Google, Apple and Facebook have nowhere
// to send the person back to: the old way (base44.auth.loginWithProvider)
// cannot finish there at all. So all three buttons open adhdone.space's
// sign-in page in Apple's own sign-in sheet on top of the app
// (NotifyBridge.openSignIn, ASWebAuthenticationSession), and the sign-in
// comes back locked exactly as it does on Android. The buttons look the same.
// Two differences from Android, both on purpose:
//  - The page keeps its one button there. On Android the sheet proves the
//    app opened it (document.referrer); an iPhone sheet gives the page no such
//    proof, so the tap is always asked for (RULES.md: never skip the page's
//    button for anything the app's own sheet did not open).
//  - iOS asks once, in its own words, whether ADHDone may use adhdone.space
//    to sign in. That is Apple's, and it is what lets the sheet use an
//    account the person is already signed in to in Safari.
// Anna's yes covers it: "Yes on adhdone and gencare." (YES_LIST.md).
//
// NOT on the website, not on an Android build older than 43, and not on an
// iPhone build that still loads the website (build 9 and older): there the
// buttons do what they always did.

// One switch for the whole thing. false: the buttons go back to signing in
// inside the app.
export const BROWSER_SIGNIN_LIVE = true;
// Which buttons take this way on the Android app.
const VIA_BROWSER = { google: true, facebook: true };
// And on the iPhone app with its pages inside: every one of them (see above).
const VIA_SHEET_IPHONE = { google: true, facebook: true, apple: true };

const PENDING_KEY = 'adhd_browser_signin';
// What the browser page keeps between "opened from the app" and "back from Google".
export const BROWSER_SIDE_KEY = 'adhd_app_signin';
// How long the app waits for one sign-in (the function keeps the same clock).
export const WAIT_MS = 10 * 60 * 1000;
const CURVE = { name: 'ECDH', namedCurve: 'P-256' };

export const HANDOFF_ID = /^[a-f0-9]{32}$/;
export const HANDOFF_KEY = /^[A-Za-z0-9_-]{80,100}$/;
export const HANDOFF_PROVIDERS = ['google', 'facebook', 'apple'];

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
// The sheet: only a build that has it (52 on). The plugin lists just the
// methods that build really has, the same way the update card tells builds
// apart (QuickCapturePrompt, startAppUpdate).
const sheet = () => {
  const b = bridge();
  return typeof b?.openSignIn === 'function' ? b : null;
};

// Can this button, on this phone, sign in through the browser?
export function canBrowserSignIn(provider) {
  try {
    if (!BROWSER_SIGNIN_LIVE || !window.crypto?.subtle) return false;
    // The iPhone app with its pages inside: only through its sign-in sheet.
    if (pagesInsideApp()) return !!VIA_SHEET_IPHONE[provider] && !!sheet();
    return !!VIA_BROWSER[provider]
      && phonePlatform() === 'android'
      && (!!sheet() || !!bridge()?.openUrl);
  } catch (e) {
    return false;
  }
}

// What the button does when the browser way is not there or could not start.
// Everywhere but the iPhone app with its pages inside: what it always did.
// There, the old way has no address to come back to, so the person is told
// (say: the page's own error line) and nothing else happens.
export function signInWithoutBrowser(provider, returnTo = '/', say) {
  if (pagesInsideApp()) {
    try { say?.("That didn't open. Check your connection and try again, or use your email."); } catch (e) { /* nothing to say it with */ }
    return;
  }
  base44.auth.loginWithProvider(provider, returnTo);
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

// r=1 tells the page this app can be sent back to (build 52 on takes
// adhdone://signin links). It says nothing about the sign-in.
// The page is always the website's: on Android this app IS the website
// (window.location.origin), and the iPhone app with its pages inside names it.
const siteOrigin = () => (pagesInsideApp() ? WEBSITE : window.location.origin);
const linkFor = (p) => `${siteOrigin()}/app-sign-in?p=${p.provider}&id=${p.id}&k=${p.pub}${sheet() ? '&r=1' : ''}`;

// Opens the sign-in page: in the sheet where the build has one, else in the
// phone's browser app. Says which happened: 'tab' (a sheet over the app) or
// 'browser' (the browser app; the person comes back on their own).
async function openPage(p) {
  const url = linkFor(p);
  const s = sheet();
  if (s) {
    try {
      const r = await s.openSignIn({ url });
      return r?.way === 'tab' ? 'tab' : 'browser';
    } catch (e) {
      // No sheet after all: the browser app, below.
    }
  }
  await bridge().openUrl({ url });
  return 'browser';
}

function keepWay(way) {
  try {
    const p = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
    if (!p?.id) return;
    p.way = way;
    localStorage.setItem(PENDING_KEY, JSON.stringify(p));
  } catch (e) {
    // The gate then treats it as the browser app, which always works.
  }
}

// Opens the browser again on the same sign-in (they closed it, or it never opened).
export async function reopenBrowserSignIn() {
  const p = pendingBrowserSignIn();
  if (!p) return false;
  keepWay(await openPage(p));
  tell();
  return true;
}

// The sheet, closed from the app's side: for the moment the app has the
// sign-in while the sheet is still in front. Nothing happens on a build
// without it, or when no sheet is open.
export function closeBrowserSheet() {
  try {
    const b = bridge();
    if (typeof b?.closeSignIn === 'function') Promise.resolve(b.closeSignIn()).catch(() => {});
  } catch (e) {
    // The person closes it, or the page sends them back.
  }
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
  // way: how the page is expected to open (the gate words itself by it);
  // corrected below to how it really did.
  const p = { id, pub, priv, provider, returnTo, at: Date.now(), way: sheet() ? 'tab' : 'browser' };
  localStorage.setItem(PENDING_KEY, JSON.stringify(p));
  tell();
  try {
    keepWay(await openPage(p));
    tell();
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
