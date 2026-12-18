// SWITCHES THE IPHONE APP ASKS THE SERVER FOR (Dec 18 2026).
//
// From the build with its pages inside (src/lib/phonePlatform.js,
// pagesInsideApp), an iPhone keeps the pages it shipped with until Apple has
// passed a new build and the person has installed it. Anything that has to be
// turned on or off later without waiting for that lives here, as rows of the
// PhoneSwitch table, and the iPhone app asks for it once per open
// (src/lib/phoneSwitches.js keeps the answer for six hours). Anna, Dec 18
// 2026: "Would hate to have to update like tomorrow".
//
//   ios_min_build   the oldest iPhone build still allowed to run. 0 (no row):
//                   every build runs. Raised only at Anna's word, when an old
//                   build would break against a change here; that build then
//                   shows "Time to update" over everything.
//   ios_packs_live  true once the minute packs (notes_1h, notes_5h) exist in
//                   the App Store and RevenueCat (src/lib/minutePacks.js).
//
// TO SET ONE: add or change the PhoneSwitch row with that name (value as
// text: "14", "true"). No Publish is needed for a row. A NEW switch name
// needs this file and the pages, so it reaches iPhones with their next build.
//
// Takes no sign-in: the update screen has to work for someone who cannot sign
// in. It gives out only the names below and nothing about anybody. Any
// trouble reading the table answers the resting values, so a bad row can
// never stop a phone.

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

const RESTING: Record<string, number | boolean> = {
  ios_min_build: 0,
  ios_packs_live: false,
};

function read(name: string, value: unknown): number | boolean {
  const resting = RESTING[name];
  const text = String(value ?? '').trim().toLowerCase();
  if (typeof resting === 'boolean') return text === 'true';
  if (!/^[0-9]{1,6}$/.test(text)) return resting;
  return Number(text);
}

Deno.serve(async (req) => {
  if (req.method !== 'POST' && req.method !== 'GET') return Response.json({ ok: false }, { status: 405 });
  const switches: Record<string, number | boolean> = { ...RESTING };
  try {
    const base44 = createClientFromRequest(req);
    const rows = await base44.asServiceRole.entities.PhoneSwitch.list('-updated_date', 50);
    const seen = new Set<string>();
    for (const row of Array.isArray(rows) ? rows : []) {
      const name = String(row?.name || '').trim();
      // Newest row for a name wins; names this file doesn't know are ignored.
      if (!(name in RESTING) || seen.has(name)) continue;
      seen.add(name);
      switches[name] = read(name, row?.value);
    }
  } catch (_e) {
    // The resting values, above.
  }
  return Response.json({ ok: true, switches });
});
