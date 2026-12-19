import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  LayoutDashboard,
  ListTodo,
  Timer,
  MessageCircleHeart,
  Lightbulb,
  Sun,
  Moon,
  TrendingUp,
  BarChart3,
  Share2,
  CalendarDays,
  Bug,
  LogOut,
  User as UserIcon,
  Trophy,
  Users,
  ChevronDown,
  ChevronRight,
  Settings,
  MessageCircle,
  Bell,
  Sparkles,
  Wrench,
  Mic,
  HelpCircle,
  Shield,
  ArrowLeft,
  Cake,
  BookLock,
  BellOff,
  Target,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import MiniPomodoroBar from "./components/shared/MiniPomodoroBar";
import UniversalVoiceAssistant from "./components/shared/UniversalVoiceAssistant";
// NotificationFollowupModal ("Did you do it?") is gone (file removed Nov 4
// 2026): it popped up on its own on every open for any overdue task and for the
// latest smart nudge, and people just tapped No. The only "did you do it?" now
// is the one a notification tap lands on (the TaskNotification page).
// Every popup that opens on its own takes a turn (usePopupTurn / waitForCalm /
// waitForClear in onboarding/onboardingSurface.js): one on screen at a time.
import AppGuideModal from "./components/shared/AppGuideModal";
import RecordingBar from "./components/shared/RecordingBar";
import FocusModePrompt from "./components/shared/FocusModePrompt";
import ScheduledTextSendPopup from "./components/scheduledtexts/ScheduledTextSendPopup";
import BirthdayTextPromptPopup from "./components/birthdays/BirthdayTextPromptPopup";
import TextAskPopup from "./components/tasks/TextAskPopup";
import OwnBirthdayPopup from "./components/birthdays/OwnBirthdayPopup";
import SharedTextReceiver from "./components/shared/SharedTextReceiver";
import SharedImageReceiver from "./components/shared/SharedImageReceiver";
import WidgetTaskSync, { usePluginPresent } from "./components/shared/WidgetTaskSync";
import { pushAlarmTheme } from "./components/utils/widgetBridge";
import WidgetOpenReceiver from "./components/shared/WidgetOpenReceiver";
import HomeZipPrompt from "./components/shared/HomeZipPrompt";
import EventConflictWarning from "./components/shared/EventConflictWarning";
import QuickCapturePrompt, { AlertStylePrompt, AlarmKeepPrompt, AlarmPermissionsDialog, QuietHoursReviewPrompt, QuietHoursNagPrompt, AppUpdatePrompt, WakeOfferPrompt, PushPauseNotice } from "./components/shared/QuickCapturePrompt";
import { FeedbackPrompt, FeedbackAskPrompt } from "./components/support/SupportEscalationCard";
import PageIntroTour from "./components/onboarding/PageIntroTour";
import WelcomeDialog from "./components/onboarding/WelcomeDialog";
import AiConsentDialog from "./components/onboarding/AiConsentDialog";
import CatchUpDialog from "./components/onboarding/CatchUpDialog";
import { applyOnboardingReplay } from "./components/onboarding/onboardingReplay";
import { hydrateOnboardingFlags, clearOnboardingFlags, persistOnboardingFlag } from "./components/onboarding/onboardingSync";
import { ONBOARDING_STEPS, ONBOARDING_STEP_EVENT, isStepDone, markStepDone } from "./components/onboarding/onboardingGate";
import { trackFire } from "@/lib/appTrack";
import { clearSavedLists } from "@/lib/fastOpen";
import { seedTaskSortFromProfile } from "@/hooks/useTaskSort";
import useNewBadges from "@/hooks/useNewBadges";
import HomeSecretLink from "./components/home/HomeSecretLink";
import TaskCaptureProcessor from "./components/shared/TaskCaptureProcessor";
import GoalStepSync from "./components/goals/GoalStepSync";
import { goalsEnabled, GOALS_IN_APP } from "./components/goals/goalsAccess";
import { AppDialogHost } from "@/components/ui/alert-dialog";
import UsageTracker from "./components/shared/UsageTracker";
import { base44 } from "@/api/base44Client";
import { maybeAutoSync } from "@/lib/calendarSync";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import KawaiiMode from "./components/shared/KawaiiMode";
import HalloweenMode from "./components/shared/HalloweenMode";
import FallMode from "./components/shared/FallMode";
import HarvestMode from "./components/shared/HarvestMode";
import WinterMode from "./components/shared/WinterMode";
import ChristmasMode from "./components/shared/ChristmasMode";
import ValentinesMode from "./components/shared/ValentinesMode";
import NewYearsMode from "./components/shared/NewYearsMode";
import StPatricksMode from "./components/shared/StPatricksMode";
import FourthJulyMode from "./components/shared/FourthJulyMode";
import SummerMode from "./components/shared/SummerMode";
import SpringMode from "./components/shared/SpringMode";
import OneSignalInit from "./components/shared/OneSignalInit";
import AdManager from './components/shared/AdManager';
import {
  Tooltip,
  TooltipProvider,
} from "@/components/ui/tooltip";
import EasterEggVideo from "./components/shared/EasterEggVideo";
import LongPressBrandTitle from "./components/eastereggs/LongPressBrandTitle";
// Named with its ending on purpose (Dec 18 2026). The folder also holds
// eggBadge.js (a helper), and on a Mac, where capital letters don't tell two
// file names apart, "EggBadge" without the ending picked that helper: the
// iPhone build, which builds these pages on a Mac, stopped on it.
import EggBadge from "./components/eastereggs/EggBadge.jsx";
import ChaosModeStyles from "./components/eastereggs/ChaosModeStyles";
import { onThisPhone, isIPhoneApp } from "@/lib/phonePlatform";
import { ChevronLeft as IPhoneBackIcon } from "lucide-react";
import IPhoneNotificationTidy from "./components/shared/IPhoneNotificationTidy";
import { WinAskFromLink } from "./components/wins/WinBox";
import WinsSlumpPopup from "./components/wins/WinsSlumpPopup";
import NewInsightsPopup from "./components/shared/NewInsightsPopup";
import RemindersHelpingPopup from "./components/shared/RemindersHelpingPopup";
import StillWantPopup from "./components/shared/StillWantPopup";
import { isOwnerAccount } from "@/lib/ownerTools";
import RepeatOfferPopup from "./components/tasks/RepeatOfferPopup";
import WhatsNextPopup from "./components/tasks/WhatsNextPopup";
import IdeaSavedNotice from "./components/tasks/IdeaSavedNotice";
import WebAddressFooter from "./components/shared/WebAddressFooter";
import { QUIET_CHOICES, quietSteps, quietLabel } from "./components/utils/quietLengths";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

if (typeof document !== 'undefined' && !window.__gads_loaded) {
    window.__gads_loaded = true;
    window.dataLayer = window.dataLayer || [];
    const inIframe = (() => { try { return window.self !== window.top; } catch { return true; } })();
    window.gtag = function gtag() {
        window.dataLayer.push(arguments);
        if (inIframe) {
            try {
                const args = Array.prototype.slice.call(arguments);
                const cmd = args[0];
                window.parent.postMessage({
                    type: 'base44_gtag_event',
                    event: {
                        source: 'gtag',
                        timestamp: new Date().toLocaleTimeString(),
                        command: cmd,
                        params: args.slice(1),
                        type: cmd === 'event' ? (args[1] || 'event') : cmd,
                    },
                }, '*');
            } catch (_e) { /* relay must not break gtag */ }
        }
    };
    const s = document.createElement('script');
    s.src = 'https://www.googletagmanager.com/gtag/js?id=AW-18476377793';
    s.async = true;
    document.head.appendChild(s);
    window.gtag('js', new Date());
    window.gtag('config', 'AW-18476377793', { send_page_view: false });
}

// Labels for the seasonal/special slot in the theme rotation, so the button
// names the theme you're actually looking at instead of falling back to the
// base theme's label ("Light Theme") while a seasonal skin is on screen.
// "Last looked at the app" (last_active_at) also counts coming back to it —
// the phone keeps the app alive in the background, so most looks are a resume,
// not a fresh load. The nudge planner reads it to tell whether its reminders
// are being seen. Written at most every 10 minutes.
const SEEN_WRITE_EVERY_MS = 10 * 60 * 1000;
let lastSeenWriteMs = 0;

const SPECIAL_MODE_LABELS = {
  kawaii: 'Kawaii ✨',
  halloween: 'Halloween 🎃',
  fall: 'Fall 🍂',
  harvest: 'Harvest 🦃',
  winter: 'Winter ❄️',
  christmas: 'Christmas 🎄',
  valentines: "Valentine's 💗",
  newyears: "New Year's 🎉",
  stpatricks: "St. Patrick's ☘️",
  fourthjuly: 'Fourth of July 🎆',
  summer: 'Summer ☀️',
  spring: 'Spring 🌸',
};

// "Quiet notifications" in the side menu: the same quiet as the pinned
// notification's and the Today widget's buttons, for people who use neither.
// The quiet lives on the phone (AlarmBridge.quietFor → ReminderPause):
// reminders and alarms still arrive, just with no sound, vibration or pop-up,
// and it ends on its own. Only app builds that have quietFor offer it; older
// builds and the website never show the menu item.
// Up to 12 hours from here since Dec 8 2026 (utils/quietLengths.js): the phone
// takes 1 to 3 hours a call, so a longer quiet is that call made a few times,
// each one adding onto the last. No new build needed for it.
function useQuietNotifications() {
  const [plugin, setPlugin] = useState(null);
  const [state, setState] = useState({ quiet: false, until: 0, untilLabel: '' });

  // Capacitor can attach its plugins a moment after the page loads.
  useEffect(() => {
    const startedAt = Date.now();
    const poll = setInterval(() => {
      const p = window.Capacitor?.Plugins?.AlarmBridge;
      if (p && typeof p.quietFor === 'function') {
        clearInterval(poll);
        setPlugin(p);
      } else if (Date.now() - startedAt > 15000) {
        clearInterval(poll);
      }
    }, 500);
    return () => clearInterval(poll);
  }, []);

  const apply = useCallback((s) => {
    setState({ quiet: !!s?.quiet, until: Number(s?.until) || 0, untilLabel: s?.untilLabel || '' });
  }, []);

  const refresh = useCallback(async () => {
    if (!plugin) return;
    try {
      apply(await plugin.quietStatus());
    } catch (e) {
      console.warn('[Quiet] status failed', e);
    }
  }, [plugin, apply]);

  // The quiet can also be started or ended from the pinned notification or the
  // widget, so ask the phone again whenever the app comes back to the front,
  // and once a minute while it's open.
  useEffect(() => {
    if (!plugin) return undefined;
    refresh();
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', refresh);
    const every = setInterval(refresh, 60000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', refresh);
      clearInterval(every);
    };
  }, [plugin, refresh]);

  // Flip the menu back the moment the quiet runs out.
  useEffect(() => {
    if (!state.quiet || !state.until) return undefined;
    const t = setTimeout(refresh, Math.max(1000, Math.min(state.until - Date.now() + 1000, 2147483000)));
    return () => clearTimeout(t);
  }, [state.quiet, state.until, refresh]);

  const run = useCallback(async (fn) => {
    try {
      apply(await fn());
    } catch (e) {
      console.error('[Quiet] failed', e);
      refresh();
    }
  }, [apply, refresh]);

  return {
    available: !!plugin,
    ...state,
    refresh,
    quietFor: (hours, extend = false) => run(async () => {
      let last = null;
      const steps = quietSteps(hours);
      for (let i = 0; i < steps.length; i++) {
        // The first call starts the quiet (or adds onto one, for "Add…");
        // every call after it adds onto what the one before it set.
        last = await plugin.quietFor({ hours: steps[i], extend: extend || i > 0 });
      }
      return last || plugin.quietStatus();
    }),
    quietOff: () => run(() => plugin.quietOff()),
  };
}

function LayoutContent({ children, currentPageName, user, authCheckComplete }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { setOpenMobile } = useSidebar();

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('adhd_theme') || 'minimalist';
  });
  const [openSections, setOpenSections] = useState({});
  const [accountabilityNotifications, setAccountabilityNotifications] = useState(0);
  // The recorder plugin (app build 36+) can announce itself a moment after
  // the first render; the menu waits for it rather than deciding once.
  const canRecordNotes = usePluginPresent('RecorderBridge');
  const newDots = useNewBadges(currentPageName, !!(user?.email && authCheckComplete));
  const notesDot = canRecordNotes && newDots.Notes;

  // The phone's status bar. On Android 14 and below the WebView is drawn
  // underneath it (the Capacitor StatusBar plugin's default, overlaysWebView),
  // and the page can't measure the bar (env(safe-area-inset-top) is 0 in an
  // Android WebView), so the header sat on top of the clock (Anna, Oct 13
  // 2026, on the S20 Ultra). Ask the plugin to lay the page out below the bar
  // instead, coloured to match the header. Android 15 and up already lay the
  // page out below it (Capacitor pads for the system bars there), and the
  // plugin makes these calls no-ops.
  useEffect(() => {
    const sb = window.Capacitor?.isNativePlatform?.() ? window.Capacitor?.Plugins?.StatusBar : null;
    if (!sb) return;
    const dark = theme === 'dark';
    (async () => {
      try { await sb.setOverlaysWebView({ overlay: false }); } catch (e) { /* older plugin */ }
      try { await sb.setBackgroundColor({ color: dark ? '#111827' : '#ffffff' }); } catch (e) { /* ignored on 15+ */ }
      try { await sb.setStyle({ style: dark ? 'DARK' : 'LIGHT' }); } catch (e) { /* ignored */ }
    })();
    // iPhone: the two calls above are Android-only, and the strips behind the
    // clock and the home bar show the page's own background, which stayed white
    // in the Dark theme while the clock turned white: white on white. Match
    // the header there instead (Oct 30 2026, before the first iPhone build).
    if (isIPhoneApp()) {
      try { document.body.style.backgroundColor = dark ? '#111827' : ''; } catch (e) { /* ignored */ }
    }
  }, [theme]);
  // After the first-run chat, a red dot on the menu button and on "App Guide"
  // until the guide has been opened once (onboardingGate: guideNudge/guideSeen).
  // Re-read when a step lands (the chat closing, the guide opening) and when
  // the account's flags arrive at sign-in.
  const guideDotNow = () => isStepDone(ONBOARDING_STEPS.guideNudge) && !isStepDone(ONBOARDING_STEPS.guideSeen);
  const [guideDot, setGuideDot] = useState(guideDotNow);
  useEffect(() => {
    const onStep = () => setGuideDot(guideDotNow());
    onStep();
    window.addEventListener(ONBOARDING_STEP_EVENT, onStep);
    return () => window.removeEventListener(ONBOARDING_STEP_EVENT, onStep);
  }, [user?.email, authCheckComplete]);
  const anyDot = newDots.ParkingLot || notesDot || guideDot;
  // The App Guide button pulses while its dot is on. Anna's account only for
  // now, to test it first (Oct 16 2026); see the button below.
  const guidePulse = guideDot && isOwnerAccount(user);
  const getDateBasedMode = () => {
    const now = new Date();
    const month = now.getMonth() + 1; // 1-12
    const day = now.getDate();

    // TEMPORARY (Oct 31 2026): Anna's account previews a season, now harvest.
    // Remove this line to put her back on the real date-based season.

    // Christmas: Dec 20 - Dec 26
    if (month === 12 && day >= 20 && day <= 26) return 'christmas';
    // New Years: Dec 27 - Jan 5
    if ((month === 12 && day >= 27) || (month === 1 && day <= 5)) return 'newyears';
    // Valentine's: Feb 10 - Feb 16
    if (month === 2 && day >= 10 && day <= 16) return 'valentines';
    // St. Patrick's: Mar 10 - Mar 20
    if (month === 3 && day >= 10 && day <= 20) return 'stpatricks';
    // Fourth of July: Jul 1 - Jul 7
    if (month === 7 && day >= 1 && day <= 7) return 'fourthjuly';
    // Halloween: all of October, through the day after Halloween
    if (month === 10 || (month === 11 && day === 1)) return 'halloween';
    // Spring: Mar 21 - May 31
    if ((month === 3 && day >= 21) || month === 4 || month === 5) return 'spring';
    // Summer: Jun 1 - Aug 31 (excluding Jul 1-7)
    if (month === 6 || (month === 7 && day > 7) || month === 8) return 'summer';
    // Harvest: Nov 22 - Nov 26
    if (month === 11 && day >= 22 && day <= 26) return 'harvest';
    // Fall: September, Nov 2 - Nov 21, Nov 27 - Nov 30
    if (month === 9 || (month === 11 && day >= 2)) return 'fall';
    // Winter: Dec 1 - Dec 19
    if (month === 12 && day <= 19) return 'winter';
    // Jan 6 - Feb 9, Feb 17 - Mar 9
    if ((month === 1 && day >= 6) || (month === 2 && (day < 10 || day > 16)) || (month === 3 && day < 10)) return 'winter';

    return 'normal';
  };

  const [specialMode, setSpecialMode] = useState(() => {
    return localStorage.getItem('special_mode') || 'normal';
  });
  const [seasonalUnlocked, setSeasonalUnlocked] = useState(() => {
    return localStorage.getItem('seasonal_unlocked') === 'true';
  });
  // The seasonal-theme secret wanders. It used to sit at the bottom of the
  // Focus Timer page only, where hardly anyone scrolled, so hardly anyone
  // found it. Now it's on one page a day, from the pages people actually
  // visit; today's page comes from the date, so it stays put all day and
  // moves overnight. Found once, it stops wandering: the seasonal theme AND
  // kawaii both join the theme rotation (light → dark → colorful → spicy →
  // seasonal → kawaii → light).
  // Since Oct 27 2026 it stays on Home and moves between spots there each
  // day (HomeSecretLink.SECRET_SPOTS); the page-to-page wander is over. The
  // "bottom" spot is the one rendered here, under the page.
  const [secretFound, setSecretFound] = useState(false);
  const findSecret = () => {
    const seasonal = getDateBasedMode();
    setSeasonalUnlocked(true);
    setSpecialMode(seasonal);
    setTheme('minimalist');
    try {
      localStorage.setItem('seasonal_popup_shown', 'true');
      localStorage.setItem('kawaii_popup_shown', 'true');
    } catch (e) { /* the popup just shows once more some day */ }
    persistOnboardingFlag('seasonal_popup_shown');
    persistOnboardingFlag('kawaii_popup_shown');
    setSecretFound(true);
    saveThemeToProfile('minimalist', seasonal, true);
    trackFire('easter_egg_found', { props: { egg: 'Seasonal theme', found_on: currentPageName } });
  };
  const findSecretRef = React.useRef(findSecret);
  findSecretRef.current = findSecret;
  useEffect(() => {
    const onFind = () => findSecretRef.current();
    window.addEventListener('adhd-find-secret', onFind);
    return () => window.removeEventListener('adhd-find-secret', onFind);
  }, []);
  const [showAppGuide, setShowAppGuide] = useState(false);
  const quietNotifications = useQuietNotifications();
  const [showQuietPicker, setShowQuietPicker] = useState(false);
  const [showSpicyBrainsExplanation, setShowSpicyBrainsExplanation] = useState(false);

  useEffect(() => {
    localStorage.setItem('adhd_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('special_mode', specialMode);
    document.documentElement.setAttribute('data-theme', specialMode);
  }, [specialMode]);

  // The full-screen alarm copies whatever the page is painted with, so tell
  // native every time the look changes (after the new styles have applied).
  useEffect(() => {
    const t = setTimeout(() => { pushAlarmTheme().catch(() => {}); }, 600);
    return () => clearTimeout(t);
  }, [theme, specialMode]);

  const loadAccountabilityNotifications = async () => {
    if (!user || !user.email || !authCheckComplete) {
      setAccountabilityNotifications(0);
      return;
    }

    try {
      const connections = await base44.entities.AccountabilityConnection.filter({
        recipient_email: user.email,
        status: 'pending'
      });
      setAccountabilityNotifications(connections.length);
    } catch (error) {
      console.error("Error loading accountability notifications:", error);
      setAccountabilityNotifications(0);
    }
  };

  useEffect(() => {
    if (user && user.email && authCheckComplete) {
      loadAccountabilityNotifications();
      const interval = setInterval(loadAccountabilityNotifications, 30000);
      return () => clearInterval(interval);
    } else {
      setAccountabilityNotifications(0);
    }
  }, [user, authCheckComplete]);

  // Sync theme preferences from user profile (source of truth for cross-device persistence)
  useEffect(() => {
    if (user && user.email && authCheckComplete) {
      const savedSpecialMode = user.special_mode || 'normal';
      // Seasonal themes are date-driven: re-derive the current season on every
      // app open so a user who turned it on in July isn't stuck in summer
      // forever. Kawaii is a manual choice, so it's never overridden.
      const DATE_DRIVEN = ['christmas', 'newyears', 'valentines', 'stpatricks', 'fourthjuly', 'summer', 'spring', 'halloween', 'harvest', 'fall', 'winter'];
      let userSpecialMode = savedSpecialMode;
      if (DATE_DRIVEN.includes(savedSpecialMode)) {
        const current = getDateBasedMode();
        if (current !== savedSpecialMode) {
          userSpecialMode = current;
          base44.auth.updateMe({ special_mode: current }).catch(() => {});
        }
      }
      setSpecialMode(userSpecialMode);
      localStorage.setItem('special_mode', userSpecialMode);
      // A seasonal/special mode always uses the clean minimalist base — never
      // mix in a previously chosen theme (e.g. spicybrains) that may still be
      // sitting on the profile from before the seasonal switch was saved.
      if (userSpecialMode !== 'normal') {
        setTheme('minimalist');
        localStorage.setItem('adhd_theme', 'minimalist');
      } else if (user.adhd_theme) {
        setTheme(user.adhd_theme);
        localStorage.setItem('adhd_theme', user.adhd_theme);
      }
      if (user.seasonal_unlocked) {
        setSeasonalUnlocked(true);
        localStorage.setItem('seasonal_unlocked', 'true');
      }
      // Choices the account remembers for a reinstall or a new phone: how the
      // task list is sorted and whether My Tasks shows sections or days. This
      // phone's own copy wins while it exists (a fresh choice here is never
      // snapped back); these only fill in when the phone has none.
      seedTaskSortFromProfile(user);
      try {
        const mode = user.tasks_view_mode;
        if ((mode === 'sections' || mode === 'days' || mode === 'tags') && localStorage.getItem('tasks_view_mode') === null) {
          localStorage.setItem('tasks_view_mode', mode);
          window.dispatchEvent(new CustomEvent('tasks-view-mode-seeded', { detail: { mode } }));
        }
      } catch (e) { /* no storage */ }
    }
  }, [user, authCheckComplete]);

  // Android back button handler — registered ONCE. The current path lives in a
  // ref so the listener never has a stale pathname (re-registering per route
  // leaked listeners, and a stale "on Home" one would exit the app from Tasks).
  const pathnameRef = React.useRef(location.pathname);
  useEffect(() => { pathnameRef.current = location.pathname; }, [location.pathname]);

  useEffect(() => {
    // Check if Capacitor is available (only in native builds)
    if (typeof window !== 'undefined' && window.Capacitor) {
      let handle = null;
      const setupBackButton = async () => {
        try {
          const { App } = window.Capacitor.Plugins;
          
          handle = await App.addListener('backButton', ({ canGoBack }) => {
            // A popup/dialog/sheet is open — back should close it, never exit
            // the app. Dialogs don't push history entries, so without this the
            // back press on Home while a modal is open would quit the app.
            const openOverlay = document.querySelector(
              '[data-state="open"][role="dialog"], [data-state="open"][role="alertdialog"], [data-radix-popper-content-wrapper] [data-state="open"]'
            );
            if (openOverlay) {
              document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
              openOverlay.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
              return;
            }
            if (pathnameRef.current === createPageUrl('Home') || !canGoBack) {
              App.exitApp();
            } else {
              navigate(-1);
            }
          });
        } catch (error) {
          console.log('Capacitor App plugin not available:', error);
        }
      };

      setupBackButton();
      return () => { handle?.remove?.(); };
    }
  }, [navigate]);

  // The Settings page's theme picker tells the shell what was chosen, so the
  // header, side menu and seasonal overlays switch at once — no reload.
  useEffect(() => {
    const onThemeChanged = (e) => {
      const d = e?.detail || {};
      if (d.theme) setTheme(d.theme);
      if (d.specialMode) setSpecialMode(d.specialMode);
      if (typeof d.seasonalUnlocked === 'boolean') setSeasonalUnlocked(d.seasonalUnlocked);
      if (d.explainSpicy) setShowSpicyBrainsExplanation(true);
      else if (d.theme === 'spicybrains' && !localStorage.getItem('spicybrains_explanation_seen')) {
        localStorage.setItem('spicybrains_explanation_seen', 'true');
        persistOnboardingFlag('spicybrains_explanation_seen');
        setTimeout(() => setShowSpicyBrainsExplanation(true), 500);
      }
    };
    window.addEventListener('adhd-theme-changed', onThemeChanged);
    return () => window.removeEventListener('adhd-theme-changed', onThemeChanged);
  }, []);

  const saveThemeToProfile = async (newTheme, newSpecialMode, newSeasonalUnlocked) => {
    localStorage.setItem('adhd_theme', newTheme);
    localStorage.setItem('special_mode', newSpecialMode);
    localStorage.setItem('seasonal_unlocked', newSeasonalUnlocked ? 'true' : 'false');
    try {
      await base44.auth.updateMe({
        adhd_theme: newTheme,
        special_mode: newSpecialMode,
        seasonal_unlocked: newSeasonalUnlocked
      });
    } catch (e) {
      console.error('Failed to save theme to profile:', e);
    }
  };

  const toggleTheme = () => {
    // Seasonal → kawaii → back to light (both come with the secret). No page
    // reload — the seasonal overlays and the theme CSS both render off state,
    // so reloading was pure jank (and could land before the profile save).
    if (specialMode !== 'normal') {
      if (specialMode !== 'kawaii') {
        setSpecialMode('kawaii');
        setTheme('minimalist');
        saveThemeToProfile('minimalist', 'kawaii', seasonalUnlocked);
        return;
      }
      setSpecialMode('normal');
      setTheme('minimalist');
      saveThemeToProfile('minimalist', 'normal', seasonalUnlocked);
      return;
    }

    // Cycle through the 4 main themes
    const themeOrder = ['minimalist', 'dark', 'colorful', 'spicybrains'];
    const currentIndex = themeOrder.indexOf(theme);

    // After spicybrains: go to seasonal if unlocked, otherwise back to minimalist
    if (currentIndex === themeOrder.length - 1) {
      if (seasonalUnlocked) {
        const seasonal = getDateBasedMode();
        setSpecialMode(seasonal);
        setTheme('minimalist');
        saveThemeToProfile('minimalist', seasonal, seasonalUnlocked);
        return;
      }
      // Not unlocked — wrap to minimalist
      setTheme('minimalist');
      saveThemeToProfile('minimalist', 'normal', seasonalUnlocked);
      return;
    }

    const nextTheme = themeOrder[(currentIndex + 1) % themeOrder.length];
    setTheme(nextTheme);
    saveThemeToProfile(nextTheme, 'normal', seasonalUnlocked);

    if (nextTheme === 'spicybrains') {
      const hasSeenExplanation = localStorage.getItem('spicybrains_explanation_seen');
      if (!hasSeenExplanation) {
        setTimeout(() => {
          setShowSpicyBrainsExplanation(true);
          localStorage.setItem('spicybrains_explanation_seen', 'true');
          // Once per account, not once per phone.
          persistOnboardingFlag('spicybrains_explanation_seen');
        }, 500);
      }
    }
  };

  const handleLogout = async () => {
    try {
      // The lists saved on this phone for a fast open go with the sign-out.
      await clearSavedLists();
      await base44.auth.logout();
      window.location.reload();
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const isSeasonalTheme = () => {
    return ['christmas', 'valentines', 'newyears', 'stpatricks', 'fourthjuly', 'summer', 'spring', 'kawaii', 'halloween', 'harvest', 'fall', 'winter'].includes(specialMode);
  };

  const getBackgroundClass = () => {
    if (theme === 'dark') return 'bg-[#0a0a0b]';
    if (theme === 'minimalist') return 'bg-gradient-to-br from-stone-50 via-sage-50 to-stone-100';
    if (theme === 'spicybrains') return '';
    return 'bg-gradient-to-br from-purple-50 via-orange-50 to-teal-50';
  };

  const getSpecialModeCardClass = useCallback(() => {
    if (specialMode === 'normal') return '';
    return `${specialMode}-card`;
  }, [specialMode]);

  const getSeasonalBackgroundStyle = () => {
    // Phone (narrow) picture first, computer (wide) picture second.
    const OLD = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68dd79726fce6eca73056b9b/';
    const B44 = 'https://media.base44.com/images/public/68dd79726fce6eca73056b9b/';
    const pickBg = (phone, computer) => `url('${typeof window !== 'undefined' && window.innerWidth < 768 ? phone : computer}')`;
    const backgrounds = {
      kawaii: null,
      halloween: pickBg('https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68dd79726fce6eca73056b9b/ba3d7eb0b_c9c617da-1d0c-4fed-9830-7f692c5bac3d.png', `${B44}c819ab80d_generated_image.png`),
      fall: pickBg('https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68dd79726fce6eca73056b9b/01f77998a_ChatGPTImageOct15202504_16_28PM.png', `${B44}1aa9372a0_generated_image.png`),
      // Phones (tall screens) get a version with everything down the middle;
      // computers (wide screens) get one with everything across the middle.
      harvest: typeof window !== 'undefined' && window.innerWidth < 768
        ? "url('https://media.base44.com/images/public/68dd79726fce6eca73056b9b/e4a122664_generated_image.png')"
        : "url('https://media.base44.com/images/public/68dd79726fce6eca73056b9b/80f665f68_generated_image.png')",
      winter: typeof window !== 'undefined' && window.innerWidth < 768
        ? "url('https://media.base44.com/images/public/68dd79726fce6eca73056b9b/fc560f750_generated_image.png')"
        : "url('https://media.base44.com/images/public/68dd79726fce6eca73056b9b/7fd4e35ff_generated_image.png')",
      christmas: pickBg(`${OLD}8e296b8ab_1ChatGPTImageOct15202504_16_05PM.png`, `${B44}73052e585_generated_image.png`),
      valentines: pickBg(`${OLD}c990d460e_2ChatGPTImageOct15202504_16_09PM.png`, `${B44}e0b360a00_generated_image.png`),
      newyears: pickBg(`${OLD}829d2e43c_3ChatGPTImageOct15202504_11_12PM.png`, `${B44}5c1230878_generated_image.png`),
      stpatricks: pickBg(`${OLD}4e394e799_4ChatGPTImageOct15202504_14_19PM.png`, `${B44}cba16f929_generated_image.png`),
      fourthjuly: pickBg(`${OLD}b2551ae2b_5ChatGPTImageOct15202504_16_16PM.png`, `${B44}a9aa265ca_generated_image.png`),
      summer: pickBg(`${OLD}3db9fd982_ChatGPTImageOct15202504_16_19PM.png`, `${B44}bb9ddca19_generated_image.png`),
      spring: pickBg(`${OLD}7005cb267_ChatGPTImageOct15202504_16_23PM.png`, `${B44}dbe4dd94d_generated_image.png`),
    };

    if (specialMode === 'kawaii') {
      return {
        backgroundColor: '#FFB6D9',
      };
    }

    if (backgrounds[specialMode]) {
      return {
        backgroundImage: backgrounds[specialMode],
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      };
    }
    return {};
  };

  const handleNavClick = () => {
    setOpenMobile(false);
  };

  const mainMenuPages = [
    createPageUrl("Home"),
    "/",
    createPageUrl("Tasks"),
    createPageUrl("FocusTimer"),
    createPageUrl("Progress"),
    createPageUrl("SupportSpace"),
    createPageUrl("ParkingLot"),
    createPageUrl("Accountability"),
    createPageUrl("Chat"),
    createPageUrl("FocusRooms"),
    createPageUrl("ProfileSettings"),
  ];

  const isMainMenuPage = mainMenuPages.includes(location.pathname);

  const navigationItems = [
    {
      title: "Home",
      url: createPageUrl("Home"),
      icon: LayoutDashboard,
    },
    {
      title: "Tasks",
      url: createPageUrl("Tasks"),
      icon: ListTodo,
    },
    {
      title: "Calendar",
      url: createPageUrl("Calendar"),
      icon: CalendarDays,
    },
    {
      title: "Tools",
      isCollapsible: true,
      icon: Wrench,
      subItems: [
        // Pomodoro Timer since Nov 2 2026 (Anna: "rename focus timer to
        // Pomodoro timer"); the page's own heading already said that.
        {
          title: "Pomodoro Timer",
          url: createPageUrl("FocusTimer"),
          icon: Timer,
        },
        {
          title: "Parking Lot",
          url: createPageUrl("ParkingLot"),
          icon: Lightbulb,
          dot: newDots.ParkingLot,
        },
        // Everywhere (Anna, Oct 31 2026): recording needs the phone's recorder,
        // but the website still opens the recordings and their notes.
        { title: "Record Notes", url: createPageUrl("Notes"), icon: Mic, dot: notesDot },
        // Decision Maker came out of the menu Nov 2 2026 (Anna: "we can hide
        // the decision maker"): 6 people opened it, none used it. The page is
        // kept; /DecisionMaker still opens it. Places moved into Settings the
        // same day (/settings?section=places; /Places redirects there).
        // Goals (GOALS_PORT.md): only for the accounts goalsAccess.js lets in,
        // and not in the iPhone app's pages for now (GOALS_IN_APP).
        ...(GOALS_IN_APP && goalsEnabled(user) ? [{ title: "Goals", url: createPageUrl("Goals"), icon: Target }] : []),
      ],
    },
    {
      title: "Reflect",
      isCollapsible: true,
      icon: Sparkles,
      subItems: [
        // How they're feeling sits with the other looking-inward pages, not
        // with the doing tools (Anna, Sept 27 2026).
        // Support Space again since Nov 1 2026 (Anna: "let's name talk it out
        // back to Support Space"; Base44's builder renamed it Sep 10 2026).
        {
          title: "Support Space",
          url: createPageUrl("SupportSpace"),
          icon: MessageCircleHeart,
        },
        {
          title: "Insights",
          url: createPageUrl("Progress"),
          icon: TrendingUp,
        },
        // Diary came out of the menu Oct 31 2026 (Anna: "I am kind of thinking
        // we get rid of diary"): 3 entries ever, all from her own accounts. The
        // page and its entries are kept; /Diary still opens it.
      ],
    },
  ];

  return (
    <div
      id="adhdone-app-bg"
      className={`min-h-screen flex w-full overflow-hidden ${
        specialMode === 'normal' ? getBackgroundClass() : ''
      }`}
      style={{
        ...(isSeasonalTheme() ? getSeasonalBackgroundStyle() : {}),
        paddingTop: 'env(safe-area-inset-top)',
        height: '100vh',
        maxHeight: '100vh'
      }}
    >
      {user && <OneSignalInit user={user} />}
      <AdManager user={user} />
      {specialMode === 'kawaii' && <KawaiiMode />}
      {specialMode === 'halloween' && <HalloweenMode />}
      {specialMode === 'fall' && <FallMode />}
      {specialMode === 'harvest' && <HarvestMode />}
      {specialMode === 'winter' && <WinterMode />}
      {specialMode === 'christmas' && <ChristmasMode />}
      {specialMode === 'valentines' && <ValentinesMode />}
      {specialMode === 'newyears' && <NewYearsMode />}
      {specialMode === 'stpatricks' && <StPatricksMode />}
      {specialMode === 'fourthjuly' && <FourthJulyMode />}
      {specialMode === 'summer' && <SummerMode />}
      {specialMode === 'spring' && <SpringMode />}
      <EasterEggVideo />
      <EggBadge />
      <ChaosModeStyles user={user} />

      {isSeasonalTheme() && !['summer', 'spring', 'valentines', 'stpatricks', 'kawaii', 'halloween', 'harvest', 'fall', 'winter'].includes(specialMode) && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
      )}

      {['summer', 'spring', 'valentines', 'stpatricks', 'fall', 'harvest'].includes(specialMode) && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.4)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
      )}

      {specialMode === 'winter' && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(173, 216, 230, 0.3)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
      )}

      <style>{`
          ${!isSeasonalTheme() && theme === 'minimalist' ? `
            :root {
              --primary: 142 76% 36%;
              --primary-foreground: 0 0% 100%;
              --secondary: 40 20% 96%;
              --accent: 142 30% 85%;
              --muted: 40 10% 95%;
              --card: 0 0% 100%;
              --background: 0 0% 100%;
              --foreground: 0 0% 9%;
              --border: 0 0% 91%;
              --input: 0 0% 9%;
              --ring: 142 76% 36%;
            }
            .sage-50 { background-color: #f0f4f1; }
          ` : !isSeasonalTheme() && theme === 'dark' ? `
            :root {
              --primary: 142 76% 45%;
              --primary-foreground: 0 0% 100%;
              --secondary: 240 4% 12%;
              --secondary-foreground: 0 0% 98%;
              --accent: 240 4% 20%;
              --accent-foreground: 0 0% 98%;
              --muted: 240 4% 15%;
              --card: 17 20% 12%;
              --card-foreground: 0 0% 98%;
              --popover: 17 20% 12%;
              --popover-foreground: 0 0% 98%;
              --background: 17 20% 8%;
              --foreground: 0 0% 98%;
              --border: 240 4% 18%;
              --input: 17 20% 12%;
              --ring: 142 76% 45%;
            }
          ` : !isSeasonalTheme() && theme === 'spicybrains' ? `
            :root {
              --primary: 330 100% 50%;
              --primary-foreground: 0 0% 100%;
              --secondary: 280 100% 70%;
              --accent: 180 100% 50%;
              --muted: 60 100% 75%;
              --card: 0 0% 100%;
              --card-foreground: 0 0% 9%;
              --background: 330 100% 98%;
              --foreground: 0 0% 9%;
              --border: 330 100% 80%;
              --input: 0 0% 9%;
              --ring: 330 100% 50%;
            }

            .spicybrains-card {
              background: linear-gradient(135deg, #ff6b9d 0%, #c06bff 50%, #6bc5ff 100%) !important;
              border: 3px solid #ffff00 !important;
              box-shadow: 0 8px 32px rgba(255, 0, 255, 0.3) !important;
            }

            .spicybrains-text {
              color: #000000 !important;
              text-shadow: 2px 2px 0px #ffff00, -2px -2px 0px #ff00ff;
            }

            .spicybrains-button {
              background: linear-gradient(45deg, #ff0080, #ff8c00, #40e0d0) !important;
              border: 2px solid #ffff00 !important;
              box-shadow: 0 4px 15px rgba(255, 0, 128, 0.4) !important;
              font-weight: bold !important;
              text-transform: uppercase !important;
              letter-spacing: 1px !important;
            }

            .spicybrains-input {
              border: 3px solid #ff00ff !important;
              background: linear-gradient(to right, #fff9c4, #ffecb3) !important;
            }
          ` : !isSeasonalTheme() ? `
            :root {
              --primary: 271 91% 65%;
              --primary-foreground: 0 0% 100%;
              --secondary: 33 100% 95%;
              --accent: 173 80% 70%;
              --muted: 271 20% 95%;
              --card: 0 0% 100%;
              --background: 0 0% 100%;
              --foreground: 0 0% 9%;
              --border: 0 0% 91%;
              --input: 0 0% 9%;
              --ring: 271 91% 65%;
            }
          ` : ''}

          html, body {
            overflow-x: hidden;
            width: 100%;
            max-width: 100vw;
          }

          * {
            box-sizing: border-box;
          }

          .kawaii-card,
          .fall-card,
          .harvest-card,
          .winter-card,
          .valentines-card,
          .stpatricks-card,
          .summer-card,
          .spring-card {
            background: rgba(255, 255, 255, 0.7) !important;
            backdrop-filter: blur(12px) !important;
            -webkit-backdrop-filter: blur(12px) !important;
            border: 1px solid rgba(255, 255, 255, 0.3) !important;
          }
          /* Halloween's cards are dark glass: see HalloweenMode.jsx. */
        `}</style>

      <TooltipProvider>
          {/* On a computer (768px and wider) the menu is a fixed panel down the
              left with a gap held open for it. "relative" used to sit in this
              list and beat the panel's "fixed", so the panel dropped below the
              screen: an empty strip on the left and a menu button that seemed
              to do nothing (Anna, Oct 31 2026). Phones use the slide-out
              sheet and never see this className. */}
          <Sidebar className={`border-r z-10 ${
            isSeasonalTheme()
              ? 'bg-white/70 backdrop-blur-md border-white/30'
              : theme === 'dark'
                ? 'bg-gray-950 border-gray-800'
                : theme === 'spicybrains'
                  ? 'bg-gradient-to-br from-pink-300 via-purple-300 to-cyan-300 border-yellow-400'
                  : 'border-gray-200/50 backdrop-blur-sm bg-white/80'
          }`}>
            <SidebarHeader className={`${
              isSeasonalTheme()
                ? 'border-0'
                : theme === 'dark'
                  ? 'bg-gray-900 border-0'
                  : theme === 'spicybrains'
                    ? 'bg-gradient-to-r from-pink-400 to-purple-400 border-0'
                    : 'border-0'
            }`} style={{
              paddingTop: 'max(3rem, calc(2rem + env(safe-area-inset-top)))',
              paddingLeft: '1.5rem',
              paddingRight: '1.5rem',
              paddingBottom: '1.5rem'
            }}>
              <div className="flex items-center gap-3">
                {user && user.profile_picture_url ? (
                    <Link to={createPageUrl("Profile")} onClick={handleNavClick}>
                        <img
                            src={user.profile_picture_url}
                            alt="Profile"
                            className="w-10 h-10 rounded-full object-cover"
                        />
                    </Link>
                ) : (
                    <Link to={createPageUrl("Profile")} onClick={handleNavClick}>
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-white text-xl ${
                            theme === 'minimalist'
                                ? 'bg-gradient-to-br from-green-600 to-green-700'
                                : theme === 'dark'
                                    ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                                    : theme === 'spicybrains'
                                      ? 'bg-gradient-to-br from-pink-500 to-yellow-500 border-2 border-cyan-400'
                                      : 'bg-gradient-to-br from-green-500 to-emerald-600'
                        }`}>
                            {user?.full_name?.charAt(0)?.toUpperCase() || 'A'}
                        </div>
                    </Link>
                )}
                <Link to={createPageUrl("Home")} onClick={handleNavClick}>
                  <div>
                    <h2 className={`font-bold text-lg ${
                      theme === 'dark' ? 'text-white' : theme === 'spicybrains' ? 'text-gray-900' : 'text-gray-900'
                    }`}>{user?.full_name || 'ADHDone'}</h2>
                    <p className={`text-xs ${
                      theme === 'dark' ? 'text-gray-400' : theme === 'spicybrains' ? 'text-gray-800 font-medium' : 'text-gray-500'
                    }`}>You've got this</p>
                  </div>
                </Link>
              </div>
            </SidebarHeader>

            <SidebarContent className={`${
              theme === 'dark' ? 'bg-gray-950' : theme === 'spicybrains' ? 'bg-gradient-to-br from-pink-200 via-purple-200 to-cyan-200' : ''
            }`} style={{
              paddingTop: '0.75rem',
              paddingBottom: '2.5rem',
              paddingLeft: '0.75rem',
              paddingRight: '0.75rem'
            }}>
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-1">
                    {navigationItems.map((item) => {
                      if (item.isCollapsible) {
                        // Open by itself while you're on one of its pages, but the arrow
                        // still closes it (Anna, Oct 12 2026: it couldn't be closed from
                        // inside, e.g. Tools while on Parking Lot). A tap always wins.
                        const tapped = openSections[item.title];
                        const isOpen = tapped !== undefined ? !!tapped : item.subItems.some((s) => location.pathname === s.url);
                        const onOpenChange = (open) => setOpenSections((prev) => ({ ...prev, [item.title]: open }));

                        return (
                          <Collapsible
                            key={item.title}
                            open={isOpen}
                            onOpenChange={onOpenChange}
                          >
                            <SidebarMenuItem>
                              <CollapsibleTrigger asChild>
                                <SidebarMenuButton
                                  className={`rounded-xl transition-all duration-200 ${
                                    isSeasonalTheme()
                                      ? 'hover:bg-white/50 text-gray-800'
                                      : theme === 'dark'
                                        ? 'hover:bg-gray-800 text-gray-300 hover:text-white'
                                        : theme === 'spicybrains'
                                          ? 'hover:bg-gradient-to-r hover:from-yellow-300 hover:to-pink-300 text-gray-900 font-medium'
                                          : 'hover:bg-gray-50 text-gray-700'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 py-3 w-full">
                                    <item.icon className="w-5 h-5" />
                                    <span className="flex-1">{item.title}</span>
                                    {item.subItems.some((s) => s.dot) && <span className="w-2.5 h-2.5 rounded-full bg-red-500" />}
                                    {isOpen ? (
                                      <ChevronDown className="w-4 h-4" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4" />
                                    )}
                                  </div>
                                </SidebarMenuButton>
                              </CollapsibleTrigger>
                              <CollapsibleContent className="space-y-1 mt-1 ml-9">
                                {item.subItems.map((subItem) => (
                                  <SidebarMenuButton
                                    key={subItem.title}
                                    asChild
                                    className={`rounded-xl transition-all duration-200 ${
                                      location.pathname === subItem.url
                                        ? isSeasonalTheme()
                                          ? 'bg-white/70 text-gray-900 font-medium'
                                          : theme === 'minimalist'
                                            ? 'bg-green-50 text-green-700 font-medium'
                                            : theme === 'dark'
                                              ? 'bg-gray-800 text-white font-medium'
                                              : theme === 'spicybrains'
                                                ? 'bg-gradient-to-r from-pink-400 to-yellow-300 text-gray-900 font-bold border-2 border-cyan-400'
                                                : 'bg-gradient-to-r from-purple-100 to-orange-100 text-purple-700 font-medium'
                                        : isSeasonalTheme()
                                          ? 'hover:bg-white/40 text-gray-700'
                                          : theme === 'dark'
                                            ? 'hover:bg-gray-800 text-gray-400 hover:text-white'
                                            : theme === 'spicybrains'
                                              ? 'hover:bg-gradient-to-r hover:from-yellow-200 hover:to-pink-200 text-gray-800'
                                              : 'hover:bg-gray-50 text-gray-600'
                                    }`}
                                  >
                                    <Link to={subItem.url} onClick={handleNavClick} className="flex items-center gap-3 px-4 py-2 relative">
                                      <subItem.icon className="w-4 h-4" />
                                      <span className="text-sm flex-1">{subItem.title}</span>
                                      {subItem.dot && <span className="w-2.5 h-2.5 rounded-full bg-red-500" />}
                                      {subItem.badge && subItem.badge > 0 && (
                                        <span className="bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                                          {subItem.badge}
                                        </span>
                                      )}
                                    </Link>
                                  </SidebarMenuButton>
                                ))}
                              </CollapsibleContent>
                            </SidebarMenuItem>
                          </Collapsible>
                        );
                      }

                      return (
                        <SidebarMenuItem key={item.title}>
                          <Link to={item.url} onClick={handleNavClick}>
                            <SidebarMenuButton
                              className={`rounded-xl transition-all duration-200 ${
                                location.pathname === item.url
                                  ? isSeasonalTheme()
                                    ? 'bg-white/70 text-gray-900 font-medium'
                                    : theme === 'minimalist'
                                      ? 'bg-green-50 text-green-700 font-medium'
                                      : theme === 'dark'
                                        ? 'bg-gray-800 text-white font-medium'
                                      : theme === 'spicybrains'
                                          ? 'bg-gradient-to-r from-pink-400 to-yellow-300 text-gray-900 font-bold border-2 border-cyan-400'
                                        : 'bg-gradient-to-r from-purple-100 to-orange-100 text-purple-700 font-medium'
                                  : isSeasonalTheme()
                                    ? 'hover:bg-white/40 text-gray-700'
                                    : theme === 'dark'
                                      ? 'hover:bg-gray-800 text-gray-400 hover:text-white'
                                      : theme === 'spicybrains'
                                        ? 'hover:bg-gradient-to-r hover:from-yellow-300 hover:to-pink-300 text-gray-900 font-medium'
                                        : 'hover:bg-gray-50 text-gray-700'
                              }`}
                            >
                              <div className="flex items-center gap-3 py-3 w-full">
                                <item.icon className="w-5 h-5" />
                                <span>{item.title}</span>
                              </div>
                            </SidebarMenuButton>
                          </Link>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className={`space-y-3 ${
              isSeasonalTheme()
                ? ''
                : theme === 'dark'
                  ? 'bg-gray-950'
                  : theme === 'spicybrains'
                    ? 'bg-gradient-to-br from-pink-300 via-purple-300 to-cyan-300'
                    : ''
            }`} style={{
              paddingTop: '1rem',
              paddingLeft: '1rem',
              paddingRight: '1rem',
              paddingBottom: 'max(4rem, calc(2rem + env(safe-area-inset-bottom)))'
            }}>
              {quietNotifications.available && (
                <Button
                  variant="outline"
                  onClick={() => {
                    // Opens over the menu, like App Guide, so the menu shows the
                    // new "Quiet until …" as soon as a length is picked.
                    quietNotifications.refresh();
                    setShowQuietPicker(true);
                  }}
                  className={`w-full flex items-center justify-center gap-2 rounded-xl ${
                    isSeasonalTheme()
                      ? 'bg-white/60 hover:bg-white/80 text-gray-800 border-white/40'
                      : theme === 'dark'
                        ? 'border-gray-700 hover:bg-gray-800 text-gray-300 bg-transparent'
                        : theme === 'spicybrains'
                          ? 'bg-gradient-to-r from-yellow-300 to-pink-300 hover:from-yellow-400 hover:to-pink-400 text-gray-900 font-bold border-2 border-cyan-400'
                          : ''
                  }`}
                >
                  <BellOff className="w-4 h-4" />
                  <span>
                    {quietNotifications.quiet && quietNotifications.untilLabel
                      ? `Quiet until ${quietNotifications.untilLabel}`
                      : 'Quiet notifications'}
                  </span>
                </Button>
              )}

              {/* Pulses with the red dot until they tap it (Anna, Oct 16 2026:
                  "make the app guide button pulsate so the user has to tap it
                  to get rid of the animation"). Tapping it opens the guide and
                  marks it seen, which ends both. TESTING ON ANNA'S ACCOUNT
                  FIRST (her ask): guidePulse is limited to s2kap2chick until
                  she OKs it; then the email check comes out and it's everyone
                  with the dot. Phones set to remove animations don't pulse. */}
              {guidePulse && (
                <style>{`@keyframes adhd-guide-pulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(239,68,68,.6)}50%{transform:scale(1.04);box-shadow:0 0 0 10px rgba(239,68,68,0)}}.adhd-guide-pulse{animation:adhd-guide-pulse 1.6s ease-in-out infinite}@media (prefers-reduced-motion: reduce){.adhd-guide-pulse{animation:none}}`}</style>
              )}
              <Button
                variant="outline"
                onClick={() => {
                  setShowAppGuide(true);
                  if (guideDot) markStepDone(ONBOARDING_STEPS.guideSeen);
                }}
                className={`w-full flex items-center justify-center gap-2 rounded-xl ${guidePulse ? 'adhd-guide-pulse ' : ''}${
                  isSeasonalTheme()
                    ? 'bg-white/60 hover:bg-white/80 text-gray-800 border-white/40'
                    : theme === 'dark'
                      ? 'border-gray-700 hover:bg-gray-800 text-gray-300 bg-transparent'
                      : theme === 'spicybrains'
                        ? 'bg-gradient-to-r from-yellow-300 to-pink-300 hover:from-yellow-400 hover:to-pink-400 text-gray-900 font-bold border-2 border-cyan-400'
                        : ''
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>App Guide</span>
                {guideDot && <span className="w-2.5 h-2.5 rounded-full bg-red-500" />}
              </Button>

              {/* The theme switcher lives in Settings → Look and feel now (Anna,
                  Oct 3 2026): it was easy to miss here and cycled blindly. */}
              <Button
                variant="outline"
                onClick={() => { navigate('/settings'); handleNavClick(); }}
                className={`w-full flex items-center justify-center gap-2 rounded-xl ${
                  isSeasonalTheme()
                    ? 'bg-white/60 hover:bg-white/80 text-gray-800 border-white/40'
                    : theme === 'dark'
                      ? 'border-gray-700 hover:bg-gray-800 text-gray-300 bg-transparent'
                      : theme === 'spicybrains'
                        ? 'bg-gradient-to-r from-yellow-300 to-pink-300 hover:from-yellow-400 hover:to-pink-400 text-gray-900 font-bold border-2 border-cyan-400'
                        : ''
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </Button>
            </SidebarFooter>
          </Sidebar>

          <main className="flex-1 flex flex-col min-w-0 min-h-screen relative z-10 overflow-x-hidden">
            <header className={`backdrop-blur-md border-b px-6 sticky top-0 z-10 pointer-events-auto ${
              isSeasonalTheme() ? `${specialMode}-chrome` : ''
            } ${
              isSeasonalTheme()
                ? 'bg-white/60 border-white/30'
                : theme === 'dark'
                  ? 'bg-gray-950/80 border-gray-800'
                  : theme === 'spicybrains'
                    ? 'bg-gradient-to-r from-pink-400/80 to-cyan-400/80 border-yellow-400'
                    : 'bg-white/60 border-gray-200/50'
            }`} style={{
              paddingTop: 'max(1rem, calc(0.5rem + env(safe-area-inset-top, 0px)))',
              paddingBottom: '1rem'
            }}>
              <div className="flex items-center gap-4">
                {/* The menu button and its red dot. SidebarTrigger (ui/sidebar.jsx)
                    throws away anything put inside it and always draws its own
                    panel icon, so the button that used to sit in here (a
                    dashboard icon carrying the red dot) never appeared: the
                    menu's dot, added Oct 5 2026, never showed for anyone (Anna,
                    Oct 16 2026: "Just saved something to the parking lot. No
                    red dot top left"). The icon people know stays exactly as
                    it is; the dot now sits over its corner instead. */}
                {/* iPhone has no back button of its own (Android's hardware back
                    is handled above), and most pages have no back link, so a
                    page opened from the menu or a notification was a dead end.
                    Shown only when there's a page in this app to go back to. */}
                {isIPhoneApp() && currentPageName !== 'Home' && (window.history.state?.idx || 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    aria-label="Back"
                    className={`-ml-2 p-1 rounded-lg ${theme === 'dark' && !isSeasonalTheme() ? 'text-white' : 'text-gray-900'}`}
                  >
                    <IPhoneBackIcon className="w-6 h-6" />
                  </button>
                )}
                <span className="relative inline-flex">
                  <SidebarTrigger asChild />
                  {anyDot && <span className="pointer-events-none absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-white" />}
                </span>
                <LongPressBrandTitle className={`text-xl font-bold ${
                  isSeasonalTheme()
                    ? 'text-gray-900'
                    : theme === 'dark'
                      ? 'text-white'
                      : theme === 'spicybrains'
                        ? 'text-gray-900'
                        : 'text-gray-900'
                }`} />
              </div>
            </header>

            {/* While the phone records for notes: Pause and Stop on every page,
                not only Record Notes (the tray's tap opens the app on Home). */}
            <RecordingBar currentPageName={currentPageName} theme={theme} />

            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
              {children}
              {currentPageName === 'Home' && (!seasonalUnlocked || isOwnerAccount(user)) && (
                <HomeSecretLink
                  spot="bottom"
                  theme={theme}
                  className="text-center pt-2 pb-8"
                />
              )}
              <WebAddressFooter theme={theme} seasonal={isSeasonalTheme()} currentPageName={currentPageName} />
            </div>

          </main>

          <MiniPomodoroBar theme={theme} />
          <UniversalVoiceAssistant theme={theme} currentPageName={currentPageName} />

        <FocusModePrompt user={user} theme={theme} />
        <ScheduledTextSendPopup user={user} theme={theme} />
        <BirthdayTextPromptPopup user={user} theme={theme} />
        {/* A text-someone task made outside the app: one ask, at the next
            open, to type the text now (see TextAskPopup). */}
        <TextAskPopup user={user} theme={theme} />
        <OwnBirthdayPopup user={user} theme={theme} />
        <SharedTextReceiver />
        <SharedImageReceiver />
        <WidgetTaskSync user={user} />
        <IPhoneNotificationTidy />
        <WidgetOpenReceiver />
        <HomeZipPrompt user={user} theme={theme} />
        <EventConflictWarning user={user} theme={theme} />
        <QuickCapturePrompt />
        {/* WaysToAddPopup (the "ways to add tasks outside the app" popup) is
            switched off until it is redesigned. The component still exists in
            QuickCapturePrompt.jsx; mount it here again when it's ready. */}
        <FeedbackPrompt user={user} />
        {/* The one-time "What can we do better?" ask (see FeedbackAskPrompt). */}
        <FeedbackAskPrompt user={user} />
        <AlertStylePrompt user={user} theme={theme} />
        <AlarmKeepPrompt user={user} theme={theme} />
        <AlarmPermissionsDialog theme={theme} />
        <QuietHoursReviewPrompt user={user} theme={theme} currentPageName={currentPageName} />
        <QuietHoursNagPrompt user={user} theme={theme} />
        {/* "Sorry about the quiet": a one-time note for an account whose
            notifications stopped before build 48 (see PushPauseNotice). Before
            the update card, which stands aside that open. */}
        <PushPauseNotice user={user} theme={theme} />
        {/* The one "there's an update" popup (see AppUpdatePrompt). */}
        <AppUpdatePrompt user={user} theme={theme} />
        {/* "Notice when I wake up", offered once (see WakeOfferPrompt). */}
        <WakeOfferPrompt user={user} theme={theme} />
        {/* Wins: the box the evening "one win from today" push opens, and the
            once-a-week "Rough week?" nudge to the wins list. */}
        <WinAskFromLink theme={theme} specialMode={specialMode} />
        <WinsSlumpPopup user={user} theme={theme} specialMode={specialMode} />
        <NewInsightsPopup user={user} theme={theme} specialMode={specialMode} currentPageName={currentPageName} />
        {/* "Are your reminders helping?" when the push itself was tapped (see RemindersHelpingPopup). */}
        <RemindersHelpingPopup theme={theme} specialMode={specialMode} />
        {/* "Still want to do this?" / "Is this still high priority?" when that notification was tapped (see StillWantPopup). */}
        <StillWantPopup theme={theme} specialMode={specialMode} />
        {/* "Every day around this time?" after checking off a daily-type to-do (see RepeatOfferPopup). */}
        <RepeatOfferPopup user={user} theme={theme} specialMode={specialMode} />
        {/* "What's next?" when a new person's list empties (see WhatsNextPopup). */}
        <WhatsNextPopup user={user} theme={theme} specialMode={specialMode} />
        {/* "Saved to your Parking Lot" with "Make it a task" (see IdeaSavedNotice). */}
        <IdeaSavedNotice theme={theme} specialMode={specialMode} />
        <TaskCaptureProcessor userEmail={user?.email} />
        {/* Keeps each active goal's current step on the task list (GOALS_PORT.md).
            Not in the iPhone app's pages for now (goalsAccess.js, GOALS_IN_APP). */}
        {GOALS_IN_APP && <GoalStepSync user={user} />}
        <AppDialogHost />
        <UsageTracker user={user} />
        {/* iPhone only: permission before anything goes to OpenAI (App Store
            5.1.2(i)); the welcome chat waits for it. */}
        <AiConsentDialog user={user} />
        <WelcomeDialog user={user} />
        <CatchUpDialog user={user} />
        <PageIntroTour currentPageName={currentPageName} user={user} />

        <AppGuideModal
          isOpen={showAppGuide}
          onClose={() => setShowAppGuide(false)}
          onGo={() => { setShowAppGuide(false); handleNavClick(); }}
          theme={theme}
        />

        {quietNotifications.available && (
          <Dialog open={showQuietPicker} onOpenChange={setShowQuietPicker}>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>
                  {quietNotifications.quiet && quietNotifications.untilLabel
                    ? `Notifications are quiet until ${quietNotifications.untilLabel} 🔕`
                    : 'Choose how long notifications should be quiet 🔕'}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  {onThisPhone('pinnedCapture')
                    ? 'The same quiet as the buttons on the pinned notification and the widget.'
                    : 'Reminders and alarms still arrive, just quietly, until the time you pick.'}
                </DialogDescription>
              </DialogHeader>
              {quietNotifications.quiet ? (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Button
                    variant="outline"
                    className="col-span-2"
                    onClick={() => { quietNotifications.quietOff(); setShowQuietPicker(false); }}
                  >
                    Sound back on
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => { quietNotifications.quietFor(1, true); setShowQuietPicker(false); }}
                  >
                    Add 1 hour
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => { quietNotifications.quietFor(3, true); setShowQuietPicker(false); }}
                  >
                    Add 3 hours
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 pt-2">
                  {QUIET_CHOICES.map((h) => (
                    <Button
                      key={h}
                      variant="outline"
                      onClick={() => { quietNotifications.quietFor(h); setShowQuietPicker(false); }}
                    >
                      {quietLabel(h)}
                    </Button>
                  ))}
                </div>
              )}
            </DialogContent>
          </Dialog>
        )}

        <Dialog open={secretFound} onOpenChange={(o) => { if (!o) setSecretFound(false); }}>
          <DialogContent className="max-w-md text-center">
            <DialogHeader>
              <DialogTitle className="text-2xl">🎉 You found a secret!</DialogTitle>
              <DialogDescription className="text-base pt-4 space-y-3">
                <p>You've unlocked the <strong>Seasonal Theme</strong>! 🍂❄️🌸</p>
                <p>It changes with the seasons and is now one of your theme choices. Pick it in Settings, under Look and feel.</p>
              </DialogDescription>
            </DialogHeader>
            <Button onClick={() => setSecretFound(false)} className="w-full bg-green-600 hover:bg-green-700 text-white">Cool! 🎨</Button>
          </DialogContent>
        </Dialog>

        <Dialog open={showSpicyBrainsExplanation} onOpenChange={setShowSpicyBrainsExplanation}>
          <DialogContent className="max-w-2xl bg-gradient-to-br from-pink-100 via-purple-100 to-cyan-100 border-4 border-yellow-400">
            <DialogHeader>
              <DialogTitle className="text-3xl font-bold text-center bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
                🧠 Colors for Spicy Brains! 🌈
              </DialogTitle>
              <DialogDescription className="text-center text-gray-700 font-medium">
                Welcome to the most neuroscience-backed colorful theme ever!
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto p-4">
              <div className="p-4 rounded-lg bg-red-100 border-2 border-red-400">
                <h3 className="font-bold text-red-900 text-lg mb-2">🔴 Red – Attention and urgency</h3>
                <p className="text-red-800 text-sm">
                  Activates the amygdala and increases heart rate and alertness. Triggers a mild stress response, which can boost focus in short bursts. Useful for deadlines or high-priority tasks, but overstimulating if overused.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-yellow-100 border-2 border-yellow-400">
                <h3 className="font-bold text-yellow-900 text-lg mb-2">🟡 Yellow – Optimism and memory</h3>
                <p className="text-yellow-800 text-sm">
                  Stimulates the release of serotonin and dopamine. Activates the left hemisphere, which supports logic and memory recall. Helpful for highlighting key ideas or labeling motivational categories (e.g., "goals," "wins," "ideas").
                </p>
              </div>

              <div className="p-4 rounded-lg bg-blue-100 border-2 border-blue-400">
                <h3 className="font-bold text-blue-900 text-lg mb-2">🔵 Blue – Calm and cognitive control</h3>
                <p className="text-blue-800 text-sm">
                  Associated with reduced cortisol levels and lower blood pressure. Activates the parasympathetic nervous system, improving concentration and decision-making. Ideal for scheduling, planning, and calming overstimulation.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-green-100 border-2 border-green-400">
                <h3 className="font-bold text-green-900 text-lg mb-2">🟢 Green – Balance and comprehension</h3>
                <p className="text-green-800 text-sm">
                  Associated with the ventromedial prefrontal cortex, which processes safety and reward. Supports sustained attention and comfort — good for long-term projects or reference materials.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-orange-100 border-2 border-orange-400">
                <h3 className="font-bold text-orange-900 text-lg mb-2">🟠 Orange – Energy and stimulation</h3>
                <p className="text-orange-800 text-sm">
                  Combines red's intensity with yellow's positivity. Increases mental energy and social motivation — effective for tasks that need creativity or teamwork.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-purple-100 border-2 border-purple-400">
                <h3 className="font-bold text-purple-900 text-lg mb-2">🟣 Purple – Creativity and abstraction</h3>
                <p className="text-purple-800 text-sm">
                  Stimulates areas involved in imagination (default mode network). Good for brainstorming or categorizing ideas requiring flexible thinking.
                </p>
              </div>
            </div>
            <div className="flex justify-center pt-4">
              <Button 
                onClick={() => setShowSpicyBrainsExplanation(false)}
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 hover:from-pink-600 hover:via-purple-600 hover:to-cyan-600 text-white font-bold text-lg px-8 border-2 border-yellow-400"
              >
                Let's Go! 🚀
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </TooltipProvider>
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [authCheckComplete, setAuthCheckComplete] = useState(false);

  // List of public pages that don't require authentication
  const publicPages = ['DeleteAccount', 'DeleteData', 'PrivacyPolicy', 'TermsAndConditions'];
  const isPublicPage = publicPages.includes(currentPageName);

  const checkUserStatusAndTrial = useCallback(async () => {
    if (isPublicPage) {
      setAuthCheckComplete(true);
      return;
    }

    try {
      const currentUser = await base44.auth.me();
      // Onboarding state belongs to the ACCOUNT, not the device — copy the
      // saved flags down before anything first-run can decide to show itself.
      // A replay request wipes both sides so the sequence really does re-run.
      if (applyOnboardingReplay(currentUser)) {
        clearOnboardingFlags();
      } else {
        hydrateOnboardingFlags(currentUser);
      }
      // A replay request is one-shot. Until it is cleared from the account,
      // EVERY fresh install (new phone, reinstall) would apply it again and wipe
      // the saved flags — the welcome chat and tours came back on each install.
      if (currentUser.onboarding_replay_token) {
        base44.auth.updateMe({ onboarding_replay_token: '' }).catch(() => {});
      }
      setUser(currentUser);
      setAuthCheckComplete(true);
      // An account has signed in on this phone: when its session ends, the
      // app opens on log-in rather than sign-up (see LandingPage).
      try { localStorage.setItem('adhdone_has_account', '1'); } catch (_) { /* storage off */ }

      // Set signed_up_at on first login; update last_active_at every session.
      // The sign-up moment is when the account was made, not whichever open
      // first manages to write it (a new account's first write once didn't
      // stick and the stamp came out 38 minutes late).
      // Keep the device timezone on the profile so backend cron jobs (e.g.
      // reminder refill) can apply quiet hours in the user's local time.
      const now = new Date().toISOString();
      const updates = { last_active_at: now };
      if (!currentUser.signed_up_at) updates.signed_up_at = currentUser.created_date || now;
      // Written whenever the phone's zone differs from the profile's, so a
      // move or a trip is picked up on the next open — not only the first one.
      const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (deviceTz && currentUser.timezone !== deviceTz) updates.timezone = deviceTz;
      // Quiet hours are ON by default. A profile that has never touched the
      // setting gets the overnight window written in on first load, so every
      // backend cron sees a real value instead of "undefined" (which used to
      // read as disabled and let daily reminders fire at 3 AM local).
      if (typeof currentUser.quiet_hours_enabled !== 'boolean') updates.quiet_hours_enabled = true;
      if (!currentUser.quiet_hours_start) updates.quiet_hours_start = '22:00';
      if (!currentUser.quiet_hours_end) updates.quiet_hours_end = '08:00';
      await base44.auth.updateMe(updates);

      // Keep quiet hours in localStorage so the client-side reminder scheduler
      // (used for one-time/event reminders) follows the profile values.
      localStorage.setItem('quiet_hours_enabled', currentUser.quiet_hours_enabled === false ? 'false' : 'true');
      localStorage.setItem('quiet_hours_start', currentUser.quiet_hours_start || '22:00');
      localStorage.setItem('quiet_hours_end', currentUser.quiet_hours_end || '08:00');

      // Background Google Calendar auto-sync — runs in the user's session so
      // the app-user OAuth token is available (a scheduled cron can't access
      // per-user tokens). This Layout remounts on every navigation; the shared
      // sync module makes that safe — one in-flight run, gate set at start.
      maybeAutoSync();
    } catch (error) {
      console.error("Error checking user status:", error);
      // Custom auth pages: send them to the app's own login screen.
      window.location.href = `/login?returnTo=${encodeURIComponent(window.location.pathname + window.location.search)}`;
    }
  }, [isPublicPage]);

  useEffect(() => {
    checkUserStatusAndTrial();
  }, [checkUserStatusAndTrial]);

  useEffect(() => {
    if (typeof window === 'undefined' || !user || !user.id) return;
    const createdDate = String(user.created_date || '');
    const createdDateUtc = /(?:Z|[+-]\d{2}:?\d{2})$/.test(createdDate)
      ? createdDate
      : createdDate + 'Z';
    const createdAtMs = Date.parse(createdDateUtc);
    const isNewSignup = Number.isFinite(createdAtMs) &&
      Date.now() - createdAtMs < 24 * 60 * 60 * 1000;
    const key = '_aw_signup_fired_AW-18476377793/fyFUCIe7u4YdEMHNnOpE_' + user.id;
    if (!isNewSignup || localStorage.getItem(key)) return;
    let tries = 0;
    const fire = () => {
      if (!window.gtag) { if (tries++ < 20) setTimeout(fire, 250); return; }
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
      window.gtag('event', 'conversion', {
        send_to: 'AW-18476377793/fyFUCIe7u4YdEMHNnOpE',
        transaction_id: user.id,
      });
    };
    fire();
  }, [user]);

  useEffect(() => {
    if (!user?.id) return undefined;
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      const nowMs = Date.now();
      if (nowMs - lastSeenWriteMs < SEEN_WRITE_EVERY_MS) return;
      lastSeenWriteMs = nowMs;
      base44.auth.updateMe({ last_active_at: new Date(nowMs).toISOString() }).catch(() => {});
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [user?.id]);

  if (!authCheckComplete) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-gray-300 border-t-green-500 rounded-full animate-spin"></div>
          <p className="text-lg font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Render public pages without sidebar
  if (isPublicPage) {
    return <div className="min-h-screen">{children}</div>;
  }

  return (
    <SidebarProvider>
      <LayoutContent children={children} currentPageName={currentPageName} user={user} authCheckComplete={authCheckComplete} />
    </SidebarProvider>
  );
}