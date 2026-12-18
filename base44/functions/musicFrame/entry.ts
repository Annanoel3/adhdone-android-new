// THE MUSIC IN THE TIMERS, FOR THE IPHONE APP WITH ITS PAGES INSIDE (Dec 18 2026).
//
// YouTube only plays inside a page that has a web address: it wants to know
// which site is showing the video. The iPhone app's pages are inside the app
// (capacitor://localhost, src/lib/phonePlatform.js pagesInsideApp) and have no
// address to give, so the player there shows "Error 153" (Apple's developer
// forum thread 805982 and Ionic's forum, Nov 2025; the fix both describe is a
// small page at a real address that holds the player). This is that page: it
// holds the YouTube player and nothing else, and it is served from here, so
// YouTube is told an address. src/components/focus/RoyaltyFreeMusicPlayer.jsx
// points its frame here on that iPhone app only; the website and Android
// still show YouTube's own address.
//
// The page carries no script of its own and takes nothing from the person: no
// sign-in, no cookies, nothing written anywhere. It only shows the videos the
// music player lists (VIDEOS, the same ids as in RoyaltyFreeMusicPlayer.jsx),
// so it can't be used to show anything else from this app's address. A NEW
// playlist needs its id added here as well as there.

const VIDEOS = new Set([
  'qte40ow045U', // Ghibli Music
  'Cz-j53kiiKY', // Lofi Bossa Nova Jazz Mix
  'pHuKEK1YBFs', // Dark Ocean House Hustle
  'Gp0qjHo8zDw', // Dark Jungle House Hustle
  'jfKfPfyJRdk', // Lo-Fi Study Mix
  'Aw_vZ-1ol_0', // Smooth Jazz
  'DZpPhCGoPLg', // Ambient Chill Music
]);

const page = (id: string) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>Music</title>
<style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%;display:block}</style>
</head>
<body>
<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1" title="Music" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
</body>
</html>`;

Deno.serve((req) => {
  if (req.method !== 'GET') return new Response('', { status: 405 });
  let id = '';
  try { id = new URL(req.url).searchParams.get('v') || ''; } catch (_e) { id = ''; }
  if (!VIDEOS.has(id)) return new Response('', { status: 404 });
  return new Response(page(id), {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': 'public, max-age=3600',
    },
  });
});
