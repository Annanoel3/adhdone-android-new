import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { appParams } from "@/lib/app-params";
import { Button } from "@/components/ui/button";
import { Smartphone, Loader2, CheckCircle2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import FacebookIcon from "@/components/FacebookIcon";
import {
  BROWSER_SIDE_KEY, HANDOFF_ID, HANDOFF_KEY, HANDOFF_PROVIDERS, WAIT_MS, leaveSignInForApp,
} from "@/lib/browserSignIn";

// THE BROWSER'S HALF OF SIGNING IN TO THE PHONE APP (Dec 17 2026, TEMPORARY;
// src/lib/browserSignIn.js and base44/functions/signInHandoff have the story).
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
// Opened any other way, it only says to open the app.

const keep = (v) => { try { sessionStorage.setItem(BROWSER_SIDE_KEY, JSON.stringify(v)); } catch (e) { /* shown as failed below */ } };
const kept = () => { try { return JSON.parse(sessionStorage.getItem(BROWSER_SIDE_KEY) || "null"); } catch (e) { return null; } };
const drop = () => { try { sessionStorage.removeItem(BROWSER_SIDE_KEY); } catch (e) { /* gone with the tab */ } };
// The end of a sign-in, enough to tell a new one from the one this browser already had.
const tail = (t) => (t ? String(t).slice(-24) : "");

function fromApp() {
  try {
    const q = new URLSearchParams(window.location.search);
    const p = q.get("p") || "";
    const id = q.get("id") || "";
    const k = q.get("k") || "";
    if (!HANDOFF_PROVIDERS.includes(p) || !HANDOFF_ID.test(id) || !HANDOFF_KEY.test(k)) return null;
    return { p, id, k };
  } catch (e) {
    return null;
  }
}

export default function AppSignIn() {
  // ask | working | done | failed | late | nothing
  const [state, setState] = useState("working");
  const [provider, setProvider] = useState("google");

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
        setState("ask");
        return;
      }
      const mine = kept();
      if (!mine?.id || !mine?.k) { setState("nothing"); return; }
      setProvider(mine.p || "google");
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

  const name = provider === "facebook" ? "Facebook" : "Google";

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
