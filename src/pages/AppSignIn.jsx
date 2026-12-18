import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { appParams } from "@/lib/app-params";
import { Button } from "@/components/ui/button";
import { Smartphone, Loader2, CheckCircle2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import FacebookIcon from "@/components/FacebookIcon";
import { AppleLogo } from "@/components/AppleSignIn";
import {
  BROWSER_SIDE_KEY, HANDOFF_ID, HANDOFF_KEY, HANDOFF_PROVIDERS, WAIT_MS, leaveSignInForApp,
} from "@/lib/browserSignIn";

// THE BROWSER'S HALF OF SIGNING IN TO THE PHONE APP (Dec 17 2026;
// src/lib/browserSignIn.js and base44/functions/signInHandoff have the story).
//
// BUILD 52 ON (the sheet). The app opens this page in a browser sheet on top
// of itself and says so in two ways: r=1 in the address (it can be sent back
// to), and the sheet's own word that this app opened it (document.referrer,
// "android-app://" and the app's package: a link somebody was sent can never
// carry that). Opened that way, the button is skipped: the person goes
// straight on to Google or Facebook. And once the sign-in is left for the
// app, this page sends them back into it (an adhdone://signin link that only
// the ADHDone app on this phone takes; nothing about the sign-in is in it),
// which closes the sheet. Chrome follows that link by itself when the person
// tapped something in the last few seconds (they just picked their account);
// when it doesn't, the "Back to ADHDone" button is there, and so is closing
// the sheet: the app signs in either way.
//
// The Android app opens this page in the phone's own browser when someone
// taps Continue with Google (or Facebook), because Google no longer lets
// people sign in inside the app's built-in browser. The person signs in here
// the ordinary way, and this page leaves the sign-in, locked, for the app.
//
// Two visits to the same address:
//  1. from the app, with ?p=google&id=...&k=... : what the app sent is kept
//     for this tab and one button is shown. A tap is asked for on purpose: a
//     link somebody was sent must not sign anybody in by itself.
//  2. back from Google, with nothing in the address: the sign-in is locked
//     with the app's key and left with the function. Then: "go back to the
//     app".
//
// THE IPHONE APP WITH ITS PAGES INSIDE (Dec 18 2026) opens this page too, in
// Apple's sign-in sheet, for Google, Facebook and Apple. An iPhone sheet gives
// this page no word about who opened it, so the button is always shown there,
// and the way back is the plain adhdone://signin link, which that sheet is
// waiting for and closes on.
//
// Opened any other way, it only says to open the app.

const keep = (v) => { try { sessionStorage.setItem(BROWSER_SIDE_KEY, JSON.stringify(v)); } catch (e) { /* shown as failed below */ } };
const kept = () => { try { return JSON.parse(sessionStorage.getItem(BROWSER_SIDE_KEY) || "null"); } catch (e) { return null; } };
const drop = () => { try { sessionStorage.removeItem(BROWSER_SIDE_KEY); } catch (e) { /* gone with the tab */ } };
// The end of a sign-in, enough to tell a new one from the one this browser already had.
const tail = (t) => (t ? String(t).slice(-24) : "");

const APP_PACKAGE = "co.median.android.odxqpdy";
// Back into the app. Chrome and the browsers built on it take the first
// form, which names the one app allowed to open; any other browser gets the
// plain link.
const backLink = () => {
  try {
    if (/Chrome\//.test(navigator.userAgent)) return `intent://signin/done#Intent;scheme=adhdone;package=${APP_PACKAGE};end`;
  } catch (e) { /* the plain link */ }
  return "adhdone://signin/done";
};
// The app's own sheet opened this page (see the top of the file).
const openedByApp = () => {
  try { return String(document.referrer || "").toLowerCase().startsWith(`android-app://${APP_PACKAGE}`); } catch (e) { return false; }
};

function fromApp() {
  try {
    const q = new URLSearchParams(window.location.search);
    const p = q.get("p") || "";
    const id = q.get("id") || "";
    const k = q.get("k") || "";
    if (!HANDOFF_PROVIDERS.includes(p) || !HANDOFF_ID.test(id) || !HANDOFF_KEY.test(k)) return null;
    return { p, id, k, r: q.get("r") === "1" };
  } catch (e) {
    return null;
  }
}

export default function AppSignIn() {
  // ask | working | done | failed | late | nothing
  const [state, setState] = useState("working");
  const [provider, setProvider] = useState("google");
  // The app can be sent back to (build 52 on).
  const [canReturn, setCanReturn] = useState(false);

  useEffect(() => {
    let off = false;
    (async () => {
      const sent = fromApp();
      if (sent) {
        // Visit 1. Whoever this browser was already signed in as is noted, so
        // only a sign-in made from here on is ever handed to the app.
        keep({ ...sent, at: Date.now(), had: tail(appParams.token) });
        try { window.history.replaceState({}, document.title, "/app-sign-in"); } catch (e) { /* the address just stays long */ }
        setProvider(sent.p);
        setCanReturn(!!sent.r);
        // The app's own sheet: straight on to Google or Facebook, no button.
        // Anything else (the browser app, a link somebody was sent): the
        // button, so a tap is always asked for.
        if (sent.r && openedByApp() && kept()?.id === sent.id) {
          setState("working");
          base44.auth.loginWithProvider(sent.p, "/app-sign-in");
          return;
        }
        setState("ask");
        return;
      }
      const mine = kept();
      if (!mine?.id || !mine?.k) { setState("nothing"); return; }
      setProvider(mine.p || "google");
      setCanReturn(!!mine.r);
      if (Date.now() - Number(mine.at || 0) > WAIT_MS) { drop(); setState("late"); return; }
      const token = appParams.token;
      // Back here without a new sign-in (they came back from Google's page):
      // the button again.
      if (!token || tail(token) === mine.had) { setState("ask"); return; }
      // Visit 2.
      try {
        const left = await leaveSignInForApp({ id: mine.id, k: mine.k, token });
        if (off) return;
        if (!left.ok) { setState(left.status === 410 || left.status === 409 ? "late" : "failed"); if (left.status === 410 || left.status === 409) drop(); return; }
        drop();
        // A browser that was not signed in to the website before is left that way.
        if (!mine.had) {
          try { localStorage.removeItem("base44_access_token"); localStorage.removeItem("token"); } catch (e) { /* it stays signed in */ }
        }
        setState("done");
        // Build 52 on: back into the app, which closes this sheet. One try;
        // the button on the "done" screen is the second way.
        if (mine.r) {
          try { window.location.href = backLink(); } catch (e) { /* the button */ }
        }
      } catch (e) {
        if (!off) setState("failed");
      }
    })();
    return () => { off = true; };
  }, []);

  const go = () => {
    const mine = kept();
    if (!mine) { setState("nothing"); return; }
    setState("working");
    base44.auth.loginWithProvider(mine.p, "/app-sign-in");
  };
  const again = () => {
    const mine = kept();
    if (!mine) { setState("nothing"); return; }
    setState("ask");
  };

  const name = provider === "facebook" ? "Facebook" : provider === "apple" ? "Apple" : "Google";
  const backButton = (
    <Button asChild className="w-full h-12 text-sm font-medium mt-6">
      <a href={backLink()}>Back to ADHDone</a>
    </Button>
  );

  if (state === "done" && canReturn) {
    return (
      <AuthLayout icon={CheckCircle2} title="You're signed in" subtitle="Taking you back to ADHDone">
        <div className="text-center">
          <CheckCircle2 className="w-14 h-14 mx-auto mb-4 text-green-600" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">If this page is still here, tap the button.</p>
          {backButton}
        </div>
      </AuthLayout>
    );
  }

  if (state === "done") {
    return (
      <AuthLayout icon={CheckCircle2} title="You're signed in" subtitle="One more step">
        <div className="text-center">
          <CheckCircle2 className="w-14 h-14 mx-auto mb-4 text-green-600" aria-hidden="true" />
          <p className="text-lg font-semibold text-foreground">Go back to the ADHDone app</p>
          <p className="text-sm text-muted-foreground mt-2">It signs you in on its own as soon as you open it.</p>
        </div>
      </AuthLayout>
    );
  }

  if (state === "working") {
    return (
      <AuthLayout icon={Smartphone} title="Signing you in" subtitle="Just a moment">
        <div className="flex justify-center py-4">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" aria-hidden="true" />
        </div>
      </AuthLayout>
    );
  }

  if (state === "ask") {
    return (
      <AuthLayout icon={Smartphone} title="Sign in to ADHDone" subtitle="Then you'll go back to the app">
        <Button variant="outline" className="w-full h-12 text-sm font-medium" onClick={go}>
          {provider === "facebook"
            ? <FacebookIcon className="w-5 h-5 mr-2" />
            : provider === "apple"
              ? <AppleLogo className="w-5 h-5 mr-2" />
              : <GoogleIcon className="w-5 h-5 mr-2" />}
          Continue with {name}
        </Button>
        <p className="text-xs text-muted-foreground text-center mt-4">
          Only continue if you just tapped this in the ADHDone app on this phone.
        </p>
      </AuthLayout>
    );
  }

  if (state === "late") {
    return (
      <AuthLayout icon={Smartphone} title="That took too long" subtitle="Nothing is wrong">
        <p className="text-sm text-muted-foreground text-center">
          Go back to the ADHDone app and tap Continue with {name} again.
        </p>
        {canReturn && backButton}
      </AuthLayout>
    );
  }

  if (state === "failed") {
    return (
      <AuthLayout icon={Smartphone} title="That didn't go through" subtitle="You can try again">
        <Button variant="outline" className="w-full h-12 text-sm font-medium" onClick={again}>
          Try again
        </Button>
        <p className="text-xs text-muted-foreground text-center mt-4">
          Or go back to the ADHDone app and sign up with your email.
        </p>
        {canReturn && backButton}
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={Smartphone} title="Open the ADHDone app" subtitle="This page is only for signing in from the app">
      <p className="text-sm text-muted-foreground text-center">
        Open ADHDone on your phone and sign in there.
      </p>
    </AuthLayout>
  );
}
