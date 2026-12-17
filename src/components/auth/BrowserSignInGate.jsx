import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { signupStep } from "@/lib/signupTrack";
import {
  pendingBrowserSignIn, onBrowserSignInChange, checkBrowserSignIn, cancelBrowserSignIn, reopenBrowserSignIn,
} from "@/lib/browserSignIn";

// THE APP'S HALF OF SIGNING IN THROUGH THE PHONE'S BROWSER (Dec 17 2026,
// TEMPORARY; src/lib/browserSignIn.js has the story).
//
// While the app is waiting for a sign-in that is happening in the phone's
// browser, this covers whatever sign-up or log-in screen is underneath with
// one plain message, and keeps asking whether the browser has finished. It
// asks the moment the person is back in the app, then every few seconds for
// two minutes; after that it waits for a tap, so a phone left on this screen
// is not calling the server all day. When the sign-in arrives the app opens
// signed in. It also works if the phone closed the app while the browser was
// in front: what it is waiting for is kept on the phone.
//
// Shows nothing at all unless a sign-in through the browser is under way.

const EVERY_MS = 4000;
const QUICK_FOR_MS = 2 * 60 * 1000;

export default function BrowserSignInGate() {
  const { isAuthenticated } = useAuth();
  const [pending, setPending] = useState(() => pendingBrowserSignIn());
  // waiting | slow | gone | done
  const [state, setState] = useState("waiting");
  const startedRef = useRef(Date.now());

  useEffect(() => onBrowserSignInChange(() => {
    const p = pendingBrowserSignIn();
    setPending(p);
    if (p) { startedRef.current = Date.now(); setState("waiting"); }
  }), []);

  // Signed in some other way while one was waiting: it is no longer wanted.
  useEffect(() => {
    if (isAuthenticated && pendingBrowserSignIn()) cancelBrowserSignIn();
  }, [isAuthenticated]);

  const look = useCallback(async () => {
    if (!pendingBrowserSignIn()) return;
    const r = await checkBrowserSignIn();
    if (r.state === "done") {
      signupStep("browser_done");
      setState("done");
      window.location.replace(r.returnTo || "/");
    } else if (r.state === "gone") {
      signupStep("browser_left", "ran out");
      setState("gone");
    } else if (r.state === "none") {
      setPending(null);
    }
  }, []);

  const over = state === "gone" || state === "done";
  useEffect(() => {
    if (!pending || isAuthenticated || over) return undefined;
    const back = () => { if (document.visibilityState !== "hidden") look(); };
    look();
    document.addEventListener("visibilitychange", back);
    document.addEventListener("resume", back);
    window.addEventListener("focus", back);
    const timer = setInterval(() => {
      if (document.visibilityState === "hidden") return;
      if (Date.now() - startedRef.current > QUICK_FOR_MS) { setState("slow"); return; }
      look();
    }, EVERY_MS);
    return () => {
      document.removeEventListener("visibilitychange", back);
      document.removeEventListener("resume", back);
      window.removeEventListener("focus", back);
      clearInterval(timer);
    };
  }, [pending, isAuthenticated, over, look]);

  if (isAuthenticated) return null;
  if (!pending && state !== "gone" && state !== "done") return null;

  const name = pending?.provider === "facebook" ? "Facebook" : "Google";
  const useEmail = () => { signupStep("browser_left", "email"); cancelBrowserSignIn(); setState("waiting"); setPending(null); };
  const close = () => { setState("waiting"); setPending(null); };
  const again = () => {
    startedRef.current = Date.now();
    setState("waiting");
    reopenBrowserSignIn().catch(() => {});
  };
  const checkNow = () => { startedRef.current = Date.now(); setState("waiting"); look(); };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background px-4" role="dialog" aria-modal="true" aria-label={`Signing in with ${name}`}>
      <div className="w-full max-w-md bg-card rounded-2xl shadow-sm border border-border p-8 text-center">
        {state === "done" && (
          <>
            <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-600" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-foreground">You're signed in</h1>
          </>
        )}
        {state === "gone" && (
          <>
            <h1 className="text-2xl font-bold text-foreground">That took too long</h1>
            <p className="text-muted-foreground mt-2">Nothing is wrong. Tap the sign-in button again, or use your email.</p>
            <Button className="w-full h-12 font-medium mt-6" onClick={close}>OK</Button>
          </>
        )}
        {(state === "waiting" || state === "slow") && (
          <>
            {state === "waiting" && <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin text-muted-foreground" aria-hidden="true" />}
            <h1 className="text-2xl font-bold text-foreground">Finish in your browser</h1>
            <p className="text-muted-foreground mt-2">
              Sign in with {name} in the browser that just opened, then come back here. This screen signs you in on its own.
            </p>
            {state === "slow" && (
              <Button className="w-full h-12 font-medium mt-6" onClick={checkNow}>I've signed in</Button>
            )}
            <Button variant="outline" className="w-full h-12 font-medium mt-6" onClick={again}>Open the browser again</Button>
            <Button variant="ghost" className="w-full h-12 font-medium mt-2" onClick={useEmail}>Use email instead</Button>
          </>
        )}
      </div>
    </div>
  );
}
