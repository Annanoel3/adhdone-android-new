import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/AuthContext";
import OnboardingBrandMark from "@/components/onboarding/OnboardingBrandMark";
import TourProgressDots from "@/components/onboarding/TourProgressDots";
import { whenOptions } from "@/components/onboarding/WelcomeChat";
import { saysWhen } from "@/components/onboarding/welcomeScript";
import { signupStep } from "@/lib/signupTrack";
import { readTryFirst, saveTryFirst, tryFirstCard, TRY_FIRST_MAX_MORE } from "@/lib/tryFirst";

// TRY FIRST: the first thing a new phone sees, before any sign-up screen
// (Anna's yes, about Dec 2 2026, said again Dec 9 2026; src/lib/tryFirst.js has
// her words and why). Three cards, the same three the welcome asks after
// sign-up, in the same words: the first task, when to be reminded, anything
// else. Then the sign-up screen, which says "Save your list".
//
// NOTHING LEAVES THE PHONE HERE. What they type is kept in this phone's own
// storage (tryFirst.js) and nowhere else: no account exists yet, nothing is
// sent, no AI reads it. That is also why there is no microphone on these
// boxes: talk-to-type is paid for per use, and a screen anyone can reach
// without an account would let anyone spend it. The keyboard's own microphone
// still works. The only thing sent is the step's name (signupTrack.js:
// try_shown, try_task, try_when, try_more, try_done, try_skipped,
// try_to_login), never a word they typed.
//
// After sign-up the welcome cards pick the list up and put it on their list
// once the notifications question is answered (WelcomeChat), so the first
// reminder has a linked phone to go to. Name and about-you stay after sign-in.
export default function TryFirst() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [held, setHeld] = useState(() => readTryFirst());
  const [draft, setDraft] = useState("");

  // Signed in already (the back button after sign-up): this screen is not for them.
  useEffect(() => {
    if (isAuthenticated) navigate("/Home", { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => { signupStep("try_shown"); }, []);

  const keep = (patch) => {
    const next = saveTryFirst(patch);
    setHeld(next);
    return next;
  };
  const toSignUp = () => navigate("/register");

  const card = tryFirstCard(held, saysWhen);
  const more = held?.more || [];

  const addTask = () => {
    const value = draft.trim();
    if (!value) return;
    keep({ task: value });
    setDraft("");
    signupStep("try_task");
  };
  const skip = () => {
    keep({ skipped: true });
    signupStep("try_skipped");
    toSignUp();
  };
  const pickWhen = (opt) => {
    keep({ phrase: opt.phrase, said: opt.said, firstWin: opt.firstWin || "", whenAnswered: true });
    signupStep("try_when");
  };
  const addMore = () => {
    const value = draft.trim();
    if (!value || more.length >= TRY_FIRST_MAX_MORE) return;
    keep({ more: [...more, value] });
    setDraft("");
    signupStep("try_more");
  };
  // Done: something still in the box goes on the list too.
  const finish = () => {
    const left = draft.trim();
    const patch = left && more.length < TRY_FIRST_MAX_MORE ? { more: [...more, left], done: true } : { done: true };
    keep(patch);
    setDraft("");
    signupStep("try_done");
    toSignUp();
  };

  // "When?" is not asked of a task that says when itself, so it has no dot.
  const asksWhen = !!held?.task && !saysWhen(held.task);
  const cards = asksWhen || card === "task" ? ["task", "when", "more"] : ["task", "more"];
  const day = new Date().getHours() >= 21 ? "tomorrow" : "today";

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-card text-card-foreground rounded-2xl shadow-sm border border-border p-6 space-y-5">
          <OnboardingBrandMark />

          {card === "task" && (
            <div className="space-y-4">
              <h1 className="text-lg font-bold leading-snug text-foreground">
                What's one thing you keep forgetting that you could knock out {day}?
              </h1>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addTask()}
                    placeholder="Like: call the pharmacy"
                    className="h-11 flex-1 min-w-0"
                    aria-label="One thing you keep forgetting"
                  />
                  <Button onClick={addTask} disabled={!draft.trim()} className="h-11 text-base shrink-0">Add it</Button>
                </div>
                <Button variant="ghost" onClick={skip} className="w-full">Skip</Button>
              </div>
            </div>
          )}

          {card === "when" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm leading-relaxed text-muted-foreground break-words">{held.task}</p>
                <h1 className="text-lg font-bold leading-snug text-foreground">When should it remind you?</h1>
              </div>
              <div className="space-y-2">
                {whenOptions().map((opt) => (
                  <Button key={opt.label} variant="outline" onClick={() => pickWhen(opt)} className="w-full h-11 text-base">
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {card === "more" && (
            <div className="space-y-4">
              <div className="space-y-2">
                {held.said && <p className="text-sm leading-relaxed text-muted-foreground">Set for {held.said}.</p>}
                <h1 className="text-lg font-bold leading-snug text-foreground">Anything else on your mind?</h1>
                <p className="text-sm leading-relaxed text-muted-foreground">Add as many as you want.</p>
              </div>
              <div className="space-y-3">
                <ul className="space-y-1">
                  {[held.task, ...more].map((t, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 mt-0.5 shrink-0 text-green-600" />
                      <span className="min-w-0 break-words">{t}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <Input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addMore()}
                    placeholder={more.length ? "Another one" : "Like: pay the water bill"}
                    className="h-11 flex-1 min-w-0"
                    aria-label="Anything else on your mind"
                  />
                  <Button onClick={addMore} disabled={!draft.trim()} className="h-11 text-base shrink-0">Add it</Button>
                </div>
                <Button onClick={finish} className="w-full h-11 text-base">
                  {more.length || draft.trim() ? "Done" : "That's it for now"}
                </Button>
              </div>
            </div>
          )}

          <div className="flex justify-center">
            <TourProgressDots stepNumber={cards.indexOf(card) + 1} totalSteps={cards.length} />
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <Link to="/login" onClick={() => signupStep("try_to_login")} className="text-primary font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
