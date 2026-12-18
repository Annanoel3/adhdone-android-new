import type { CapacitorConfig } from '@capacitor/cli';

// THE IPHONE APP WITH ITS PAGES INSIDE (Dec 18 2026).
//
// Up to build 9 the iPhone app was a window onto adhdone.space (server.url
// below), the same as Android. Apple's review turned that down within seconds
// each time (Anna, Dec 18 2026: "A bot is doing those reviews and seeing that
// its an app pointing at a url"), so the iPhone build now packs the pages
// into the app: codemagic.yaml builds them into dist/ and sets
// ADHDONE_IOS_PAGES_INSIDE=1 for `npx cap sync ios`, and with that set this
// file leaves server.url out, so the app opens its own copy of the pages
// (capacitor://localhost) and only the data comes over the internet. Her
// yes: "Yes on adhdone and gencare." (YES_LIST.md). What the pages do
// differently there is listed in src/lib/phonePlatform.js (pagesInsideApp).
//
// ANDROID IS NOT TOUCHED BY THIS. Nothing sets that variable for an Android
// build, so Android keeps loading adhdone.space exactly as before.
//
// With the pages inside there is no allowNavigation list on purpose: the
// app's own pages never send the whole screen to another site (signing in
// with Google, Apple or Facebook opens Apple's sign-in sheet,
// NotifyBridge.openSignIn), and a link to anywhere else opens in Safari.
const iosPagesInside = process.env.ADHDONE_IOS_PAGES_INSIDE === '1';

const config: CapacitorConfig = {
  appId: 'co.median.android.odxqpdy',
  appName: 'ADHDone',
  webDir: 'dist',
  server: iosPagesInside ? {
    cleartext: false,
    androidScheme: 'https',
  } : {
    url: 'https://adhdone.space',
    // The page the iPhone app shows when adhdone.space can't load (no signal):
    // public/offline.html, copied into the app by the Codemagic build. Android
    // shows its own page (MainActivity) and doesn't use this.
    errorPath: 'offline.html',
    cleartext: false,
    androidScheme: 'https',
    allowNavigation: [
      '*.base44.app',
      'base44.app',
      // Google (and Apple) hand the sign-in back to Base44 at
      // app.base44.com/api/apps/auth/callback — .com, not .app. With only
      // base44.app listed, the iPhone app opened that callback in Safari and
      // the whole app carried on there, address bar and all (Anna, Nov 4 2026:
      // "Why does it say the address at the bottom on iphone"; a fresh account
      // signing in with Google). Android keeps every hop in its own WebView.
      'app.base44.com',
      '*.base44.com',
      'base44.com',
      'accounts.google.com',
      '*.google.com',
      // Google's sign-in bounces through here once on a phone with no Google
      // session yet (SetSID), on its way back to accounts.google.com.
      'accounts.youtube.com',
      'adhdone.space',
      // Sign in with Apple (App Store guideline 4.8) opens Apple's page in the app.
      'appleid.apple.com',
      'idmsa.apple.com',
      // "Continue with Facebook" on the iPhone (Anna, Nov 29 2026: "Make continue
      // with fb ... big on iphone"). Until this, Facebook's page opened in Safari
      // and the app never heard back (Oct 30 2026), so the button was hidden
      // there. Kept in the app now, like Google and Apple; the sign-in pages show
      // the button only on a build that has this (SocialSignInButtons.jsx).
      'facebook.com',
      '*.facebook.com',
    ],
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#ffffff',
      showSpinner: false,
      androidSplashResourceName: 'splash',
    },
    StatusBar: {
      style: 'DEFAULT',
      backgroundColor: '#ffffff',
    },
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  // The iPhone app (ios/, built on Codemagic; see IOS_PLAN.md). Its pages are
  // inside the app from the build after 9 (see the top of this file); the
  // native pieces are in ios/App/ADHDoneNative.
  ios: {
    contentInset: 'automatic',
    // Google's sign-in page refuses "embedded" browsers; a Safari-like agent is
    // what the Android shell does too (it strips the "; wv" marker).
    overrideUserAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1 ADHDone',
  },
};

export default config;
