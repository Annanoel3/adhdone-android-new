import { trackFire } from '@/lib/appTrack';
import { fitToShow, ownerMarkOf, openTimingProps, SAVED_MAX_AGE_MS } from '@/lib/fastOpenRules';

// FAST OPEN (Anna, Dec 9 2026: "Adhdone seems to be loading way slower than
// usual even though i have service", then "Also, yes on the fast open..").
//
// WHAT WAS HAPPENING. The app's data comes from Base44's address, and that
// morning the same 1 MB file took 8 to 22 seconds from there against 1.5 from
// adhdone.space. The Tasks page downloaded the newest 500 tasks in full on
// every open and showed "No tasks found" until they arrived; Home showed a
// spinner. Nothing was kept on the phone to show in the meantime.
//
// WHAT THIS DOES.
//  1. THE SAVED LIST FIRST. Each time a list arrives it is also saved on the
//     phone (IndexedDB, which holds megabytes without touching the small
//     storage the capture queue lives in). The next open shows that copy at
//     once and swaps the fresh list in when it lands. A saved copy is only
//     ever something to LOOK at: Home keeps `tasksLoaded` false until the
//     fresh list is in, so the phone's alarms and the home-screen widget are
//     never built from one.
//  2. WHOSE LIST. Known before any network call: a fingerprint of this
//     phone's sign-in (never the sign-in itself, never sent anywhere). Another
//     account on the same phone, or the same account signed in again, has a
//     different fingerprint and is never shown this copy. Signing out and
//     deleting the account clear it as well.
//  3. HOW LONG EACH OPEN TOOK. One `open_timing` event per page per app start:
//     how long until the saved list was up, how long until the fresh one, how
//     many tasks. Numbers only. Read with ownerFirstDays { "speed": true }.
//
// Every part of this is best effort. A phone that can't keep the copy, or a
// copy that can't be read, behaves exactly as before: it waits for the list.

const DB_NAME = 'adhdone-saved-lists';
const STORE = 'lists';
const TOKEN_KEY = 'base44_access_token';
// A phone's storage can hang instead of failing; nothing here waits longer.
const STORAGE_WAIT_MS = 1500;

const ownerMark = () => {
  try { return ownerMarkOf(localStorage.getItem(TOKEN_KEY)); } catch (e) { return ''; }
};

let dbPromise = null;
function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    let settled = false;
    const done = (db) => { if (!settled) { settled = true; resolve(db); } };
    try {
      if (typeof indexedDB === 'undefined') { done(null); return; }
      setTimeout(() => done(null), STORAGE_WAIT_MS);
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = () => done(req.result);
      req.onerror = () => done(null);
      req.onblocked = () => done(null);
    } catch (e) {
      done(null);
    }
  });
  // A failed open is tried again next time rather than remembered forever.
  dbPromise.then((db) => { if (!db) dbPromise = null; });
  return dbPromise;
}

function run(mode, work) {
  return openDb().then((db) => new Promise((resolve) => {
    if (!db) { resolve(undefined); return; }
    let settled = false;
    const done = (v) => { if (!settled) { settled = true; resolve(v); } };
    try {
      setTimeout(() => done(undefined), STORAGE_WAIT_MS);
      const tx = db.transaction(STORE, mode);
      const req = work(tx.objectStore(STORE));
      tx.oncomplete = () => done(req ? req.result : undefined);
      tx.onerror = () => done(undefined);
      tx.onabort = () => done(undefined);
    } catch (e) {
      done(undefined);
    }
  }));
}

// The copy saved on this phone for `name` ('tasks', 'home'), when it is this
// sign-in's and not too old: { rows, at }. Otherwise null. Never throws.
export async function readSavedList(name) {
  try {
    const owner = ownerMark();
    if (!owner) return null;
    const entry = await run('readonly', (store) => store.get(name));
    const rows = fitToShow(entry, owner, Date.now());
    return rows ? { rows, at: entry.at } : null;
  } catch (e) {
    return null;
  }
}

// Saves the list that just arrived. Never throws and is never waited on.
export function writeSavedList(name, rows) {
  try {
    const owner = ownerMark();
    if (!owner || !Array.isArray(rows)) return;
    run('readwrite', (store) => store.put({ owner, at: Date.now(), rows }, name)).catch(() => {});
  } catch (e) {
    // Shown from the network next time, as before.
  }
}

// Signing out, deleting the account: nothing of theirs stays on the phone.
// Waits at most a moment so a sign-out is never held up.
export async function clearSavedLists() {
  try {
    await run('readwrite', (store) => store.clear());
  } catch (e) {
    // The fingerprint no longer matches after sign-out anyway.
  }
}

// One per page per start of the app: a slow day shows in the record instead
// of only on the phone it happened to.
const timed = new Set();
const clock = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

export function startOpenTimer(page) {
  const startedAt = clock();
  let saved = null;
  let finished = false;
  const send = (extra) => {
    if (finished) return;
    finished = true;
    if (timed.has(page)) return;
    timed.add(page);
    trackFire('open_timing', {
      props: openTimingProps({
        page,
        ms: clock() - startedAt,
        sinceStartMs: typeof performance !== 'undefined' && performance.now ? performance.now() : null,
        saved,
        online: typeof navigator === 'undefined' ? true : navigator.onLine !== false,
        ...extra,
      }),
    });
  };
  return {
    // The saved copy went on screen: `rows` tasks, saved at `at`.
    saved(rows, at) {
      if (saved || finished) return;
      saved = { ms: clock() - startedAt, rows, ageMs: Date.now() - at };
    },
    // The fresh list arrived.
    fresh(rows) { send({ rows }); },
    // The first try at the fresh list failed.
    failed() { send({ failed: true }); },
  };
}

export { SAVED_MAX_AGE_MS };
