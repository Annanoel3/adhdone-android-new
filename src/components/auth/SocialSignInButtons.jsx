import React from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import GoogleIcon from "@/components/GoogleIcon";
import FacebookIcon from "@/components/FacebookIcon";
import { AppleLogo } from "@/components/AppleSignIn";
import { isIPhoneApp } from "@/lib/phonePlatform";
import { usePluginPresent } from "@/components/shared/WidgetTaskSync";
import { signupStep } from "@/lib/signupTrack";

// NOT USED BY ANY PAGE SINCE DEC 17 2026. Sign-up and log-in went back to the
// buttons they had before Nov 29 (Register.jsx, Login.jsx; RULES.md section 5,
// row "Sign-in buttons as they were before Nov 29"). Left here, unused.
//
// THE BIG BUTTONS AT THE TOP OF SIGN UP AND LOG IN (Anna, Nov 29 2026: "make
// continue with fb and google sign in big buttons. Make continue with fb and
// sign up with apple big on iphone"). About half of installs never made an
// account (Nov 16 to Nov 28 2026), and the email way needs a code from their
// inbox. A tap on one of these needs no password and no code.
//
// Android and the website: Facebook, then Google, both big.
// iPhone app: Facebook and Apple big, Google smaller under them. Apple's
// button is never smaller than the others there (App Store Review Guideline
// 4.8 wants it offered as an equal choice).
//
// FACEBOOK ON THE IPHONE. Until Nov 29 2026 it wasn't offered there at all:
// Facebook's page opened in Safari and the app never heard back, so the person
// stayed signed out (Oct 30 2026). An iPhone build from Nov 29 2026 on keeps
// facebook.com inside the app (capacitor.config.ts, allowNavigation), the way
// Google and Apple already are. That build also carries the MetaEvents
// plugin, so the button shows on an iPhone only when that plugin is there:
// on an older iPhone build it stays hidden, as before.
export default function SocialSignInButtons({ returnTo = "/", mode = "register" }) {
  const iPhone = isIPhoneApp();
  const facebookKeptInApp = usePluginPresent("MetaEvents");
  const showFacebook = !iPhone || facebookKeptInApp;

  const go = (provider, step) => {
    signupStep(step);
    base44.auth.loginWithProvider(provider, returnTo);
  };

  const big = "w-full h-14 text-base font-semibold rounded-xl";
  const facebook = showFacebook && (
    <Button
      key="facebook"
      className={`${big} bg-[#1877F2] hover:bg-[#166FE5] text-white border-0`}
      onClick={() => go("facebook", "facebook_tapped")}
    >
      <FacebookIcon className="w-6 h-6 mr-2" color="#ffffff" />
      Continue with Facebook
    </Button>
  );
  const google = (small) => (
    <Button
      key="google"
      variant="outline"
      className={small ? "w-full h-11 text-sm font-medium" : `${big} border-2`}
      onClick={() => go("google", "google_tapped")}
    >
      <GoogleIcon className={small ? "w-5 h-5 mr-2" : "w-6 h-6 mr-2"} />
      Continue with Google
    </Button>
  );
  const apple = (
    <Button
      key="apple"
      className={`${big} bg-black hover:bg-black/90 text-white border-0`}
      onClick={() => go("apple", "apple_tapped")}
    >
      <AppleLogo className="w-6 h-6 mr-2" />
      {mode === "login" ? "Sign in with Apple" : "Sign up with Apple"}
    </Button>
  );

  return (
    <div className="space-y-3 mb-6">
      {iPhone ? [facebook, apple, google(true)] : [facebook, google(false)]}
    </div>
  );
}
