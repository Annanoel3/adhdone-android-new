import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Mail, Lock, Loader2, Check } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import FacebookIcon from "@/components/FacebookIcon";
import AppleSignInButton from "@/components/AppleSignIn";
import { isIPhoneApp } from "@/lib/phonePlatform";
import { toast } from "@/components/ui/use-toast";
import { safeReturnTo } from "@/lib/authReturnTo";
import { signupStep } from "@/lib/signupTrack";
import { canBrowserSignIn, startBrowserSignIn, signInWithoutBrowser } from "@/lib/browserSignIn";
import { readTryFirst, tryFirstList } from "@/lib/tryFirst";

// How many of their own lines the "Save your list" screen shows before "and N more".
const LIST_SHOWN = 6;

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  // TRY FIRST (Dec 9 2026): what they typed on the three cards before this
  // screen (src/lib/tryFirst.js), still only on this phone. With a list
  // waiting, this is the screen that saves it (Anna: "The sign-in screen then
  // says 'Save your list' and everything saves in one go").
  const [typedList] = useState(() => tryFirstList(readTryFirst()));

  // SIGN-UP STEPS (src/lib/signupTrack.js): where people stop before they
  // have an account. Step names only, never what they typed.
  useEffect(() => { signupStep("register_shown"); }, []);

  // THE SIGN-IN BUTTONS look as they did before Nov 29 2026 (put back Dec 17
  // 2026; Anna: "All you had to do was keep the sign in page exactly as it
  // was."). WHAT A TAP DOES changed the same day, at her word ("I guess for
  // now you can do the temporary fix"): her phone showed Google's own screen,
  // "Couldn't sign you in. This browser or app may not be secure", so on the
  // Android app Google and Facebook now sign in through the phone's own
  // browser and the app signs itself in when the person comes back
  // (src/lib/browserSignIn.js). TEMPORARY, until the build that does it
  // properly. Everywhere else (the website, the iPhone app, an Android build
  // before 43) a tap runs base44.auth.loginWithProvider and nothing else.
  // THE IPHONE APP WITH ITS PAGES INSIDE (Dec 18 2026) takes the same path
  // through Apple's sign-in sheet, and never the old way: the old way has no
  // address to come back to there (signInWithoutBrowser says so on screen).
  const signInWith = (provider) => {
    if (canBrowserSignIn(provider)) {
      signupStep(provider === "facebook" ? "facebook_tapped" : "google_tapped");
      startBrowserSignIn(provider, safeReturnTo()).catch(() => signInWithoutBrowser(provider, safeReturnTo(), setError));
      return;
    }
    signInWithoutBrowser(provider, safeReturnTo(), setError);
  };
  const handleGoogle = () => signInWith("google");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      signupStep("passwords_differ");
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    signupStep("email_submitted");
    try {
      await base44.auth.register({ email, password });
      signupStep("code_shown");
      setShowOtp(true);
    } catch (err) {
      signupStep("register_error", err?.message || "Registration failed");
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError("");
    setLoading(true);
    signupStep("code_submitted");
    try {
      const result = await base44.auth.verifyOtp({ email, otpCode });
      if (result?.access_token) {
        base44.auth.setToken(result.access_token);
      }
      signupStep("code_verified");
      window.location.href = safeReturnTo();
    } catch (err) {
      signupStep("code_error", err?.message || "Invalid verification code");
      setError(err.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    signupStep("code_resent");
    try {
      await base44.auth.resendOtp(email);
      toast({
        title: "Code sent",
        description: "Check your email for the new code.",
      });
    } catch (err) {
      setError(err.message || "Failed to resend code");
    }
  };

  if (showOtp) {
    return (
      <AuthLayout
        icon={Mail}
        title="Verify your email"
        subtitle={`A code was sent to ${email}`}
      >
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
        <div className="flex justify-center mb-6">
          <InputOTP
            maxLength={6}
            value={otpCode}
            onChange={setOtpCode}
            autoFocus
            autoComplete="one-time-code"
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button
          className="w-full h-12 font-medium"
          onClick={handleVerify}
          disabled={loading || otpCode.length < 6}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify"
          )}
        </Button>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Didn't receive the code?{" "}
          <button onClick={handleResend} className="text-primary font-medium hover:underline">
            Resend
          </button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title={typedList.length ? "Save your list" : "Create your account"}
      subtitle={typedList.length ? "Make an account to keep it and get your reminders" : "Sign up to get started"}
      footer={
        <>
          Already have an account?{" "}
          <Link
            to={"/login" + (safeReturnTo() !== "/" ? "?returnTo=" + encodeURIComponent(safeReturnTo()) : "")}
            className="text-primary font-medium hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      {typedList.length > 0 && (
        <ul className="mb-6 space-y-1 rounded-xl border border-border p-3">
          {typedList.slice(0, LIST_SHOWN).map((t, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-foreground">
              <Check className="w-4 h-4 mt-0.5 shrink-0 text-green-600" />
              <span className="min-w-0 break-words">{t}</span>
            </li>
          ))}
          {typedList.length > LIST_SHOWN && (
            <li className="pl-6 text-sm text-muted-foreground">and {typedList.length - LIST_SHOWN} more</li>
          )}
        </ul>
      )}

      <div className="space-y-3 mb-6">
        <AppleSignInButton returnTo={safeReturnTo()} />
        <Button
          variant="outline"
          className="w-full h-12 text-sm font-medium"
          onClick={handleGoogle}
        >
          <GoogleIcon className="w-5 h-5 mr-2" />
          Continue with Google
        </Button>
        {/* Not in the iPhone app: Facebook's page opens in Safari there and the
            app never hears back, so the person stays signed out (Oct 30 2026). */}
        {!isIPhoneApp() && (
          <Button
            variant="outline"
            className="w-full h-12 text-sm font-medium"
            onClick={() => signInWith("facebook")}
          >
            <FacebookIcon className="w-5 h-5 mr-2" />
            Continue with Facebook
          </Button>
        )}
      </div>

      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-3 text-muted-foreground">or</span>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirm Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}