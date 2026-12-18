import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Mail, Lock, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import FacebookIcon from "@/components/FacebookIcon";
import AppleSignInButton from "@/components/AppleSignIn";
import { isIPhoneApp } from "@/lib/phonePlatform";
import { safeReturnTo } from "@/lib/authReturnTo";
import { signupStep } from "@/lib/signupTrack";
import { canBrowserSignIn, startBrowserSignIn, signInWithoutBrowser } from "@/lib/browserSignIn";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // Post-login destination (e.g. the MCP OAuth consent page sends users here
  // with returnTo so the grant flow can resume). Same-origin paths only.
  const returnTo = safeReturnTo();

  // SIGN-UP STEPS (src/lib/signupTrack.js): step names only.
  useEffect(() => { signupStep("login_shown"); }, []);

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
      startBrowserSignIn(provider, returnTo).catch(() => signInWithoutBrowser(provider, returnTo, setError));
      return;
    }
    signInWithoutBrowser(provider, returnTo, setError);
  };
  const handleGoogle = () => signInWith("google");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    signupStep("login_submitted");
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      signupStep("login_done");
      window.location.href = returnTo;
    } catch (err) {
      signupStep("login_error", err?.message || "Invalid email or password");
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      icon={LogIn}
      title="Welcome back"
      subtitle="Log in to your account"
      footer={
        <>
          Don't have an account?{" "}
          <Link
            to={"/register" + (returnTo !== "/" ? "?returnTo=" + encodeURIComponent(returnTo) : "")}
            className="text-primary font-medium hover:underline"
          >
            Create one
          </Link>
        </>
      }
    >
      <div className="space-y-3 mb-6">
        <AppleSignInButton returnTo={returnTo} onError={setError} />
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
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Logging in...
            </>
          ) : (
            "Log in"
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}