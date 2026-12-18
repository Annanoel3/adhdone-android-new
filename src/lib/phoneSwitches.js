import { appParams } from '@/lib/app-params';

// SWITCHES THE IPHONE APP ASKS THE SERVER FOR (Dec 18 2026).
//
// From the build with its pages inside (phonePlatform.js, pagesInsideApp), an
// iPhone only gets new pages through a new build from Apple. Anything that
// has to be turned on or off later without waiting for Apple is kept on the
// server instead and asked for here (the phoneSwitches function, which reads
// the PhoneSwitch table). Anna, Dec 18 2026: "Would hate to have to update
// like tomorrow".
//
//   ios_min_build   the oldest iPhone build still allowed to run. 0: every
//                   build runs. Raised only when an old build would break
//                   (components/shared/PagesInsideScreens.jsx, the update screen).
//   ios_packs_live  true once the minute packs exist in the App Store
//                   (src/lib/minutePacks.js).
//
// Asked once per open, only by the iPhone app, and kept on the phone for six
// hours. No sign-in: the update screen has to work for someone who can't sign
// in. When the server can't be reached, the last answer is used, or nothing:
// with nothing, no switch is on and no screen is shown.

const KEY = 'adhd_phone_switches';
const KEEP_MS = 6 * 60 * 60 * 1000;

let asking = null;

export function loadPhoneSwitches() {
  if (asking) return asking;
  asking = (async () => {
    let kept = null;
    try { kept = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* asked below */ }
    if (kept?.data && Date.now() - Number(kept.at || 0) < KEEP_MS) return kept.data;
    try {
      const url = `${appParams.serverUrl || 'https://base44.app'}/api/apps/${appParams.appId}/functions/phoneSwitches`;
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const data = await r.json();
      if (r.ok && data?.ok && data.switches && typeof data.switches === 'object') {
        try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: data.switches })); } catch (e) { /* asked again next open */ }
        return data.switches;
      }
    } catch (e) {
      // No answer: the last one, below.
    }
    return kept?.data || {};
  })();
  return asking;
}
