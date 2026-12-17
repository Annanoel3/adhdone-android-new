// SIGN-IN THROUGH THE PHONE'S BROWSER: the hand-off (Dec 17 2026, TEMPORARY
// until the build that does this properly).
//
// WHAT HAPPENED. Anna's phone, Dec 17 2026, 10:14 AM, Continue with Google in
// the app: Google's own screen, "Couldn't sign you in. This browser or app may
// not be secure." Google's help page: it "might stop sign-ins from browsers
// that ... Are embedded in a different application". The app's way around that
// (MainActivity takes "; wv" out of how its built-in browser names itself) has
// been in the phone code since its first version and is still in build 51;
// it no longer gets through. Sign-ups through Google or Facebook worked
// through Nov 28 2026 and stopped about Dec 1.
//
// Her words: "I guess for now you can do the temporary fix.... ughhh", and of
// the real one: "make the next ... build and get this working the way it's
// supposed to!!!" (YES_LIST.md).
//
// THE TEMPORARY FIX. On the Android app, Continue with Google (and Facebook)
// opens the sign-in in the phone's own browser, where Google allows it
// (NotifyBridge.openUrl, in the app since build 43). The app signs itself in
// when the person comes back to it. This function carries the sign-in from the
// browser to the app (src/lib/browserSignIn.js, src/pages/AppSignIn.jsx,
// src/components/auth/BrowserSignInGate.jsx).
//
// THREE CALLS, one SignInHandoff row per sign-in:
//   open  the app, just before it opens the browser: "a sign-in with this id
//         is starting". Nobody is signed in yet, so it takes no sign-in.
//   put   the browser, right after the person signed in there: leaves the
//         sign-in LOCKED with a key only that phone app holds. The caller has
//         to be signed in, and the id has to have been opened in the last
//         10 minutes and not filled yet.
//   take  the app, when the person is back in it: gets the locked sign-in,
//         once. The row is emptied as it is handed over.
//
// WHAT THE SERVER HOLDS: the locked sign-in only, for the minutes between the
// browser and the app. It cannot open it, and neither can anyone who reads the
// row or learns the id: the key was made in the app and never leaves it.
// Nothing about the person is kept, and no step here is tied to an account.
//
// Free: no model call, nothing sent to anyone.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// How long after "open" the browser may still leave a sign-in.
const OPEN_MS = 10 * 60 * 1000;
// How long a sign-in that was left may wait for the app.
const KEEP_MS = 15 * 60 * 1000;

const ID = /^[a-f0-9]{32}$/;
const B64 = /^[A-Za-z0-9_-]+$/;

// Base44 timestamps can come back without a zone marker; they are UTC.
function utcMs(v: any): number {
  if (!v) return NaN;
  const s = String(v);
  return Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
}

const piece = (v: any, max: number) => {
  const s = String(v || '');
  return s && s.length <= max && B64.test(s) ? s : '';
};

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') return Response.json({ ok: false }, { status: 405 });
    const body: any = await req.json().catch(() => ({}));
    const action = String(body?.action || '');
    const id = String(body?.id || '');
    if (!ID.test(id) || !['open', 'put', 'take'].includes(action)) {
      return Response.json({ ok: false, error: 'Bad request' }, { status: 400 });
    }
    const base44 = createClientFromRequest(req);
    const rows = base44.asServiceRole.entities.SignInHandoff;
    const found = (await rows.filter({ handoff_id: id }, '-created_date', 1)) || [];
    const row: any = found[0] || null;
    const age = row ? Date.now() - utcMs(row.created_date) : NaN;

    if (action === 'open') {
      if (!row) await rows.create({ handoff_id: id, epk: '', iv: '', ct: '', taken: false });
      return Response.json({ ok: true });
    }

    if (action === 'put') {
      // Only a browser that has just signed in can leave one.
      const me = await base44.auth.me().catch(() => null);
      if (!me?.id) return Response.json({ ok: false, error: 'Not signed in' }, { status: 401 });
      const epk = piece(body?.epk, 200);
      const iv = piece(body?.iv, 40);
      const ct = piece(body?.ct, 8000);
      if (!epk || !iv || !ct) return Response.json({ ok: false, error: 'Bad request' }, { status: 400 });
      if (!row || !(age >= 0 && age <= OPEN_MS)) return Response.json({ ok: false, error: 'Too late' }, { status: 410 });
      if (row.taken || row.ct) return Response.json({ ok: false, error: 'Already used' }, { status: 409 });
      await rows.update(row.id, { epk, iv, ct });
      return Response.json({ ok: true });
    }

    // take
    if (!row) return Response.json({ ok: true, ready: false, gone: true });
    if (row.taken) return Response.json({ ok: true, ready: false, gone: true });
    if (!row.ct) return Response.json({ ok: true, ready: false, gone: !(age >= 0 && age <= OPEN_MS) });
    if (!(age >= 0 && age <= OPEN_MS + KEEP_MS)) {
      await rows.update(row.id, { epk: '', iv: '', ct: '', taken: true }).catch(() => {});
      return Response.json({ ok: true, ready: false, gone: true });
    }
    // One use: emptied as it is handed over.
    await rows.update(row.id, { epk: '', iv: '', ct: '', taken: true });
    return Response.json({ ok: true, ready: true, epk: row.epk, iv: row.iv, ct: row.ct });
  } catch (e) {
    console.error('[signInHandoff]', (e as any)?.message || e);
    return Response.json({ ok: false, error: 'Try again' }, { status: 500 });
  }
});
