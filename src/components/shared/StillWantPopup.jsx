import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";
import { usePopupTurn } from "@/components/onboarding/onboardingSurface";
import { winLook } from "@/components/wins/winsTheme";
import { refreshAlarms } from "@/components/utils/widgetBridge";

// The day-7 question (Anna, Nov 29 2026). When Smart Reminders about one task
// have gone out on 6 days and it still isn't done, cronSmartTaskNudge sends
// one question in place of a reminder (DAYS OF REMINDERS, STILL NOT DONE there):
//   a high-priority task:  "Is this still high priority?"  Yes / No
//   any other task:        "Still want to do this?"        Keep reminding me / Back Burner
// It reaches them the way their reminders do (Anna, Nov 29 2026: "Day 7
// question should go out on alarms if the user is on alarms and should go out
// on a notification if the user is on notifications").
// As a notification: its own buttons answer it without this popup
// (OneSignalInit). A tap on the notification itself, or a phone that doesn't
// pass the button on (the iPhone), opens the app at /Home?stillWant=<task id>,
// and this asks the same question.
// As a full-screen alarm: the two answers are on the alarm screen, and each
// opens the app at /Home?stillWant=<task id>&stillAnswer=<answer>. That is
// saved here straight away, with no popup (the way RemindersHelpingPopup
// saves a Yes / No from its alarm). Not saved: this asks instead.
// After a No to "still high priority?" the task is medium priority and this
// offers the Back Burner (stillStep=shelve). Every answer is saved by the
// stillWant function; closing the popup changes nothing.
export const STILL_WANT_PARAM = "stillWant";
export const STILL_WANT_STEP = "stillStep";
export const STILL_WANT_ANSWER = "stillAnswer";
const ANSWERS = ["keep", "back_burner", "still_high", "not_high"];

// One save per tap on the alarm, even if the page is rebuilt around it while it saves.
let lastDirect = "";

// What happens now, said once the answer is saved.
function sayWhatHappens(r, answer) {
  if (r?.gone) return;
  if (r?.changed === false) {
    // Nothing changed. Said only when an answer was already in (not when the
    // task was finished or parked in the meantime).
    if (r.answer) toast({ title: "You already answered this one", duration: 3000 });
    return;
  }
  if (answer === "back_burner") {
    toast({
      title: "On the back burner 🔇",
      description: "No more notifications for this task until you turn it back on.",
      duration: 4000,
    });
  } else if (answer === "still_high") {
    toast({ title: "Got it", description: "It stays high priority.", duration: 3000 });
  } else if (answer === "keep") {
    toast({ title: "Got it", description: "It stays on your list.", duration: 3000 });
  }
  // "not_high" is followed by the Back Burner offer, which says it.
}

// Saves their answer (stillWant). Hands back what the server said, or null
// when it couldn't be saved.
export async function answerStillWant(taskId, answer) {
  try {
    const res = await base44.functions.invoke("stillWant", { mode: "answer", task_id: taskId, answer });
    const r = res?.data || res;
    if (!r?.success) throw new Error(r?.error || "not saved");
    sayWhatHappens(r, answer);
    if (r.changed) {
      // The phone's full-screen alarms are its own copy: parking the task
      // takes them off now, not whenever Home is next opened.
      if (answer === "back_burner") refreshAlarms().catch(() => {});
      // Its row moves (Back Burner) or changes priority (No): lists reload.
      if (answer === "back_burner" || answer === "not_high") window.dispatchEvent(new Event("tasks-changed"));
    }
    return r;
  } catch (e) {
    console.error("[StillWant] answer not saved:", e);
    toast({ title: "Couldn't save that", description: "Check your connection and try again.", duration: 4000 });
    return null;
  }
}

export default function StillWantPopup({ theme, specialMode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const look = winLook(theme, specialMode);
  const params = new URLSearchParams(location.search);
  const taskId = params.get(STILL_WANT_PARAM) || "";
  const wantsShelve = params.get(STILL_WANT_STEP) === "shelve";
  // An answer tapped on the alarm screen.
  const tapped = params.get(STILL_WANT_ANSWER) || "";
  const direct = taskId && ANSWERS.includes(tapped) ? tapped : "";
  // What is on screen: { taskId, title, kind, step: 'ask' | 'shelve' }.
  const [card, setCard] = useState(null);
  const [busy, setBusy] = useState(false);
  const checkedKey = useRef(null);

  // The params come off the address when the popup closes, not while it's up
  // (a navigation while it's open could remount the page around it).
  const dropParams = () => {
    const p = new URLSearchParams(window.location.search);
    if (!p.has(STILL_WANT_PARAM) && !p.has(STILL_WANT_STEP) && !p.has(STILL_WANT_ANSWER)) return;
    p.delete(STILL_WANT_PARAM);
    p.delete(STILL_WANT_STEP);
    p.delete(STILL_WANT_ANSWER);
    const rest = p.toString();
    navigate(`${window.location.pathname}${rest ? `?${rest}` : ""}`, { replace: true, state: location.state });
  };

  // Decided once per tap, then held: the server says whether the question is
  // still waiting (answered with a button or on another phone already, or the
  // task finished meanwhile: nothing to show).
  useEffect(() => {
    // An answer from the alarm screen is saved first (below).
    if (!taskId || direct) return;
    const key = `${taskId}|${wantsShelve ? "shelve" : "ask"}|${location.key}`;
    if (checkedKey.current === key) return;
    checkedKey.current = key;
    base44.functions.invoke("stillWant", { mode: "status", task_id: taskId })
      .then((res) => {
        const r = res?.data || res;
        if (r?.offer_back_burner && (wantsShelve || !r.pending)) setCard({ taskId, title: r.title || "", kind: r.kind, step: "shelve" });
        else if (r?.pending) setCard({ taskId, title: r.title || "", kind: r.kind, step: "ask" });
        else dropParams();
      })
      .catch(() => dropParams());
  }, [taskId, wantsShelve, direct, location.key]);

  // An answer tapped on the alarm screen: saved straight away. A No to "still
  // high priority?" goes on to the Back Burner offer. One that couldn't be
  // saved comes off the address, and the popup asks instead.
  useEffect(() => {
    if (!direct) return;
    const key = `${taskId}|${direct}|${location.key}`;
    if (lastDirect === key) return;
    lastDirect = key;
    answerStillWant(taskId, direct).then((r) => {
      const offer = !!r && direct === "not_high" && r.offer_back_burner;
      if (r && !offer) { dropParams(); return; }
      const p = new URLSearchParams(window.location.search);
      p.delete(STILL_WANT_ANSWER);
      if (offer) p.set(STILL_WANT_STEP, "shelve");
      navigate(`${window.location.pathname}?${p.toString()}`, { replace: true, state: location.state });
    });
  }, [taskId, direct, location.key]);

  // It's the answer to a notification they just tapped: up as soon as the screen is free.
  const shown = usePopupTurn(!!card, { reactive: true, name: "StillWantPopup" });

  const close = () => {
    setCard(null);
    dropParams();
  };
  const pick = async (answer) => {
    if (busy || !card) return;
    setBusy(true);
    const r = await answerStillWant(card.taskId, answer);
    setBusy(false);
    // Not saved: it stays up so they can try again.
    if (!r) return;
    // No to "still high priority?": it's medium now, and the Back Burner is offered.
    if (answer === "not_high" && r.offer_back_burner) { setCard({ ...card, step: "shelve" }); return; }
    close();
  };
  // "Keep it on my list" after a No: the No is already saved.
  const keepAfterNo = () => {
    toast({ title: "Got it", description: "It stays on your list as medium priority.", duration: 3000 });
    close();
  };

  const name = card?.title ? `"${card.title.length > 80 ? `${card.title.slice(0, 77)}...` : card.title}"` : "This one";
  const shelve = card?.step === "shelve";
  const high = card?.kind === "still_high";

  return (
    <Dialog open={shown} onOpenChange={(o) => { if (!o) close(); }}>
      <DialogContent className={`max-w-sm w-[calc(100vw-2rem)] ${look.surface}`}>
        <DialogHeader className="text-left">
          <DialogTitle>
            {shelve ? "Got it, it's medium priority now" : high ? "Is this still high priority?" : "Still want to do this?"}
          </DialogTitle>
          <DialogDescription className={look.muted}>
            {shelve
              ? `You'll get fewer reminders about ${name}. Or move it to the Back Burner for now?`
              : high
                ? `${name} keeps coming up.`
                : `${name} keeps coming up. Keep the reminders, or move it to the Back Burner for now?`}
          </DialogDescription>
        </DialogHeader>
        {/* Yes / No sit side by side; the longer answers get a row each so
            neither is cut off on a narrow phone. */}
        <div className={`grid gap-2 pt-1 ${high && !shelve ? "grid-cols-2" : ""}`}>
          {shelve ? (
            <>
              <Button type="button" disabled={busy} onClick={keepAfterNo} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                Keep it on my list
              </Button>
              <Button type="button" disabled={busy} onClick={() => pick("back_burner")} variant="outline" className={`w-full ${look.outline}`}>
                Back Burner
              </Button>
            </>
          ) : high ? (
            <>
              <Button type="button" disabled={busy} onClick={() => pick("still_high")} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                Yes
              </Button>
              <Button type="button" disabled={busy} onClick={() => pick("not_high")} variant="outline" className={`w-full ${look.outline}`}>
                No
              </Button>
            </>
          ) : (
            <>
              <Button type="button" disabled={busy} onClick={() => pick("keep")} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                Keep reminding me
              </Button>
              <Button type="button" disabled={busy} onClick={() => pick("back_burner")} variant="outline" className={`w-full ${look.outline}`}>
                Back Burner
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
