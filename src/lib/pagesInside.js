import { pagesInsideApp } from '@/lib/phonePlatform';

// THE IPHONE APP WITH ITS PAGES INSIDE (Dec 18 2026; phonePlatform.js,
// pagesInsideApp, has the story). Two small things every page there leans on.
//
// 1. PATHS THAT BELONG TO THE SERVER. On the website, logging out ends with
//    the browser being sent to /api/apps/auth/logout on "this site", and the
//    server sends it back to where it was. Inside the app there is no server
//    at that address: the app's own first page answers every address. So
//    before anything is drawn, an address that starts /api/ is settled here:
//    a log-out goes back to where it was asked from (and from there to the
//    log-in screen, now that nobody is signed in); anything else goes to the
//    log-in screen. The sign-in was already removed from the phone by the
//    time the address changed, so nothing is lost by not reaching a server.
//    Without this, Log out ended on "Page not found".
//
// 2. "IS THIS ADDRESS ONE OF MY OWN PAGES?" A page inside the app is at
//    capacitor://localhost, and for an address like that the browser reports
//    the origin of a URL as "null". So "same origin" is asked here as "same
//    scheme and same host", which is the same question on a website.

const mySite = () => `${window.location.protocol}//${window.location.host}`;

// The path (with its ?query) of one of this app's own pages, or null.
export function pathInsideApp(raw) {
  try {
    if (!raw) return null;
    const url = new URL(raw, mySite());
    if (url.protocol !== window.location.protocol || url.host !== window.location.host) return null;
    const path = url.pathname + url.search;
    if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\') || path.startsWith('/api/')) return null;
    return path;
  } catch (e) {
    return null;
  }
}

// true when the address was one of the server's and the page is on its way
// somewhere else; the caller then draws nothing.
export function settleServerPath() {
  try {
    if (!pagesInsideApp()) return false;
    const path = window.location.pathname || '';
    if (!path.startsWith('/api/')) return false;
    const loggedOut = /\/auth\/logout\/?$/.test(path);
    const from = loggedOut ? new URLSearchParams(window.location.search).get('from_url') : null;
    window.location.replace(pathInsideApp(from) || '/login');
    return true;
  } catch (e) {
    return false;
  }
}
