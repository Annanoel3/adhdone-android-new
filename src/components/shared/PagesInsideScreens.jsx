import React, { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { WifiOff, Loader2, ArrowUpCircle } from "lucide-react";
import { pagesInsideApp } from "@/lib/phonePlatform";
import { loadPhoneSwitches } from "@/lib/phoneSwitches";

// TWO SCREENS ONLY THE IPHONE APP WITH ITS PAGES INSIDE EVER SHOWS (Dec 18
// 2026; phonePlatform.js, pagesInsideApp, has the story). Nothing here is
// drawn on the website, on Android, or on an iPhone build that still loads
// the website.

// NO CONNECTION. While the iPhone app was a window onto the website, opening
// it with no signal showed the phone's own "can't load" page. With the pages
// inside the app they always load, and it is the first question to the server
// ("who is signed in?") that fails. Without this screen that failure read as
// "nobody is signed in", and someone who was signed in got the log-in screen.
// It tries again by itself when the phone says it is back online and when the
// person comes back to the app.
export function NoConnectionScreen({ onRetry }) {
  const [trying, setTrying] = useState(false);

  const retry = useCallback(async () => {
    setTrying(true);
    try { await onRetry?.(); } catch (e) { /* still no connection: this screen stays */ }
    setTrying(false);
  }, [onRetry]);

  useEffect(() => {
    const back = () => { if (document.visibilityState !== "hidden") retry(); };
    window.addEventListener("online", retry);
    document.addEventListener("visibilitychange", back);
    return () => {
      window.removeEventListener("online", retry);
      document.removeEventListener("visibilitychange", back);
    };
  }, [retry]);

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-background px-4" role="alert">
      <div className="w-full max-w-md bg-card rounded-2xl shadow-sm border border-border p-8 text-center">
        <WifiOff className="w-12 h-12 mx-auto mb-4 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-foreground">No connection</h1>
        <p className="text-muted-foreground mt-2">
          ADHDone couldn't reach the internet. Check your connection and try again.
        </p>
        <Button className="w-full h-12 font-medium mt-6" onClick={retry} disabled={trying}>
          {trying && <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />}
          Try again
        </Button>
      </div>
    </div>
  );
}

// TIME TO UPDATE. Off unless the server says so (src/lib/phoneSwitches.js,
// ios_min_build, 0 by default). It exists because an iPhone build now keeps
// the pages it shipped with: if one ever has to stop being used (it would
// break against a change on the server), this is the only way to tell it.
// Shown over everything, signed in or not; the one button opens ADHDone's
// App Store page. A build that doesn't say its number is never stopped.
export function IPhoneUpdateGate() {
  const [needed, setNeeded] = useState(false);

  useEffect(() => {
    if (!pagesInsideApp()) return undefined;
    let off = false;
    loadPhoneSwitches().then((s) => {
      if (off) return;
      const oldest = Number(s?.ios_min_build) || 0;
      let mine = 0;
      try { mine = Number(window.ADHDoneIPhone?.build) || 0; } catch (e) { mine = 0; }
      if (oldest > 0 && mine > 0 && mine < oldest) setNeeded(true);
    }).catch(() => {});
    return () => { off = true; };
  }, []);

  if (!needed) return null;

  const openStore = () => {
    try { window.Capacitor?.Plugins?.NotifyBridge?.openPlayStore?.(); } catch (e) { /* they open the App Store themselves */ }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-background px-4" role="dialog" aria-modal="true" aria-label="Update ADHDone">
      <div className="w-full max-w-md bg-card rounded-2xl shadow-sm border border-border p-8 text-center">
        <ArrowUpCircle className="w-12 h-12 mx-auto mb-4 text-primary" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-foreground">Time to update</h1>
        <p className="text-muted-foreground mt-2">
          This version of ADHDone is too old to keep working. Update it in the App Store and you're right back in.
        </p>
        <Button className="w-full h-12 font-medium mt-6" onClick={openStore}>Update ADHDone</Button>
      </div>
    </div>
  );
}
