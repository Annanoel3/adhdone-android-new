import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { signupStep } from "@/lib/signupTrack";
import {
  pendingBrowserSignIn, onBrowserSignInChange, checkBrowserSignIn, cancelBrowserSignIn, reopenBrowserSignIn,
  closeBrowserSheet,
} from "@/lib/browserSignIn";

// THE APP'S HALF OF SIGNING IN THROUGH THE PHONE'S BROWSER (Dec 17 2026;
// src/lib/browserSignIn.js has the story).
//
// While the app is waiting for a sign-in that is happening in the phone's
// browser, this covers whatever sign-up or log-in screen is underneath with
// one plain message, and keeps asking whether the browser has finished. When
// the sign-in arrives the app opens signed in. It also works if the phone
// closed the app while the browser was in front: what it is waiting for is
// kept on the phone.
//
// THE BROWSER APP (builds 43 to 51, way "browser"). It asks the moment the
// person is back in the app, then every few seconds for two minutes; after
// that it waits for a tap, so a phone left on this screen is not calling the
// server all day.
//
// THE SHEET (build 52 on, way "tab"). The browser is a sheet on top of the
// app, so the person only sees this screen again when the sheet is gone.
//  - Under the sheet it keeps asking (two minutes at most). The moment the
//    sign-in is there it closes the sheet itself, in case the page's own
//    "back to the app" did not go through.
//  - Back on screen with the sign-in there: signed in, straight away.
//  - Back on screen without it: they closed the sheet. It looks a few more
//    seconds (the page may have been half way through leaving it), then
//    steps aside, and the sign-up or log-in screen is there again as it was.
//
// THE IPHONE APP WITH ITS PAGES INSIDE (Dec 18 2026) uses the sheet too
// (Apple's sign-in sheet). The page under an iPhone sheet is not told that it
// was covered or uncovered, so the app says so itself: NotifyBridge sends
// "signInSheetClosed" when the sheet is gone, with returned true when the
// sign-in page sent the person back and false when they closed it. On true
// it looks straight away; on false it looks once and steps aside.
//
// Shows nothing at all unless a sign-in through the browser is under way.

const EVERY_MS = 4000;
const QUICK_FOR_MS = 2 * 60 * 1000;
// The sheet: once the app is back on screen, when it looks again, and when it
// decides the sheet was closed without a sign-in.
const SHEET_LOOKS_MS = [1500, 3500];
const SHEET_GIVE_UP_MS = 6000;

const hidden = () => document.visibilityState === "hidden";

export default function BrowserSignInGate() {
  const { isAuthenticated } = useAuth();
  const [pending, setPending] = useState(() => pendingBrowserSignIn());
  // waiting | slow | gone | done
  const [state, setState] = useState("waiting");
  // The sheet covered the app and the app is on screen again.
  const [sheetBack, setSheetBack] = useState(false);
  const startedRef = useRef(Date.now());
  const coveredRef = useRef(false);
  const idRef = useRef(pending?.id || null);

  useEffect(() => onBrowserSignInChange(() => {
    const p = pendingBrowserSignIn();
    // A new sign-in (not the same one learning which way it opened).
    if (p && p.id !== idRef.current) {
      startedRef.current = Date.now();
      coveredRef.current = false;
      setSheetBack(false);
      setState("waiting");
    }
    idRef.current = p?.id || null;
    setPending(p);
  }), []);

  // Signed in some other way while one was waiting: it is no longer wanted.
  useEffect(() => {
    if (isAuthenticated && pendingBrowserSignIn()) cancelBrowserSignIn();
  }, [isAuthenticated]);

  // Coming back to the app fires more than one "you're back" signal at the
  // same moment, and each one looks. They all get the same answer, so the
  // ending is acted on (and written down) once per sign-in, not once per
  // signal. (Dec 17 2026: every finished sign-in was being recorded twice.)
  const endedRef = useRef(null);
  const look = useCallback(async () => {
    const id = pendingBrowserSignIn()?.id;
    if (!id) return;
    const r = await checkBrowserSignIn();
    if (r.state === "done" || r.state === "gone") {
      if (endedRef.current === id) return;
      endedRef.current = id;
    }
    if (r.state === "done") {
      signupStep("browser_done");
      setState("done");
      closeBrowserSheet();
      window.location.replace(r.returnTo || "/");
    } else if (r.state === "gone") {
      signupStep("browser_left", "ran out");
      closeBrowserSheet();
      setState("gone");
    } else if (r.state === "none") {
      setPending(null);
    }
  }, []);

  const viaSheet = pending?.way === "tab";
  const over = state === "gone" || state === "done";
  useEffect(() => {
    if (!pending || isAuthenticated || over) return undefined;
    let timers = [];
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    // The sheet was closed and no sign-in came: one last look, then step aside.
    const closedSheet = async () => {
      await look();
      if (!pendingBrowserSignIn()) return;
      signupStep("browser_left", "closed");
      cancelBrowserSignIn();
      setState("waiting");
      setSheetBack(false);
      setPending(null);
    };
    const back = () => {
      if (hidden()) {
        coveredRef.current = true;
        clear();
        setSheetBack(false);
        return;
      }
      look();
      if (viaSheet && coveredRef.current && !timers.length) {
        setSheetBack(true);
        timers = [
          ...SHEET_LOOKS_MS.map((ms) => setTimeout(look, ms)),
          setTimeout(closedSheet, SHEET_GIVE_UP_MS),
        ];
      }
    };
    back();
    document.addEventListener("visibilitychange", back);
    document.addEventListener("resume", back);
    window.addEventListener("focus", back);
    // The iPhone sheet's own word that it is gone (see the top of the file).
    let sheetGone = null;
    if (viaSheet) {
      try {
        sheetGone = window.Capacitor?.Plugins?.NotifyBridge?.addListener?.("signInSheetClosed", (e) => {
          coveredRef.current = true;
          if (e?.returned === false) { clear(); closedSheet(); return; }
          back();
        }) || null;
      } catch (e) {
        sheetGone = null;
      }
    }
    const timer = setInterval(() => {
      const quick = Date.now() - startedRef.current <= QUICK_FOR_MS;
      if (hidden()) {
        coveredRef.current = true;
        // Under the sheet: keep asking, so the app can close it itself.
        if (viaSheet && quick) look();
        return;
      }
      // Back from the sheet: the timers above have it.
      if (viaSheet && coveredRef.current) return;
      if (!quick) { setState("slow"); return; }
      look();
    }, EVERY_MS);
    return () => {
      document.removeEventListener("visibilitychange", back);
      document.removeEventListener("resume", back);
      window.removeEventListener("focus", back);
      Promise.resolve(sheetGone).then((h) => h?.remove?.()).catch(() => {});
      clearInterval(timer);
      clear();
    };
  }, [pending, viaSheet, isAuthenticated, over, look]);

  if (isAuthenticated) return null;
  if (!pending && state !== "gone" && state !== "done") return null;

  const name = pending?.provider === "facebook" ? "Facebook" : pending?.provider === "apple" ? "Apple" : "Google";
  const useEmail = () => { signupStep("browser_left", "email"); cancelBrowserSignIn(); setState("waiting"); setPending(null); };
  const close = () => { setState("waiting"); setPending(null); };
  const again = () => {
    startedRef.current = Date.now();
    coveredRef.current = false;
    setSheetBack(false);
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
        {(state === "waiting" || state === "slow") && viaSheet && sheetBack && (
          <>
            <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin text-muted-foreground" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-foreground">Signing you in</h1>
            <p className="text-muted-foreground mt-2">Just a moment.</p>
          </>
        )}
        {(state === "waiting" || state === "slow") && !(viaSheet && sheetBack) && (
          <>
            {state === "waiting" && <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin text-muted-foreground" aria-hidden="true" />}
            <h1 className="text-2xl font-bold text-foreground">{viaSheet ? `Sign in with ${name}` : "Finish in your browser"}</h1>
            <p className="text-muted-foreground mt-2">
              {viaSheet
                ? `Pick your ${name} account in the window that just opened. This screen signs you in on its own.`
                : `Sign in with ${name} in the browser that just opened, then come back here. This screen signs you in on its own.`}
            </p>
            {state === "slow" && (
              <Button className="w-full h-12 font-medium mt-6" onClick={checkNow}>I've signed in</Button>
            )}
            <Button variant="outline" className="w-full h-12 font-medium mt-6" onClick={again}>{viaSheet ? "Open it again" : "Open the browser again"}</Button>
            <Button variant="ghost" className="w-full h-12 font-medium mt-2" onClick={useEmail}>Use email instead</Button>
          </>
        )}
      </div>
    </div>
  );
}
