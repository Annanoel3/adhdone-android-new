import React, { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { usePopupTurn } from "@/components/onboarding/onboardingSurface";
import { persistOnboardingFlag } from "@/components/onboarding/onboardingSync";
import { phonePlatform } from "@/lib/phonePlatform";
import { goalLook, dialogLook } from "./goalsTheme";

// TEMPORARY, for the weeks after Goals opened to everyone (Anna, Dec 18 2026:
// "When someone visits the goals page for the first time, do a popup that says
// this feature is new and direct them to an easy to find temporary feedback
// button on the goals page should they encounter issues or have suggestions").
// It comes off at her word: take this file out and its one line in
// pages/Goals.jsx.
//
// Two things, both only on the My Goals page:
// 1. The bar under the page's title, with the Feedback button. The button
//    opens one box to type in. What they send is saved (UserFeedback, reason
//    "goals") and emailed to the same address the Feedback page in Settings
//    writes to. Saved OR emailed counts as sent; when neither worked their
//    words stay in the box and it says so.
// 2. Once per person, the first time they are on the page: a popup saying
//    Goals is new and where the Feedback button is. It waits its turn like
//    every popup that opens on its own (usePopupTurn), and is counted as seen
//    once it is actually on screen (the account's onboarding_flags, and this
//    phone under the account's own id so a second person on the same phone
//    still gets theirs), so it never comes back.
const FLAG = "goals_new_seen";
const FEEDBACK_TO = "mediocreatbestdev@outlook.com";

const hereKey = (user) => `${FLAG}:${user?.id || String(user?.email || "").toLowerCase()}`;
function seenHere(user) {
  try { return localStorage.getItem(hereKey(user)) === "1"; } catch (e) { return false; }
}

export default function GoalsNewFeedback({ user, theme, specialMode }) {
  const L = goalLook(theme, specialMode);
  const D = dialogLook(theme, specialMode);

  // ── the first-visit popup ──
  // Decided once, when the account loads, and then held: marking it seen
  // must not make it close itself.
  const [isNewHere, setIsNewHere] = useState(false);
  const decided = useRef(false);
  useEffect(() => {
    if (decided.current || !user?.email) return;
    decided.current = true;
    const flags = Array.isArray(user?.onboarding_flags) ? user.onboarding_flags : [];
    if (!flags.includes(FLAG) && !seenHere(user)) setIsNewHere(true);
  }, [user]);

  // ── the feedback box ──
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  // The popup points at the button, so it stays down while the box is open.
  const newShown = usePopupTurn(isNewHere && !open, { name: "GoalsNewPopup" });
  const markSeen = () => {
    try { localStorage.setItem(hereKey(user), "1"); } catch (e) { /* the account flag still saves */ }
    persistOnboardingFlag(FLAG);
  };
  useEffect(() => {
    if (newShown) markSeen();
  }, [newShown]);
  const closeNew = () => setIsNewHere(false);

  const openBox = () => {
    // They found the button before the popup had its turn: nothing left for
    // it to point at.
    if (isNewHere) markSeen();
    setIsNewHere(false);
    setSent(false);
    setError("");
    setOpen(true);
  };
  const closeBox = () => {
    if (sending) return;
    setOpen(false);
  };

  const send = async () => {
    const words = text.trim().slice(0, 4000);
    if (!words || sending) return;
    setSending(true);
    setError("");
    let saved = false;
    try {
      await base44.entities.UserFeedback.create({ feedback_type: "general", reason: "goals", detailed_feedback: words });
      saved = true;
    } catch (e) {
      console.error("[GoalsNewFeedback] saving the feedback failed:", e);
    }
    let mailed = false;
    try {
      await base44.integrations.Core.SendEmail({
        to: FEEDBACK_TO,
        subject: "Goals feedback - ADHDone",
        from_name: "ADHDone Feedback",
        body: [
          "GOALS FEEDBACK",
          "",
          words,
          "",
          `From: ${user?.full_name || ""} <${user?.email || ""}>`,
          `Phone: ${phonePlatform()}`,
          `Screen: ${window.innerWidth}x${window.innerHeight}`,
          `When: ${new Date().toISOString()}`,
        ].join("\n"),
      });
      mailed = true;
    } catch (e) {
      console.error("[GoalsNewFeedback] emailing the feedback failed:", e);
    }
    setSending(false);
    if (saved || mailed) {
      setText("");
      setSent(true);
    } else {
      setError("That didn't send. Check your connection and try again.");
    }
  };

  return (
    <>
      <div className={`mb-5 px-4 py-3 rounded-2xl flex items-center gap-3 ${L.card}`} data-goals-feedback-bar>
        <MessageCircle className={`w-4 h-4 flex-shrink-0 ${L.accent}`} aria-hidden="true" />
        <p className={`flex-1 min-w-0 text-sm ${L.soft}`}>
          <span className={`font-semibold ${L.title}`}>Goals is new.</span> Found a problem or have an idea?
        </p>
        <Button type="button" onClick={openBox} className={`rounded-xl h-9 px-4 text-sm font-semibold flex-shrink-0 ${L.primary}`}>
          Feedback
        </Button>
      </div>

      <Dialog open={newShown} onOpenChange={(o) => { if (!o) closeNew(); }}>
        <DialogContent className={`max-w-sm w-[calc(100vw-2rem)] rounded-2xl ${D.surface}`}>
          <DialogHeader className="text-left">
            <DialogTitle className={D.title}>Goals is new</DialogTitle>
            <DialogDescription className={D.muted}>
              This feature just came out. If something doesn't work, or you have an idea for it, tap Feedback at the top of this page. I read every one.
            </DialogDescription>
          </DialogHeader>
          <Button type="button" onClick={closeNew} className="w-full bg-violet-600 hover:bg-violet-700 text-white">
            Got it
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={open} onOpenChange={(o) => { if (!o) closeBox(); }}>
        <DialogContent className={`max-w-sm w-[calc(100vw-2rem)] rounded-2xl overflow-x-hidden [&>*]:min-w-0 ${D.surface}`}>
          {sent ? (
            <>
              <DialogHeader className="text-left">
                <DialogTitle className={D.title}>Thank you!</DialogTitle>
                <DialogDescription className={D.muted}>Your feedback was sent.</DialogDescription>
              </DialogHeader>
              <Button type="button" onClick={closeBox} className="w-full bg-violet-600 hover:bg-violet-700 text-white">
                Close
              </Button>
            </>
          ) : (
            <>
              <DialogHeader className="text-left min-w-0">
                <DialogTitle className={D.title}>Feedback on Goals</DialogTitle>
                <DialogDescription className={D.muted}>
                  What went wrong, or what would make Goals better?
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); send(); }}>
                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type here"
                  aria-label="Your feedback on Goals"
                  maxLength={4000}
                  className={`min-h-[110px] text-sm ${D.field}`}
                />
                {error && <p role="alert" className={`text-sm ${D.error}`}>{error}</p>}
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" onClick={closeBox} disabled={sending} className={`flex-1 ${D.muted}`}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={!text.trim() || sending} className="flex-1 bg-violet-600 hover:bg-violet-700 text-white">
                    {sending ? (<><Loader2 className="w-4 h-4 mr-1 animate-spin" />Sending…</>) : "Send"}
                  </Button>
                </div>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
