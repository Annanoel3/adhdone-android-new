// FAST OPEN, the rules (see fastOpen.js for what it is and why). No imports on
// purpose: the app and the tests both read this file.

// A saved copy older than this is not shown first: after a week away the list
// is waited for, as it always was.
export const SAVED_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
// A copy stamped later than now (the phone's clock was moved back) by more
// than this is not trusted.
const CLOCK_SLACK_MS = 5 * 60 * 1000;
const MAX_TIMING_MS = 10 * 60 * 1000;

function fnv(text, seed) {
  let h = seed >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// A fingerprint of a sign-in, for telling one sign-in's saved list from
// another's. Not reversible, never sent anywhere. '' when signed out.
export function ownerMarkOf(signIn) {
  const text = String(signIn || '');
  if (!text) return '';
  return fnv(text, 2166136261) + fnv(text, 3339675911);
}

// The rows of a saved copy when it may be shown first, else null: it has to
// be this sign-in's, a real list, and no older than a week.
export function fitToShow(entry, owner, now) {
  if (!entry || !owner || entry.owner !== owner) return null;
  if (!Array.isArray(entry.rows)) return null;
  if (!Number.isFinite(entry.at) || !Number.isFinite(now)) return null;
  if (now - entry.at > SAVED_MAX_AGE_MS || entry.at - now > CLOCK_SLACK_MS) return null;
  return entry.rows;
}

const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

// THE FRESH LIST LANDS ON A SAVED COPY SOMEONE HAS ALREADY TOUCHED. A saved
// list is on screen while the fresh one downloads, so on a slow day they can
// check a task off, rename it or delete it before the download finishes, and
// that download was read BEFORE their change was saved. Putting it on screen
// as it is would un-check the box (Anna, Oct 8 2026, about a reload doing
// that: "I checked off CBR and it unchecked itself"). So what they did stays:
//   fresh : the list that just arrived
//   shown : what is on screen now
//   base  : the saved copy as it was put on screen (null when none was)
// A task they changed keeps the fields they changed, on top of its fresh
// self; one they removed stays removed; one that appeared on screen meanwhile
// (a task just added) and is not in the fresh list yet stays, on top.
// Untouched (shown is still base), the fresh list is used as it is.
export function keepLocalChanges(fresh, shown, base) {
  if (!Array.isArray(fresh)) return fresh;
  if (!Array.isArray(base) || !Array.isArray(shown) || shown === base) return fresh;
  const baseById = new Map(base.map((t) => [t && t.id, t]));
  const shownById = new Map(shown.map((t) => [t && t.id, t]));
  const freshIds = new Set(fresh.map((t) => t && t.id));
  const merged = [];
  for (const t of fresh) {
    const was = baseById.get(t && t.id);
    const now = shownById.get(t && t.id);
    // It was on the saved copy and is no longer on screen: they removed it.
    if (was && !now) continue;
    if (!was || !now || now === was) { merged.push(t); continue; }
    const patch = {};
    for (const key of new Set([...Object.keys(was), ...Object.keys(now)])) {
      if (!same(now[key], was[key])) patch[key] = now[key];
    }
    merged.push(Object.keys(patch).length ? { ...t, ...patch } : t);
  }
  const added = shown.filter((t) => t && !baseById.has(t.id) && !freshIds.has(t.id));
  return [...added, ...merged];
}

const ms = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(MAX_TIMING_MS, Math.round(v))) : null);
const count = (v) => (Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0);

// What one open_timing event keeps: numbers and the page's name, nothing
// anyone typed.
export function openTimingProps({ page, ms: took, sinceStartMs = null, saved = null, online = true, rows = 0, failed = false }) {
  const props = { page: String(page || ''), ms: ms(took), rows: count(rows), online: online !== false };
  if (failed) props.failed = true;
  const fromStart = ms(sinceStartMs);
  if (fromStart !== null) props.since_start_ms = fromStart;
  if (saved) {
    props.saved_ms = ms(saved.ms);
    props.saved_rows = count(saved.rows);
    props.saved_age_min = Number.isFinite(saved.ageMs) ? Math.max(0, Math.round(saved.ageMs / 60000)) : null;
  }
  return props;
}
