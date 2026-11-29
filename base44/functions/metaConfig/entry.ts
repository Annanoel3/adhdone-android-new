// FACEBOOK (META) CLIENT TOKEN FOR THE PHONE APPS (Nov 29 2026).
//
// Meta's SDK needs the app's client token to start. Meta's own docs call it
// "not meant to be a secret": it ships inside every app that uses the SDK.
// Anna pastes it ONCE, as the Base44 secret FACEBOOK_CLIENT_TOKEN, and both
// phone apps get it from here (src/lib/metaEvents.js hands it to
// MetaEvents.start()), so no phone build has to carry it and no other place
// has to hold it. Until the secret is there this answers an empty token and the
// phone apps send nothing to Meta.
//
// Called before anyone has an account (an install from an ad counts even if
// no account is ever made), so it takes no sign-in. It reads nothing and
// writes nothing: the app id (public, in every Facebook ad link) and the token.

const APP_ID = '1355045976615343';

Deno.serve(async (req) => {
  if (req.method !== 'POST' && req.method !== 'GET') return Response.json({ ok: false }, { status: 405 });
  const token = String(Deno.env.get('FACEBOOK_CLIENT_TOKEN') || '').trim();
  return Response.json({ ok: !!token, app_id: APP_ID, client_token: token });
});
