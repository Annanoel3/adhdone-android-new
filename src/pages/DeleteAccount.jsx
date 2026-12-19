import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail, AlertTriangle, Database, Shield, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import DeletionRequestButton from "@/components/shared/DeletionRequestButton";
import { isIPhoneApp } from "@/lib/phonePlatform";
import { clearSavedLists } from "@/lib/fastOpen";
import { GOALS_IN_APP } from "@/components/goals/goalsAccess";

export default function DeleteAccount() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem('adhd_theme') || 'minimalist');

  // Signed in: the request is made right here (Oct 30 2026). Apple doesn't
  // allow an app to make people send an email to delete their account (App
  // Review 5.1.1(v)); a request that's carried out by hand within a stated
  // time is fine. The email steps below stay for people who can't sign in.
  const [me, setMe] = useState(null);
  const [requestedAt, setRequestedAt] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [requestError, setRequestError] = useState('');
  // Anna, Nov 6 2026: "the delete my account thing was supposed to just show
  // that it was done. Automatically log the user out and show an account
  // deleted thing. then I will delete it on my end asap." After "Yes, delete
  // my account": the request is saved (account_deletion_requested_at; the
  // owner check tells Anna), they're signed out here, and this page shows
  // that it's done.
  // Signing out leaves the page (Base44's sign-out goes through its own
  // address and comes back), so the "done" view is shown on the way back:
  // /DeleteAccount?deleted=1, with the address kept on the phone, never in
  // the link.
  const DELETED_KEY = 'adhd_account_deleted_email';
  const [deletedEmail, setDeletedEmail] = useState(() => {
    try {
      if (new URLSearchParams(window.location.search).get('deleted') !== '1') return '';
      return localStorage.getItem(DELETED_KEY) || ' ';
    } catch (e) {
      return '';
    }
  });

  useEffect(() => {
    base44.auth.me().then((u) => {
      setMe(u || null);
      if (u?.account_deletion_requested_at) setRequestedAt(u.account_deletion_requested_at);
    }).catch(() => setMe(null));
  }, []);

  const askToDelete = () => {
    setConfirming(true);
    setTimeout(() => document.getElementById('delete-in-app')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  };

  const confirmDelete = async () => {
    setSending(true);
    setRequestError('');
    try {
      const at = new Date().toISOString();
      await base44.auth.updateMe({ account_deletion_requested_at: at });
      setRequestedAt(at);
      setConfirming(false);
      try { localStorage.setItem(DELETED_KEY, me?.email || ''); } catch (e) { /* shown without the address */ }
      setDeletedEmail(me?.email || ' ');
      // Signed out, then back here to the "Account deleted" view. The lists
      // saved on this phone for a fast open go too.
      clearSavedLists();
      try {
        base44.auth.logout(`${window.location.origin}/DeleteAccount?deleted=1`);
      } catch (e) { /* the view above is already up; Done signs them out of the page */ }
    } catch (e) {
      setRequestError("That didn't go through. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const requestedOn = requestedAt
    ? new Date(requestedAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
    : '';

  useEffect(() => {
    const interval = setInterval(() => {
      const newTheme = localStorage.getItem('adhd_theme') || 'minimalist';
      setTheme(newTheme);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  if (deletedEmail) {
    return (
      <div className="min-h-screen p-4 md:p-8 flex items-center justify-center" style={{
        paddingTop: 'max(1rem, calc(1rem + env(safe-area-inset-top)))',
        paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))'
      }}>
        <Card className={`border-none shadow-lg w-full max-w-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <CardContent className="pt-8 pb-6 space-y-4 text-center">
            <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Account deleted
            </h1>
            <p className={`break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              You've been signed out. Your account and everything in it is being erased, and
              you'll get an email{deletedEmail.trim() ? <> at <strong className="break-all">{deletedEmail}</strong></> : null} when
              it's finished.
            </p>
            <Button
              onClick={() => {
                try { localStorage.removeItem(DELETED_KEY); } catch (e) { /* nothing kept */ }
                window.location.href = '/';
              }}
              className="w-full"
            >
              Done
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8" style={{
      paddingTop: 'max(1rem, calc(1rem + env(safe-area-inset-top)))',
      paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))'
    }}>
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <Card className={`border-none shadow-lg mb-6 ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        }`}>
          <CardHeader>
            <CardTitle className={`text-3xl break-words ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              ADHDone Account Deletion Request
            </CardTitle>
            <p className={`text-sm mt-2 break-words ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Developed by MediocreAtBestDev
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className={`break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              This page explains how to request deletion of your ADHDone account. If you only want to delete specific data while keeping your account active, please visit our <a href={createPageUrl("DeleteData")} className={`underline break-words ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>Data Deletion page</a>.
            </p>

            <div className={`p-4 rounded-lg border-2 ${
              theme === 'dark' 
                ? 'bg-red-900/20 border-red-800' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-start gap-3">
                <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                  theme === 'dark' ? 'text-red-400' : 'text-red-600'
                }`} />
                <div>
                  <h3 className={`font-semibold mb-1 break-words ${
                    theme === 'dark' ? 'text-red-400' : 'text-red-900'
                  }`}>
                    Important: Account Deletion is Permanent
                  </h3>
                  <p className={`text-sm break-words ${
                    theme === 'dark' ? 'text-red-300' : 'text-red-800'
                  }`}>
                    Once your account is deleted, it cannot be recovered. All your data will be permanently removed from our active systems.
                  </p>
                </div>
              </div>
            </div>

            {me?.email && (
              <div id="delete-in-app" className={`p-6 rounded-xl border-2 ${
                theme === 'dark' ? 'bg-gray-900/40 border-red-800' : 'bg-white border-red-200'
              }`}>
                <h2 className={`text-2xl font-bold mb-2 break-words ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Delete my account
                </h2>
                {requestedAt ? (
                  <p className={`break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    You asked to delete your account on {requestedOn}. It will be deleted within <strong>30 days</strong>, and you'll get an email at <strong className="break-all">{me.email}</strong> when it's done.
                  </p>
                ) : confirming ? (
                  <div className="space-y-3">
                    <p className={`break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      This deletes your account ({me.email}) and everything in it for good. Are you sure?
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button onClick={confirmDelete} disabled={sending} className="bg-red-600 hover:bg-red-700 text-white">
                        {sending ? 'Sending…' : 'Yes, delete my account'}
                      </Button>
                      <Button variant="outline" onClick={() => setConfirming(false)} disabled={sending}>
                        Cancel
                      </Button>
                    </div>
                    {requestError && <p className="text-sm text-red-600">{requestError}</p>}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className={`break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                      Ask for your account to be deleted right here. It's deleted within 30 days, and you'll get an email when it's done.
                    </p>
                    <Button onClick={() => setConfirming(true)} className="bg-red-600 hover:bg-red-700 text-white">
                      Delete my account
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Prominent Steps Section: the email way, for someone who isn't
                signed in (this page is also the public deletion page). Signed
                in, it was a "Can't sign in?" box with no reason to be there
                (Anna, Nov 6 2026: "Seems pointless"). */}
            {!me?.email && (
            <div className={`p-6 rounded-xl border-2 ${
              theme === 'dark' 
                ? 'bg-blue-900/20 border-blue-700' 
                : 'bg-blue-50 border-blue-300'
            }`}>
              <h2 className={`text-2xl font-bold mb-4 flex items-center gap-2 break-words ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                <Database className="w-6 h-6 flex-shrink-0" />
                {me?.email ? "Can't sign in? Ask by email" : 'How to Delete Your Account'}
              </h2>

              <p className={`mb-4 break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                {me?.email
                  ? "If you can't get into the app, you can also ask by email:"
                  : 'Follow these simple steps to request account deletion:'}
              </p>

              <div className="space-y-4">
                <div className={`p-4 rounded-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-800 border border-gray-700' 
                    : 'bg-white border border-gray-200'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'
                    }`}>
                      1
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-semibold mb-2 break-words ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        Send Your Request
                      </h3>
                      <p className={`mb-3 text-sm break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Tap the button and your request is sent to MediocreAtBestDev automatically.
                      </p>
                      <DeletionRequestButton kind="account" label="Request Account Deletion" className="bg-red-600 hover:bg-red-700" dark={theme === 'dark'} />
                    </div>
                  </div>
                </div>

                <div className={`p-4 rounded-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-800 border border-gray-700' 
                    : 'bg-white border border-gray-200'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'
                    }`}>
                      2
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-semibold mb-2 break-words ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        Include Your Account Information
                      </h3>
                      <p className={`mb-2 text-sm break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        In your email, please provide:
                      </p>
                      <ul className={`list-disc list-inside space-y-1 text-sm break-words ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        <li>The email address associated with your ADHDone account</li>
                        <li>Your full name as registered in the app</li>
                        <li>Confirmation that you want to permanently delete your account</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className={`p-4 rounded-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-800 border border-gray-700' 
                    : 'bg-white border border-gray-200'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'
                    }`}>
                      3
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-semibold mb-2 break-words ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        We'll Verify Your Identity
                      </h3>
                      <p className={`text-sm break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        For your security, we may ask you to verify your identity before processing the deletion request. We'll respond within 2 business days.
                      </p>
                    </div>
                  </div>
                </div>

                <div className={`p-4 rounded-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-800 border border-gray-700' 
                    : 'bg-white border border-gray-200'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'
                    }`}>
                      4
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-semibold mb-2 flex items-center gap-2 break-words ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        <Clock className="w-5 h-5 flex-shrink-0" />
                        Account Deletion Processing
                      </h3>
                      <p className={`text-sm break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                        Once verified, your account will be deleted within <strong>30 days</strong>. You'll receive a confirmation email when the process is complete.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Data Deletion Details */}
            <div>
              <h2 className={`text-2xl font-bold mb-4 flex items-center gap-2 break-words ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                <Shield className="w-6 h-6 flex-shrink-0" />
                What Data Will Be Deleted
              </h2>

              <p className={`mb-4 break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                When you delete your account, the following data will be <strong>permanently removed</strong> from our active systems:
              </p>

              <div className="grid gap-3">
                <div className={`p-4 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-gray-900/50 border-gray-700' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <h4 className={`font-semibold mb-2 flex items-center gap-2 break-words ${
                    theme === 'dark' ? 'text-red-400' : 'text-red-900'
                  }`}>
                    ❌ Profile & Account Information
                  </h4>
                  <p className={`text-sm break-words ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Your name, email address, profile picture, bio, and all account settings.
                  </p>
                </div>

                <div className={`p-4 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-gray-900/50 border-gray-700' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <h4 className={`font-semibold mb-2 flex items-center gap-2 break-words ${
                    theme === 'dark' ? 'text-red-400' : 'text-red-900'
                  }`}>
                    ❌ All Tasks & Reminders
                  </h4>
                  <p className={`text-sm break-words ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Every task you've created, including its steps, descriptions, and all associated reminders.
                  </p>
                </div>

                <div className={`p-4 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-gray-900/50 border-gray-700' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <h4 className={`font-semibold mb-2 flex items-center gap-2 break-words ${
                    theme === 'dark' ? 'text-red-400' : 'text-red-900'
                  }`}>
                    ❌ Parking Lot Ideas
                  </h4>
                  <p className={`text-sm break-words ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    All ideas and notes stored in your Parking Lot.
                  </p>
                </div>

                {/* Not named in the iPhone app while Goals isn't in it
                    (goalsAccess.js, GOALS_IN_APP). Deleting an account still
                    deletes any goals made on the website or Android. */}
                {GOALS_IN_APP && (
                <div className={`p-4 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-gray-900/50 border-gray-700' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <h4 className={`font-semibold mb-2 flex items-center gap-2 break-words ${
                    theme === 'dark' ? 'text-red-400' : 'text-red-900'
                  }`}>
                    ❌ Goals
                  </h4>
                  <p className={`text-sm break-words ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Every goal you've planned and its steps, including step notes, photos, habit check-ins, and your conversations with the goal planner.
                  </p>
                </div>
                )}

                <div className={`p-4 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-gray-900/50 border-gray-700' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <h4 className={`font-semibold mb-2 flex items-center gap-2 break-words ${
                    theme === 'dark' ? 'text-red-400' : 'text-red-900'
                  }`}>
                    ❌ Progress & Activity Data
                  </h4>
                  <p className={`text-sm break-words ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Energy logs, daily summaries, evening mood check-ins, achievements, streaks, weekly challenges, and all progress tracking data.
                  </p>
                </div>

                {/* Not in the iPhone app: it has no social features, and App Review
                    reads this page (Nov 4 2026, Guideline 2.1 review notes). */}
                {!isIPhoneApp() && (
                <div className={`p-4 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-gray-900/50 border-gray-700' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <h4 className={`font-semibold mb-2 flex items-center gap-2 break-words ${
                    theme === 'dark' ? 'text-red-400' : 'text-red-900'
                  }`}>
                    ❌ Social Features Data
                  </h4>
                  <p className={`text-sm break-words ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Accountability connections, chat messages, mood check-ins, focus room participation, and leaderboard presence.
                  </p>
                </div>
                )}

                <div className={`p-4 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-gray-900/50 border-gray-700' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <h4 className={`font-semibold mb-2 flex items-center gap-2 break-words ${
                    theme === 'dark' ? 'text-red-400' : 'text-red-900'
                  }`}>
                    ❌ Support Space Conversations
                  </h4>
                  <p className={`text-sm break-words ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    All private conversations with the AI support assistant.
                  </p>
                </div>
              </div>
            </div>

            {/* Data Retention Notice */}
            <div className={`p-4 rounded-lg border ${
              theme === 'dark' 
                ? 'bg-yellow-900/20 border-yellow-800' 
                : 'bg-yellow-50 border-yellow-200'
            }`}>
              <h3 className={`font-semibold mb-2 break-words ${
                theme === 'dark' ? 'text-yellow-400' : 'text-yellow-900'
              }`}>
                Data Retention & Exceptions
              </h3>
              <p className={`mb-3 text-sm break-words ${
                theme === 'dark' ? 'text-yellow-300' : 'text-yellow-800'
              }`}>
                {/* Apple 5.1.1(v): data may be kept only where the law requires it,
                    and people must be told what is and isn't kept (Nov 7 2026). */}
                After your account is deleted, only this is kept:
              </p>
              <ul className={`list-disc list-inside space-y-2 text-sm break-words ${
                theme === 'dark' ? 'text-yellow-300' : 'text-yellow-800'
              }`}>
                {/* The iPhone app sells nothing yet, so it doesn't claim to keep
                    payment records. ADHDone has no subscriptions (Anna, Nov 7
                    2026: "we don't necessarily have subscriptions"): on Android
                    the only purchase is extra recording time. */}
                {!isIPhoneApp() && <li><strong>Purchase records</strong> (extra recording time you bought, refunds) - Required by law for tax and accounting purposes. <strong>Retention period: Up to 7 years</strong></li>}
                <li><strong>Anonymized feedback and reports</strong> - Used to improve app safety. They don't contain anything that identifies you. <strong>Retention period: Indefinite (anonymized)</strong></li>
                <li><strong>System backups</strong> - May exist in backups for disaster recovery. <strong>Retention period: Up to 90 days</strong>, but will be inaccessible during normal operations</li>
              </ul>
            </div>

            {/* Additional Information */}
            <div className={`p-4 rounded-lg border ${
              theme === 'dark' 
                ? 'bg-gray-900/50 border-gray-700' 
                : 'bg-gray-50 border-gray-200'
            }`}>
              <h3 className={`font-semibold mb-2 break-words ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                Before You Delete Your Account
              </h3>
              <ul className={`list-disc list-inside space-y-2 text-sm break-words ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                <li>Consider requesting a copy of your data before deletion (include this in your email request)</li>
                <li>Remember that deletion is permanent and cannot be undone</li>
                <li>If you only want to delete specific data, use our <a href={createPageUrl("DeleteData")} className={`underline ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>Data Deletion</a> page instead</li>
              </ul>
            </div>

            {/* CTA Button */}
            <div className="flex justify-center pt-4">
              <Button
                onClick={() => (me?.email && !requestedAt) ? askToDelete() : document.querySelector('input[type="email"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                disabled={!!(me?.email && requestedAt)}
                size="lg"
                className={`${
                  theme === 'minimalist'
                    ? 'bg-red-600 hover:bg-red-700'
                    : theme === 'dark'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800'
                } text-white`}
              >
                {!me?.email && <Mail className="w-5 h-5 mr-2" />}
                {me?.email ? (requestedAt ? 'Deletion requested' : 'Delete my account') : 'Request Account Deletion'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}