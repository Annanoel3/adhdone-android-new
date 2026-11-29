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

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

const STEPS = new Set([
  'register_shown', 'login_shown',
  'google_tapped', 'facebook_tapped', 'apple_tapped',
  'email_submitted', 'register_error', 'passwords_differ',
  'code_shown', 'code_submitted', 'code_error', 'code_resent', 'code_verified',
  'login_submitted', 'login_error', 'login_done',
  'to_login', 'to_register',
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
    const base44 = createClientFromRequest(req);
    await base44.asServiceRole.entities.AppEvent.create({
      event: 'signup_step',
      user_email: '',
      session_id: anon,
      page,
      props: { step, ...(detail ? { detail } : {}), ...(Number(body?.build) ? { build: Number(body.build) } : {}) },
    });
    return Response.json({ ok: true });
  } catch (e) {
    console.error('[logSignupStep]', (e as any)?.message || e);
    return Response.json({ ok: false }, { status: 500 });
  }
});
