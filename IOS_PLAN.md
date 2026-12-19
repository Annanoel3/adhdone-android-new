# ADHDone on iPhone — the plan (ios/ in this repo)

Started Oct 30 2026 (Anna: "Wanna start coding on codemagic for the iphone build? Dont
forget all of our features."). Same pattern as GenCare's iPhone app, which reached
TestFlight through Codemagic on Oct 29 2026.

## How it's built

- `ios/` is a Capacitor 8 project (Swift Package Manager, no CocoaPods). Up to build 9
  the WebView loaded adhdone.space, like Android. From the build after it the pages are
  packed INSIDE the app (see "Pages inside the app" below): a web change reaches iPhones
  with their next build, not with a Base44 publish.
- ADHDone's own native code is one Swift package, `ios/App/ADHDoneNative`, with the
  SAME plugin names and methods as the Android project, so the web app doesn't care
  which phone it's on. Registered in `ios/App/App/ADHDoneViewController.swift`.
- Bundle id `com.mediocreatbest.adhdone` (Android keeps `co.median.android.odxqpdy`).
  iOS 17 or newer. AlarmKit features need iOS 26 and fall back below that.
- Base44 pushes this repo to GitHub (Annanoel3/adhdone-android-new). Every change
  under `ios/` runs `.github/workflows/ios-compile-check.yml` on GitHub's free Mac
  runners and posts BUILD SUCCEEDED / the errors as a comment on the commit.
- `codemagic.yaml` builds the pages (`npx vite build`), packs them into the app, builds,
  signs and uploads to TestFlight. Started by hand ("Start new build") or a tag `ios-*`.
  Nothing Base44 saves starts a build by itself.

## Pages inside the app (Dec 18 2026)

Anna, Dec 18 2026: "A bot is doing those reviews and seeing that its an app pointing at a url
and rejected for random reasons each time." and "Yes on adhdone and gencare." (YES_LIST.md).
Until build 9 the build put a one-line placeholder page in the app and pointed it at
adhdone.space. Now the real pages are built by Codemagic from the same GitHub copy as the
iPhone code and packed into the app; only the data comes over the internet (Base44, as before).
Android is untouched and still loads the live site.

How it is switched: `codemagic.yaml` sets `ADHDONE_IOS_PAGES_INSIDE=1` for `npx cap sync ios`,
and with that set `capacitor.config.ts` leaves `server.url` out. The build stops if the pages
did not build or if the app's settings file still names a server url. Inside the app the pages
are at `capacitor://localhost`, and `pagesInsideApp()` in `src/lib/phonePlatform.js` is what
every changed place asks. All of it is off on the website, on Android and on build 9.

THE PAGES ARE NOW BUILT ON A MAC, AND A MAC'S DISK DOES NOT TELL CAPITAL LETTERS APART. The first
Codemagic build with the pages inside (build 10, Dec 18 2026, 3:56 PM CST) stopped in "Build the
pages": `src/Layout.jsx` imported `./components/eastereggs/EggBadge` with no ending, and on the Mac
that opened `eggBadge.js` (a helper in the same folder) instead of `EggBadge.jsx`. Base44 and every
other place build on Linux, where the two names are different files, so it had never shown. Fixed by
naming the ending in that import. That pair was the only one in `src/` (checked every file name).
RULE: two files in one folder never differ only by capital letters (or only by `.js` / `.jsx`); if
they must, every import of them names the ending.

What is different there, and where:

| What | Where | Why |
|---|---|---|
| Google, Apple and Facebook sign in through Apple's own sign-in sheet over the app | `NotifyBridge.openSignIn` / `closeSignIn` (ASWebAuthenticationSession), `src/lib/browserSignIn.js`, `src/pages/AppSignIn.jsx`, `BrowserSignInGate.jsx`, `AppleSignIn.jsx` | A page inside the app has no web address for Google to send the person back to. Same locked hand-off as Android build 52. The buttons look the same. The page in the sheet keeps its one button (an iPhone sheet gives the page no proof the app opened it). iOS asks once whether ADHDone may use adhdone.space to sign in; that is Apple's. |
| Log out ends on the log-in screen | `src/lib/pagesInside.js` (`settleServerPath`), called first thing in `src/main.jsx` | The SDK ends a log-out by sending the browser to `/api/apps/auth/logout` on "this site"; inside the app that was "Page not found". |
| No signal when the app opens: "No connection, Try again" | `src/lib/AuthContext.jsx` (`noAnswer`), `src/App.jsx`, `src/components/shared/PagesInsideScreens.jsx` | The pages now always load, so the first question to the server failing must not read as "nobody is signed in". Tries again by itself when the phone is back online. |
| Where to go after signing in is kept | `src/lib/authReturnTo.js` | For a `capacitor://` address a URL reports its origin as "null"; the check now compares scheme and host, which is the same question on a website. |
| The music in the timers | `base44/functions/musicFrame`, `RoyaltyFreeMusicPlayer.jsx` | YouTube shows "Error 153" in a page with no web address. The player is shown through a one-line page the app's server hands out. Only the 7 videos the player lists. NOT YET HEARD ON A PHONE. |
| "Time to update" (off) | `base44/functions/phoneSwitches`, the `PhoneSwitch` table, `src/lib/phoneSwitches.js`, `PagesInsideScreens.jsx` | The only way to tell a build that keeps its own pages to stop. Shows nothing until the row `ios_min_build` is set above a build's number, and that is only done at Anna's word. |
| Minute packs for iPhone are turned on from the server | `PhoneSwitch` row `ios_packs_live`, `src/lib/minutePacks.js` | A true typed into the pages would wait for a new build from Apple. |
| Alarms ten minutes apart, kept by the phone | `AlarmEngine.swift` (`spacing`), see "Alarms close together" below | Was the item for "the next iPhone build". |
| Due while silenced stays quiet | `SharedStore.swift` (`beginQuiet`, `endQuiet`, `wasQuiet`), `NotificationService.swift`, see "Due while silenced" below | Was the item for "the next iPhone build". |

The build says what it has (`ADHDoneViewController`, `window.ADHDoneIPhone`): `signInSheet`,
`spacesAlarms`, and `build` (its number, for "Time to update").

Checked Dec 18 2026, before anything was saved: a walk of the built pages in two test browsers
(the app with the iPhone's bridge, and the sign-in sheet as Safari on adhdone.space), 54 checks,
all passing: the whole Apple sign-in trip, Google with the sheet closed, the sheet failing to
open, log out, email log-in, no signal, the website unchanged, the update screen. The three
Android walks on the same build still pass (32, 42, 34). The ten-minute rule was checked with a
line-for-line stand-in (17 cases). The page-building step of `codemagic.yaml` was run as written
and made the pages; `npx cap copy ios` with the switch on wrote a settings file with no server
url. Both new functions answer from outside (`phoneSwitches`: resting values; `musicFrame`: the
page, and 404 for a video not on its list). Base44 answers pages at `capacitor://localhost`
(`access-control-allow-origin: *`).

The Swift compiles: GitHub's compile check passed on the final change and on each one before it
(runs #50 to #58, the last on commit 51b7275; read on the repo's Actions page Dec 18 2026,
2:58 PM CST. The commit pages themselves show no comment, so read the Actions page).

NOTE Dec 18 2026 (after build 11): the chimes, the four how-to videos and the month GIFs moved from Anna's free Supabase project to Base44's file storage (RULES.md section 5). Build 11's pages still name the Supabase addresses, which work while that project runs. Make the next build before anything goes to App Review so the app no longer depends on it.
NOTE Dec 18 2026 (night): Goals opened to everyone on the website and on Android (RULES.md section 5). Build 11's own pages still carry the old gate (her account only), so an iPhone shows Goals to everyone from the next build.
BUILD 12 (1.3.20), Dec 18 2026: started on Codemagic at 10:32 PM CST (GitHub main at 729ab6f) after Anna asked "how are we on breaking free from pointing at a url and getting a new build sent to apple". It carries what was saved after build 11: the Base44 file addresses (nothing on Supabase), Goals for everyone, and the temporary "Goals is new" popup and Feedback button. Checked first on the same pages with the iPhone's bridge standing in: the Goals popup and Feedback walk 36 of 36, the whole Goals path 41 of 41. "Build the pages", "Sync Capacitor (iOS)" and "Build the IPA" passed and the upload to App Store Connect went through (4 minutes 38 seconds of build time); Apple finished processing it at 10:39 PM CST (its email: "Version 1.3.20 (12) ... has completed processing"), so build 12 is in TestFlight for her own testing. Not yet on a phone.
APP REVIEW AS READ IN APP STORE CONNECT Dec 18 2026, about 10:30 PM CST. ADHDone 1.3.20: Rejected, build 9 attached (the last build that loaded the website). Apple's only message is Dec 1, guideline 5.6: "the app contains features that appear to have been intentionally hidden during the review process". Anna wrote Dec 9 and Dec 14; no answer. GenCare 1.1.0: Rejected, build 5 attached. Nov 13: 4.3 and 4.2.6 (spam; app generation services); her answer Nov 17; Apple Nov 18: "Please resubmit the app for review in App Store Connect once any necessary adjustments have been made"; Dec 7: the same 5.6 message; her messages Dec 9 and Dec 14; no answer. Both 5.6 rejections came within a minute of "In Review". No build with its pages inside (ADHDone 11 or 12, GenCare 7) has been sent to App Review. TO SEND ONE (hers to say): on the version page take the old build off, Add Build, Save; then "Resubmit to App Review" on the App Review page; the review notes should say the screens are now inside the app. GenCare's live site had no /app-sign-in page that night (its main script names no such address), so GenCare still needs its one Publish before build 7 can sign in on a phone. ALSO SEEN: the iPhone pages still hold owner-only bits tied to her phone account's email (AdDiagnosticsCard, HomeSecretLink, two spots in Layout, InstallInstructions, two in Settings, one in NotificationSettings); offered to her as something to leave out of the iPhone build before it goes to review, her call.
BUILD 13 (1.3.20), Dec 18 2026: started on Codemagic at 11:03 PM CST (GitHub main at 5f62bec), at her word ("get rid of owner-only tools. and THEN submit adhdone"). The only difference from build 12: the owner-only tools are not in the pages (RULES.md section 5, "Owner-only tools are left out of the iPhone app"; `VITE_IPHONE_PAGES=1` in "Build the pages", which also stops the build if her address is anywhere in the pages). "Build the pages" passed with the new check, the IPA built and uploaded, and Apple finished processing it at 11:10 PM CST (its emails: "Version 1.3.20 (13) ... has completed processing" and "1.3.20 (13) for iOS is now available to test"), so build 13 is in TestFlight. NOT SUBMITTED: the App Review notes say the only generated content is Support Space and never name Goals, which build 13 shows to everyone, and the notes field has 66 characters left; put to Anna as "goals later" (Goals out of the iPhone app for the first approval) or "goals now" (YES_LIST.md). GenCare was published the same night at 10:50 PM CST at her word ("Publish gencare then"); its live site now answers /app-sign-in, so GenCare build 7 can sign in on a phone.
BUILD 14 (1.3.20), Dec 19 2026: queued on Codemagic about 12:15 AM CST (GitHub main at 82d11bd), at her word "Goals later" (Dec 18, about 11:57 PM CST). The only difference from build 13: Goals is not in the pages (RULES.md section 5, "Goals is not in the iPhone app yet"; "Build the pages" now also stops the build if Goals is anywhere in the pages). It waited about 2 minutes behind another build on the account, then took 4 minutes 55 seconds: "Build the pages" passed with both checks ("Pages built: 4.0M"), the IPA built (17.28 MB) and uploaded, and Apple finished processing it at 12:24 AM CST (its emails: "Version 1.3.20 (14) ... has completed processing" and "1.3.20 (14) for iOS is now available to test"), so build 14 is in TestFlight. With Goals out, her App Review notes are true as written again. NOT SUBMITTED YET: App Store Connect had signed her desktop Chrome out (its sign-in page came up about 12:16 AM CST; the sign-in card was refused by Apple's page in both browsers) and signing in is hers. TO FINISH: on the version page take build 9 off, Add Build 14, add the line "Since last time: all screens are now packaged inside the app." to the notes (62 characters with its line break; 66 are free), Save; then "Resubmit to App Review" on the App Review page. If Apple asks for age-rating answers, the China mainland items or any other declaration on the way, that is hers.

BUILT BY CODEMAGIC Dec 18 2026: build 11 (1.3.20), commit 6ada794. "Build the pages" and "Sync
Capacitor (iOS)" passed with their own checks (the real first page and its script are there, and
the app's settings file names no server url), the IPA built, and App Store Connect finished
processing it, so it is in TestFlight for internal testing. Codemagic shows "finished with
post-processing failed", as it did for build 9: its last step sends the build to outside testers,
and App Store Connect has no TestFlight test information (feedback email, contact name, phone,
email). That is Anna's to fill in if she wants outside testers; it does not hold up her own testing.

NOT checked, because it can't be from here: everything only a phone shows: the
sheet really opening and closing, Sign in with Apple inside it, the Facebook button (never tried
on a real iPhone), the music playing, the keyboard not covering a box. Try all of it on
TestFlight before sending a build to App Review.

BEFORE A PHONE CAN USE THIS BUILD: one Publish. The sign-in page the sheet opens is the LIVE
adhdone.space/app-sign-in, and the live copy does not know the Apple button until then.

KNOWN RISK, told to Anna Dec 18 2026: Sign in with Apple opens Apple's web sign-in inside the
sheet, not the sheet built into iOS, because Base44 cannot take the built-in one. Base44's own
guide says Apple may turn an app down for that.

FROM NOW ON: an iPhone keeps the pages its build shipped with. Anything the server changes has
to keep answering the pages older iPhone builds carry.

## Every native feature, and what it becomes on iPhone

**Nothing is phased.** Every feature goes in the build (Anna, Nov 4 2026: "always BUILD ALL
OF IT. Why would you let me submit something to apple unfinished.. thats not cool"). The
phases that stood here from Oct 30 to Nov 4 2026 were the assistant's own idea, never put to
Anna, and the first App Review build went out without reminder buttons, alarms, the widget,
silence and more. If something truly can't go in (a store rule, an Apple approval that is
missing), it is said in one line BEFORE the build and Anna decides. RULES.md §0.

| Android (files) | iPhone | Status |
|---|---|---|
| Push notifications: NotifyBridge, MainApplication (OneSignal) | NotifyBridge.swift (OneSignal, same app id), started in AppDelegate so a tap that cold-starts the app isn't lost | in |
| Record Notes: RecorderBridge, RecorderService, RecorderStore | RecorderBridge.swift (AVAudioRecorder, `audio` background mode: keeps going with the screen off, 10-minute parts) | in |
| Phone calendars: CalendarBridge | CalendarBridge.swift (EventKit, read) | in |
| Add to phone calendar on a task or event: CalendarBridge.addEvent (Android build 46) | CalendarBridge.addEvent (EventKitUI's New Event sheet, filled in; the person picks the calendar and taps Add; no permission needed on iOS 17+) | in (Nov 2 2026) |
| Notification sound for regular pushes: NotifySound, PushFilter.withOwnSound (Android build 46) | ADHDoneNotify (the Notification Service Extension, `ios/App/ADHDoneNotify`) names the sound on each push; the app downloads the chosen preset or upload once and turns it into a 29-second CAF in Library/Sounds (`SoundFiles.swift`: iOS plays only PCM aiff/wav/caf under 30 s from the app's own folder). Read-aloud for regular pushes: NOT on iPhone — an extension can't speak and can't write a sound file the app's notifications could play — so the picker leaves "Read it to me" out there (`spokenNotify` in phonePlatform.js) and a saved "speak:" means the phone's usual sound | in (Nov 4 2026) |
| Recording-minute packs: BillingBridge (RevenueCat) | BillingBridge.swift (RevenueCat iOS, consumables notes_1h / notes_5h) | in (code); products in App Store Connect + RevenueCat still to make |
| Contact picker: ContactPickerBridge | ContactPickerBridge.swift (Apple's picker, no Contacts permission) | in |
| Task photos: @capacitor/camera | same plugin, iOS side | in |
| Play in-app update: InAppUpdate, NotifyBridge.startAppUpdate | none on iPhone; the update card opens the App Store page (`openPlayStore`) | in |
| Ads: @capacitor-community/admob | same plugin; the tracking prompt (ATT) since Nov 3 2026, kept on the first open (Anna, Nov 4 2026: "Keep both iphone things on the first open"); AdMob iOS app 3513826797 and unit `IOS_AD_UNIT_ID` in src/lib/admob.js | in |
| Buttons on reminders (Done, Snooze 10, Later, Write questions): TaskActions, TaskActionReceiver | The extension names a category on each push by what it is about (`PushData.category`); the app registers the categories (`ReminderActions.swift`). Done and Write questions open the app and the web layer finishes them (OneSignalInit.jsx reads data.actionId). Snooze (a notification of the phone's own 10 minutes on, same buttons, quiet while silenced) and Later (counted; the web app collects it through AlarmBridge.drainActivity) are answered on the phone without opening the app (NotifyBridge.actionHandler) | in (Nov 4 2026) |
| Reminders for finished tasks dropped, one row per reminder: PushFilter, TaskPushes | ADHDoneNotify: a reminder for a task finished, parked or deleted lately (the app writes the ids down at every alarm sync and on the server's "drop" message) goes out empty and silent — iOS shows nothing for an empty notification — and its id is left for the app to take down from Notification Center on its next open; reminders of one task group in one thread. The web app's own tidy on open (iphoneNotificationTidy.js) stays | in (Nov 4 2026) |
| Alarms: AlarmScheduler, AlarmService, AlarmActivity, AlarmReceiver, AlarmStore, AlarmSound, AlarmTheme, AlarmBoost, BootReceiver, RingLog, ChoiceReports, ChoiceSyncWorker, LaterBreak, PairDecisions | `AlarmBridge.swift` + `AlarmEngine.swift` (app target). iOS 26+: AlarmKit — rings full screen over the lock screen, at alarm volume, through silent mode and Focus; a task gets Stop + Snooze 10 min (AlarmKit's own countdown, shown by the widget extension's Live Activity), an event Got it only, an event with something to do ("Add prep notes", "Send a text") Got it + that button, a timer its own button; every choice recorded (`AlarmIntents.swift`) and collected by the web app (drainActivity, ringLog). iOS 17–25, or AlarmKit refused: a notification of the phone's own at the same moment with the alarm sound and the buttons (Done / Snooze / Later; Got it). The list the phone holds lives in the keychain group (SharedStore). The server sends iPhone alarms too since Nov 4 2026, once the phone lists AlarmBridge (`phoneCanRing`, reminderTitle.ts), and its silent set_alarms_task / drop_alarms_task pushes reach the app (AppDelegate.didReceiveRemoteNotification). The permission: `getStatus` reports `alarms`, `requestAlarmAccess` asks (the web's alarm set-up already handles both). `NSAlarmKitUsageDescription` in Info.plist | in (Nov 4 2026) |
| Spoken alarm: AlarmSpeech | "Read it to me" renders the reminder (heading, then body) to a CAF with the phone's voice when the alarm is booked (`SpeechFiles` in SoundFiles.swift; the nearest 24 alarms, one file per sentence) and AlarmKit plays that file; the notification fallback plays the chosen tone. `spokenAlarm` is on for builds that say so (IPHONE_BUILD_HAS) | in (Nov 4 2026) |
| Silence ADHDone 1/2/3 h, vibrate-only during calendar events: ReminderPause, ReminderPauseReceiver, QuietShortcutActivity, AlarmQuiet | `quietFor` / `quietOff` / `quietStatus` and `setEventQuiet` / `setEventWindows` on AlarmBridge: alarms due inside the span become quiet notifications and go back to alarms when it ends (AlarmEngine.replan); the extension silences pushes inside it. Control Center (iOS 18+): "Silence ADHDone" (an hour; `SilenceControl` in ADHDoneWidget/Controls.swift) and "Add to ADHDone" | in (Nov 4 2026) |
| Timer and Focus Mode check-ins spoken aloud | The web app's speak.js uses the browser's own voice (window.speechSynthesis), which WKWebView has, so the check-ins talk on iPhone while the app is open the same as on Android; `AlarmBridge.previewSpeech` / `stopSpeech` (AVSpeechSynthesizer) back the sound picker's Play | in |
| Quick capture that never opens the app: QuickCapture (pinned notification), AddTaskTileService, shortcuts.xml, CaptureActivity, CaptureQueue, CaptureSyncWorker, Base44Api, Base44Session, SessionSnapshotter | iPhone has no pinned notifications; the widget's "+" and the Control Center "Add to ADHDone" button open the app ready for a task | in (Nov 4 2026) |
| Share to ADHDone (text and screenshots): ShareBridge, SharedImageReader | Share Extension (`ios/App/ADHDoneShare`) sends straight to captureText / readImageCapture, never opening the app | in (Oct 31 2026) |
| Today widget with tasks and "+": TodayWidgetProvider, WidgetData, WidgetBridge, WidgetRefreshWorker, WidgetCaptureActivity | `WidgetBridge.swift` (app) + `ios/App/ADHDoneWidget` (WidgetKit): Home Screen small and medium, Lock Screen rectangle, circle and inline line; the list is the one the web app hands over (SharedStore, keychain group); a tap opens Tasks, "+" opens Add Task (adhdone://open?path=…, AppDelegate → WidgetBridge.deliverPath, delivered exactly once like Android). `homeWidget` is on for builds that say so | in (Nov 4 2026) |
| Calendar changes picked up with the app closed: CalendarSyncWorker | `BackgroundCalendarSync.swift`: iOS background app refresh (BGAppRefreshTask `com.mediocreatbest.adhdone.calendar`, about every 4 hours when iOS allows; `fetch` background mode) plus EventKit's "the store changed" notice while the app runs; reads the ticked calendars (CalendarBridge.setSyncCalendars remembers them) and hands changed rows to syncGoogleCalendar (source device, from phone_background), the same rules as Android (empty reads held 6 h, same rows not resent within a day). Best effort: iOS decides when it runs | in (Nov 4 2026) |
| Wake-up detection: WakeWatch, WakeWatchWorker (usage access) | Android only. Hidden on iPhone (Anna, Oct 22 2026) | — |
| Battery optimisation, display over other apps, exact-alarm and full-screen settings, vibrate-only on silent | Android only. Hidden on iPhone; AlarmBridge answers `{ supported: false }` | — |

### How the pieces share data (no App Group)

The app, the share extension, the notification extension and the widget all link the
`ADHDoneShared` Swift package (`ios/App/ADHDoneShared`): `SharedSession` (the sign-in and
the server calls), `SharedStore` (alarms, widget tasks, sounds, silence, choices, "what
rang"), `PushData` (a push's data and its buttons), `AlarmMetadata` (AlarmKit's metadata
type). Everything lives in the keychain group `C6T8GPVSJ3.com.mediocreatbest.adhdone.shared`
— an App Group would need the identifier changed in Apple's developer portal and the
profiles made again; keychain groups come with every profile.

### Targets and bundle ids

| Target | Bundle id | Profile |
|---|---|---|
| App | com.mediocreatbest.adhdone | ADHDone App Store (`adhdone_app_store`) |
| ADHDoneShare (share sheet) | com.mediocreatbest.adhdone.share | ADHDone Share App Store (`adhdone_share_app_store`) |
| ADHDoneNotify (notification extension) | com.mediocreatbest.adhdone.notify | ADHDone Notify App Store (`adhdone_notify_app_store`), made Nov 5 2026 |
| ADHDoneWidget (widget, controls, alarm Live Activity) | com.mediocreatbest.adhdone.widget | ADHDone Widget App Store (`adhdone_widget_app_store`), made Nov 5 2026 |

All four carry the same MARKETING_VERSION (Apple wants them equal).

Codemagic's `ios_signing` only FETCHES profiles that already exist (it matched the
share extension's by bundle-id prefix); it never creates App IDs or profiles. Build 6
(Nov 5 2026) stopped at "Build the IPA" with "requires a provisioning profile" for the
two new targets. The fix, done in Anna's Chrome with her go-ahead: Apple Developer →
Identifiers → register the App ID (no capabilities needed beyond the keychain group,
which comes with every profile) → Profiles → App Store Connect profile with the
"Anna Baird-Ballew (Distribution)" certificate → Codemagic → Personal account settings
→ Code signing identities → iOS provisioning profiles → "Fetch profiles" (uses the
GenCare App Store Connect key) → tick the new ones, give them the reference names
above → "Download selected". A future new target needs the same before its first build.
All profiles expire Oct 28 2027 with the certificate.

## Web app checks for iPhone

- Every Android-only setting, popup and App Guide line must not show on iPhone
  (`Capacitor.getPlatform()` checks; Anna, Oct 22 2026).
- Sign in with Apple must sit next to Google sign-in (App Store guideline 4.8),
  through Base44's built-in Apple sign-in, like GenCare. Done Oct 30 2026:
  `src/components/AppleSignIn.jsx` on Login and Register, iPhone app only. Needs
  Apple switched on in Base44's authentication settings (switched on Oct 30 2026,
  Anna's yes).
- Alarms are in since Nov 4 2026 (AlarmBridge on iPhone); the Alarms card and the alarm
  popups show on the builds that have it. Before that, reminders were ordinary pushes.
- Links to other apps: NotifyBridge.openExternal (Apple Maps, Messages with the
  birthday text filled in), the same name the web already calls.
- Ads: iOS ad unit ids once AdMob has the iOS app (the tracking prompt is already in).

## Before the first App Review submission (Nov 3 2026, Anna: "I want the next build to
## actually be put into review to be on the app store")

Submitted Nov 3 2026, 12:22 PM CST: iOS App 1.3.20, Codemagic build #4 (build number 4,
commit 30dd6de), status "Waiting for Review". Codemagic's post-processing step shows
"failed" on every build because it also tries to submit to TestFlight *external* beta
review, which needs the TestFlight test information (feedback email, reviewer name/phone)
that was never filled in; the IPA still uploads and App Store Connect still processes it,
so that failure can be ignored (or the test info filled in once at
appstoreconnect.apple.com/apps/6828975743/testflight/test-info). To replace the build on a
version: remove the old one (the Delete control on its row) → Add Build → pick → Done →
Save → Add for Review → Submit for Review.

Rejected Nov 3 2026, 4:59 PM CST: Guideline 2.1 "Information Needed" (not a bug report). Apple wants, in
the App Review Notes field: a screen recording from a physical device on the latest iOS that starts at
launch and shows registration, login and account deletion; purpose and audience; setup steps; external
services; regional differences; regulated material. Then resubmit. Web changes reach build 4 with a
Publish, so no new build is needed unless native code changes. Done Nov 4 2026: TestFlight internal group
"Internal" (Anna invited, builds 1, 3, 4); iPhone-only wording on DeleteAccount, Terms, TermsAndConditions
and PrivacyPolicy (no Google Play or Android, no social features, app is free); App Store screenshot 2
removed and the description's "launch into a task" line changed, because Launch and Google Calendar sync
no longer exist on iPhone. Open: guideline 5.1.2(i) needs a popup naming OpenAI and asking permission
before personal data goes there; today OpenAI is named only in the Privacy Policy.

Resubmitted Nov 30 2026, 4:40 PM CST (Anna: "yep resubmit"). Build 7 had sat in "Waiting for Review" since Nov 7 with no word from
Apple, so the version was removed from review, Codemagic build #9 (commit a287c9d: Facebook app events, "Continue with Facebook" kept
inside the app, and build 8's background notification check) was attached, and it was submitted again. The App Review notes now open
with Anna's own introduction (who she is, that she has ADHD and built the app for herself; her ask: "don't make it sound like a canned
thing ... introduce me and why I made the app") and list Meta and Facebook sign-in under outside services; the six things Apple asked
for on Nov 3 are all still answered, and the screen recording link is unchanged (shared with anyone who has the link). The guideline
5.1.2(i) item above is closed: the "Your privacy comes first" screen asks before anything goes to OpenAI, and Apple's tracking
question follows it. Open: App Privacy > Product Interaction still says Analytics only; with Meta's events it should also say
Developer's Advertising or Marketing and be marked as used for tracking (Anna's answer to make; it can be published at any time).
"Continue with Facebook" has not been tried on a real iPhone (TestFlight build 9); if it fails there, hide it on the iPhone in
SocialSignInButtons.jsx until it works.

Rejected Dec 1 2026, 8:43 AM CST: build 9 of 1.3.20. The reason App Store Connect shows on the item is "5.6.0 Developer
Code of Conduct", and the submission reads "Unresolved Issues". Anna answered in the App Review messages on Dec 9 2026,
9:08 AM CST (nothing in the app is hidden from review; the rejection came seconds after review began and the review account was
not used; she lists everything that differs between users). Looked at Dec 9 2026, 12:53 PM CST: no answer from Apple yet, the version
still reads "Rejected". Nothing to rebuild for this; it waits on Apple's reply. App Privacy > Product Interaction still says
Analytics only (looked the same day), so the open item above is still open and still Anna's answer to make.

- App Store privacy answers: filled in by Anna Nov 3 2026 (Identifiers used for
  tracking = Yes; everything collected is linked to the user).
- Tracking prompt in the build: done (above).
- Ads on iPhone: done Nov 3 2026. AdMob iOS app 3513826797 "ADHDone: Done, Despite
  ADHD" (app id ca-app-pub-7979856440890193~3513826797, in Info.plist) and the
  "iPhone interstitial" unit (ca-app-pub-7979856440890193/1949463689, IOS_AD_UNIT_ID
  in src/lib/admob.js). The AdMob account is annabairdballew@gmail.com: open AdMob
  as https://apps.admob.com/v2/apps/list?authuser=annabairdballew@gmail.com (Chrome's
  default Google account has no AdMob account and shows the sign-up page). Still to
  do once the app is on the App Store: AdMob → the iOS app → Add store (the App
  Store listing), which lifts "Requires review" / the ad-serving limit.
- Store name: already "ADHDone: Done, Despite ADHD" in App Store Connect (app 6828975743).
- Price: Free ($0.00, 175 countries), set Nov 3 2026. Content Rights: Anna picks the
  answer herself (ads are third-party content: "Yes … and I have the necessary
  rights"). App Review sign-in: an email+password account made on the Register page,
  typed into the Sign-In Information fields by Anna.
- Minute packs: no products exist in either store (Nov 3 2026: Google Play has no
  one-time products, App Store Connect no in-app purchases), so `IOS_PACKS_LIVE`
  (src/lib/minutePacks.js) keeps buying hidden on iPhone and the Notes page says a
  paid version is coming. Set up later: the two consumables in App Store Connect
  (submitted with an app version), the Paid Apps agreement, RevenueCat's App Store
  app + offering; then flip the flag.
- Account deletion in the app: done (DeleteAccount.jsx asks and files the request
  in-app; the email steps stay for people who can't sign in).
- Privacy policy page updated Nov 3 2026 (ads, contacts, photos, recordings, phone
  calendars) so it matches the answers above.

## Alarms close together: for the next iPhone build (Dec 1 2026)

DONE in the build after 9 (Dec 18 2026). `AlarmEngine.swift` keeps the distance itself
(`spacing`, "Ten minutes apart" at the top of the file): an alarm at a time the app picked that
would ring within ten minutes after another task's alarm rings ten minutes after that one; a
time the person set, a snooze they asked for and a timer are never moved; a second moment of
the same task inside ten minutes of one that rings does not ring. An iPhone books its alarms
ahead of time, so the distance is between the times they are booked for (Android measures from
when the first one was answered). The moved time is kept on the alarm (`ringAt`; `at` stays the
time the reminder was for), and the notification extension reads both, so the regular
notification for a moved alarm stays its quiet copy. The build says so
(`window.ADHDoneIPhone.spacesAlarms`), and `iphoneSpacesAlarms()` in `src/lib/phonePlatform.js`
reads that, so only a build that spaces gets the whole list; build 9 and older still get close
alarms joined into one. What follows is the plan as it was written.

Anna, Dec 1 2026: "Stop combining." (RULES.md §5, "One reminder is about one task".) Smart
Reminders no longer writes one reminder about two tasks, on any phone. On Android the phone
keeps two tasks' alarms 10 minutes apart by itself, and from the build after 51 it never joins
two into one. The iPhone app does not space alarms yet, so the website still merges alarms
within 10 minutes of each other into one before it sends the list (`foldClusters` in
src/components/utils/widgetBridge.js, `IPHONE_SPACES_ALARMS = false` in
src/lib/phonePlatform.js): the first one rings, its words end "Also now: ...", and its Done is
for its own task only. That is the one place left where two tasks share an alarm. A time the
person set is never merged, so it only happens to times the app picked.

To do in the next iPhone build, all of it in that one build: AlarmEngine spaces alarms the way
Android's AlarmService does (an alarm at a time the app picked that would ring within 10
minutes of another task's alarm rings 10 minutes after that one; a time the person set is
never moved; two moments of the same task ring once); the notification extension's check
that quiets a push when its task's alarm is booked within 10 minutes (NotificationService.swift)
follows the moved time; and the app sets a flag the website can read, so
`IPHONE_SPACES_ALARMS` is true for that build and newer only. Until then nothing changes on
iPhone. Do not swap the merge for spacing on the website alone: with the alarm moved 10
minutes, the extension's check would let the push sound at the first time and the alarm ring
after it.

## Android fixes carried over before launch (Oct 30 2026)

Anna: the Android app needed many small fixes after launch; make sure the iPhone app
doesn't. Done: on-screen back arrow (iPhone has no back button; Layout.jsx), Facebook
sign-in hidden on iPhone (it finished in Safari), offline page (public/offline.html,
server.errorPath; was a blank screen), finished tasks' reminders cleared from
Notification Center (NotifyBridge.deliveredTaskIds/clearTask +
IPhoneNotificationTidy.jsx; Android does it with a silent push), no ring-on-arrival
pushes with a 10-minute life for accounts last opened on iPhone
(reminderTitle.phoneCanRing), voice files named .mp4 on iPhone, sounds work again
after a recording (RecorderBridge.releaseAudioSession), Dark theme status bar, ads
not started on iPhone, Parking Lot input no longer zooms. Still to do before App
Review: in-app account deletion (guideline 5.1.1(v); DeleteAccount.jsx is email-only).
Check on a device: keyboard covering inputs (no @capacitor/keyboard yet).

## Set up so far (Oct 30 2026)

- Apple Developer: identifier `com.mediocreatbest.adhdone` (Push Notifications on)
  and the App Store profile "ADHDone App Store" (same distribution certificate as
  GenCare). Codemagic has the profile under reference `adhdone_app_store`.
- Codemagic: application adhdone-android-new added (reads codemagic.yaml). Build 1
  (1.3.20) is in TestFlight; the version page (text, 6 screenshots from the Play
  listing minus the two share-to-app ones, review contact, notes) is filled in.
- GitHub: the compile check runs on every ios/ change; first runs BUILD SUCCEEDED.
- The App Store name "ADHDone" belongs to another developer's app (first released
  Feb 6 2024), so the store name needs a variant; the home-screen name stays ADHDone.
- Share extension (Oct 31 2026): target `ADHDoneShare` (ios/App/ADHDoneShare), bundle
  `com.mediocreatbest.adhdone.share`, its own App ID and App Store profile "ADHDone
  Share App Store" (Codemagic reference `adhdone_share_app_store`). No App Group:
  the app copies the sign-in (the same three localStorage keys Android reads) into
  the keychain group `C6T8GPVSJ3.com.mediocreatbest.adhdone.shared`, which both
  targets list under keychain-access-groups (ios/App/Shared/SharedSession.swift).
  Text or a link goes to captureText; a picture to readImageCapture, then
  captureText. A text that can't be sent (no signal, signed out) waits in the same
  keychain group and the app sends it when it opens, with the same capture_id.
  The app sets `window.ADHDoneIPhone.shareExtension`, and phonePlatform.js only
  offers sharing on iPhone builds that set it. When the version number changes,
  change MARKETING_VERSION on both targets (Apple wants them equal).

## What only Anna can do

1. Apple Developer: register the identifier `com.mediocreatbest.adhdone` with Push
   Notifications on. (No App Groups needed: the extensions share through the keychain
   group. The App IDs and App Store profiles for `com.mediocreatbest.adhdone.notify`
   and `.widget` were registered Nov 5 2026 — see "Targets and bundle ids".)
2. App Store Connect: create the app (name, bundle id above, SKU anything).
3. OneSignal (ADHDone app): add the Apple iOS platform with the same .p8 push key
   GenCare uses.
4. Codemagic: add this repo as an application, and the "adhdone" variable group.
5. RevenueCat (ADHDone project): add the App Store app; its appl_ key goes in
   RC_APPLE_KEY. App Store Connect: the two consumables, notes_1h and notes_5h.
6. A borrowed iPhone with TestFlight for testing.

## Due while silenced: for the next iPhone build (Dec 8 2026)

DONE in the build after 9 (Dec 18 2026). `SharedStore` keeps when the silence began
(`quietSince`) next to its end, turning it off moves the end to now instead of erasing it
(`endQuiet`), and the notification extension gives no sound to a reminder whose own time (`at`
in its data) was inside that span (`wasQuiet`). The app's silence buttons and the Control Center
button both go through `beginQuiet` / `endQuiet`. What follows is the plan as it was written.

Android (the build after 51) keeps a reminder quiet when it was due while ADHDone was silenced but the phone only got it after the silence ended (`ReminderPause.wasSilencedAt`, RULES.md §5 "Silenced means silent for everything"). The iPhone extension (`NotificationService.swift`) only looks at whether ADHDone is silenced at the moment the push arrives (`SharedStore` `quietUntil`). To match: keep when the silence began next to `quietUntil`, stop erasing the end when it is turned off, and give no sound to a push whose send time was inside that span.
