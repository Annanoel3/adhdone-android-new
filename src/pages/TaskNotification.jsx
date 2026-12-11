import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, Zap, Loader2, Send, Sparkles, Mic, ListChecks, CalendarDays, MapPin } from "lucide-react";
import BirthdayTextDialog from "../components/birthdays/BirthdayTextDialog";
import { createPageUrl } from "@/utils";
import { updateTodaysSummary } from "../components/utils/dailySummaryHelper";
import { cancelScheduledReminder } from "../components/utils/reminderScheduler";
import { snoozeTask, recordReminderDismissed, stashReminderDone } from "../components/utils/snoozeTask";
import { serverMakesCopy, repeatDoneBody, askOnce } from "@/lib/repeatDone";
import { usePluginPresent } from "../components/shared/WidgetTaskSync";
import { formatTimeRange } from "../components/utils/timeRangeLabel";
import PrepNoteBox from "../components/tasks/PrepNoteBox";
import TextAheadBox from "../components/tasks/TextAheadBox";
import CallBox from "../components/tasks/CallBox";

// A check-off that can't reach the server is tried again instead of dropped
// (Anna, Oct 17 2026: "Add the retry"). Done on an alarm or on a reminder in
// the tray opens the app, often cold and before the phone's connection is
// back, and the alarm or the tray row is already gone by then: one failed
// request used to mean the task quietly stayed open with nothing said. Now a
// few tries over about 20 seconds, waiting for the connection when the phone
// says it's offline, and if it still can't save, the page says so and Done
// can be tapped again. A task that's gone (404) isn't retried.
const RETRY_WAITS_MS = [1500, 3000, 6000];
const RETRY_DEADLINE_MS = 20000;
function waitForOnline(maxMs) {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || navigator.onLine !== false || maxMs <= 0) { resolve(); return; }
    const done = () => { window.removeEventListener("online", done); clearTimeout(timer); resolve(); };
    const timer = setTimeout(done, maxMs);
    window.addEventListener("online", done);
  });
}
async function withRetries(fn) {
  const deadline = Date.now() + RETRY_DEADLINE_MS;
  for (let attempt = 0; ; attempt++) {
    await waitForOnline(deadline - Date.now());
    try {
      return await fn();
    } catch (e) {
      const status = e?.status ?? e?.response?.status;
      const wait = RETRY_WAITS_MS[attempt];
      if (status === 404 || wait == null || Date.now() + wait > deadline) throw e;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

// A calendar event's reminder is a heads-up, not a to-do (Anna, Oct 3 2026):
// nothing to "do", nothing to snooze — just when and where, and "Got it".
function eventWhen(task, nowMs) {
  const start = new Date(task.event_time || task.next_reminder || task.due_date || "").getTime();
  if (!Number.isFinite(start)) return { heading: "Event", line: "" };
  const end = new Date(task.end_time || task.end_date || "").getTime();
  const d = new Date(start);
  const today = new Date(nowMs);
  const sameDay = d.toDateString() === today.toDateString();
  const tomorrow = new Date(nowMs + 24 * 60 * 60 * 1000).toDateString() === d.toDateString();
  const day = sameDay ? "Today" : tomorrow ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const clock = (ms) => new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const range = formatTimeRange(task) || (task.day_only_task ? "all day" : clock(start));
  const mins = Math.round((start - nowMs) / 60000);
  const over = Number.isFinite(end) ? nowMs > end : mins < -180;
  let heading = "Coming up";
  let rel = "";
  if (over) heading = "Earlier today";
  else if (mins <= 0) heading = "Happening now";
  else if (mins < 60) rel = `in ${mins} min`;
  else if (mins < 24 * 60) { const h = Math.round(mins / 60); rel = `in ${h} hour${h === 1 ? "" : "s"}`; }
  return { heading, line: `${day} · ${range}${rel ? ` · ${rel}` : ""}` };
}

// An event the reminder planner worded for recording notes (see NOTES_LABELS in
// base44/functions/generateReminderSchedule) gets "Jot down questions" before it
// and "Record notes" around it, on app builds that can record (36+).
const NOTES_LABELS = ["night before · questions", "at the time · record notes"];

function notesButtonsFor(task, nowMs) {
  if (typeof window === "undefined" || !window.Capacitor?.Plugins?.RecorderBridge) return null;
  if (!task || task.classification !== "event") return null;
  const flagged = (task.reminder_schedule || []).some((r) => NOTES_LABELS.includes(r?.label))
    || (task.prep_questions || []).length > 0
    // No reminders on it yet (more than a month out): the same judgment, made
    // when it was added (RecordNotesButton.isRecordable).
    || (task.notes_worthy === true && !(task.reminder_schedule || []).length);
  if (!flagged) return null;
  const start = new Date(task.event_time || task.next_reminder || "").getTime();
  if (!Number.isFinite(start)) return null;
  const prep = nowMs < start;
  const record = nowMs >= start - 20 * 60 * 1000 && nowMs <= start + 3 * 60 * 60 * 1000;
  return prep || record ? { prep, record } : null;
}

const SNOOZE_OPTIONS = [
  { label: "10 min", minutes: 10 },
  { label: "30 min", minutes: 30 },
  { label: "1 hour", minutes: 60 },
  { label: "2 hours", minutes: 120 },
];

export default function TaskNotification() {
  const navigate = useNavigate();
  const location = useLocation();
  const [task, setTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [processingAction, setProcessingAction] = useState(null); // 'complete' | 'snooze-N'
  // Done didn't save even after retrying (see withRetries): said on the page.
  const [saveError, setSaveError] = useState(null);
  // Opened by Done (done=1) but the task couldn't be loaded even after retrying.
  const [loadError, setLoadError] = useState(false);
  // Leaving this page without completing or snoozing — back, Dismiss, the
  // home button — changes nothing about the task's reminders. It is only
  // counted. Opened from a full-screen alarm (?from=alarm), the alarm already
  // counted it, so this page stays quiet.
  const actedRef = React.useRef(false);
  const taskRef = React.useRef(null);
  const autoDoneRef = React.useRef(false);
  // REPEAT DONE: the ask to the server for a repeating task's next copy
  // (src/lib/repeatDone.js). One per task at a time.
  const serverCopyRef = React.useRef(null);
  useEffect(() => {
    const fromAlarm = new URLSearchParams(window.location.search).get('from') === 'alarm';
    return () => {
      if (!fromAlarm && !actedRef.current && taskRef.current) recordReminderDismissed(taskRef.current);
    };
  }, []);
  const [showBirthdayDraft, setShowBirthdayDraft] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('adhd_theme') || 'minimalist');
  // The recorder plugin can land a moment after this page renders; the
  // notes buttons below re-check once it has.
  const recorderPresent = usePluginPresent('RecorderBridge');

  useEffect(() => {
    const interval = setInterval(() => {
      setTheme(localStorage.getItem('adhd_theme') || 'minimalist');
    }, 500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    loadTask();
  }, [location]);

  const loadTask = async () => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const taskId = urlParams.get('taskId');

      if (!taskId) {
        navigate(createPageUrl("Home"));
        return;
      }

      const finishing = urlParams.get('done') === '1';
      const tasks = await withRetries(() => base44.entities.Task.filter({ id: taskId }));
      if (!tasks || tasks.length === 0) {
        navigate(createPageUrl("Home"), finishing ? { state: { reload: true, message: "That task isn't there anymore" } } : undefined);
        return;
      }

      let loaded = tasks[0];
      // A reminder for a repeating task that was finished but never got its
      // next copy (Nov 6 2026: an 8 AM daily medication checked off from its
      // alarm got none, and he only opens the app from that alarm). The copy is
      // made here, as him, counted from the real finish, and this page carries
      // on with it: Done finishes today's one and makes tomorrow's as usual.
      if (loaded.status === 'completed' && loaded.recurrence_pattern && loaded.recurrence_pattern !== 'none'
        && !loaded.parent_task_id && !loaded.next_occurrence_id && !loaded.birthday_person && loaded.classification !== 'birthday') {
        try {
          const { createNextRecurrence } = await import('../components/utils/taskRecurrence');
          const made = await withRetries(() => createNextRecurrence(loaded, { finishedAt: loaded.completed_at }));
          if (made?.task?.id) {
            loaded = made.task;
            window.dispatchEvent(new CustomEvent('tasks-changed'));
          }
        } catch (e) {
          console.error('Could not make the missing next copy:', e);
        }
      }

      setTask(loaded);
      taskRef.current = loaded;
      setIsLoading(false);

      // The last reminder of something worth recording (a meeting, a doctor's
      // appointment) goes straight to the notes recorder for it (Anna, Nov 16
      // 2026: "for things that should be recording like just meetings and
      // doctors appointments, maybe the last alarm/notification should take
      // them to the notes recorder"). The same window the Record notes button
      // below uses: 20 minutes before it starts to 3 hours after. It opens the
      // recorder's page for that event and nothing more: recording only starts
      // when they press Record there. Not when Done was pressed on the alarm.
      if (urlParams.get('done') !== '1' && notesButtonsFor(loaded, Date.now())?.record) {
        actedRef.current = true; // going to record isn't brushing the reminder off
        navigate(`${createPageUrl("Notes")}?task=${encodeURIComponent(loaded.id)}`, { replace: true });
        return;
      }

      // "Done ✓" on the phone's alarm opens this page with done=1: finish the
      // task right away, the same way this page's own Done button does.
      if (urlParams.get('done') === '1' && !autoDoneRef.current) {
        autoDoneRef.current = true;
        handleComplete(loaded);
      }
    } catch (error) {
      console.error("Error loading task:", error);
      // Done was tapped but the task couldn't be reached: say so and offer to
      // try again, instead of dropping to Home as if it had been checked off.
      if (new URLSearchParams(window.location.search).get('done') === '1') {
        setLoadError(true);
        setIsLoading(false);
        return;
      }
      navigate(createPageUrl("Home"));
    }
  };

  const handleComplete = async (given) => {
    const task = given && given.id ? given : taskRef.current;
    if (!task) return;
    actedRef.current = true;
    // Already finished (a second tap, or a reminder about it that came back):
    // don't finish it again — that made an extra copy of a repeating task.
    if (task.status === 'completed') {
      navigate(createPageUrl("Home"), {
        state: { reload: true, message: "Already done ✓" }
      });
      return;
    }
    setProcessingAction('complete');
    setSaveError(null);

    // REPEAT DONE (Dec 10 2026; src/lib/repeatDone.js has the why). A repeating
    // task's next copy is asked of the SERVER, and the ask leaves the phone in
    // the same instant as the Done below, not after it has saved. Done from a
    // reminder or an alarm opens the app only to tick the task off, and the
    // phone is put away again within a second: three times (Nov 6, Nov 14,
    // Dec 10 2026) the Done saved and the app was gone before its next request,
    // the one that made the copy, and the repeat ended there (Anna, Nov 14:
    // "Why does this keep happening"). The server waits for this Done to land
    // and makes nothing if it doesn't, so nothing is made here either way.
    const repeats = !!task.recurrence_pattern && task.recurrence_pattern !== 'none';
    const recurrence = repeats ? import('../components/utils/taskRecurrence') : null;
    if (recurrence) recurrence.catch(() => {});
    const serverCopy = serverMakesCopy(task)
      ? askOnce(serverCopyRef, task.id, async () => {
          // The same wait for a connection the Done itself gets (withRetries),
          // so the two go out together. Sent once: a second send could have
          // two server jobs each make a copy.
          await waitForOnline(RETRY_DEADLINE_MS);
          const res = await base44.functions.invoke('cancelTaskNotifications', repeatDoneBody(task));
          return res?.data ?? res;
        })
      : null;

    try {
      const now = new Date();
      await withRetries(() => base44.entities.Task.update(task.id, {
        status: 'completed',
        completed_at: now.toISOString()
      }));
    } catch (error) {
      console.error("Error completing task:", error);
      setProcessingAction(null);
      setSaveError("That didn't save, so the task is still open. Check your connection and tap “Yes, I did this!” again.");
      return;
    }

    // Done from a reminder or the phone's alarm lands on Home a moment from
    // now: "Every day?" and "What's next?" look then, while the app is still
    // in front of them (Anna, Nov 1 2026: "What about people that barely open
    // the app and check tasks done by pressing done on an alarm"). Before, they
    // waited for the next open, which for those people might never come. Not
    // 'task-done': that event is also the ad's pause, and this Done never was.
    try { window.dispatchEvent(new CustomEvent('reminder-task-done', { detail: { task } })); } catch (e) { /* the next open still looks */ }

    // The task is done — that is the one call worth waiting for. What follows
    // is bookkeeping: the next copy of a repeating task, cancelling the pushes
    // still booked, today's summary. It used to run here, one request after
    // another, before the page moved on: 10–15 seconds on a phone connection
    // with the Done button spinning, which looked like the app had frozen. It
    // runs in the background now; Home reloads once the next copy exists.
    const after = (async () => {
      // A repeating task finished from its own reminder screen used to end
      // here for good — only Home and the task list made the next occurrence.
      // Tried again on a passing failure, like the completion itself: this
      // is the one request that keeps a daily task alive, and for someone who
      // only ever meets the app through its alarm there is no next open to
      // catch it (Nov 6 2026: an 8 AM daily medication checked off from its
      // alarm at 8:08 got no copy for the next day, and nothing else makes it).
      if (repeats) {
        try {
          const { nextCopyAfterDone } = await recurrence.catch(() => import('../components/utils/taskRecurrence'));
          // The server's copy when it made one (asked above, with the Done);
          // otherwise made here as before, tried again on a passing failure,
          // each try looking first so a copy that did land isn't made twice.
          await nextCopyAfterDone(task, serverCopy, withRetries);
          window.dispatchEvent(new CustomEvent('tasks-changed'));
        } catch (e) {
          console.error('Failed to create next recurrence:', e);
        }
      }
      // Cancel any remaining scheduled notifications
      if (task.onesignal_notification_ids?.length > 0) {
        await cancelScheduledReminder(task.onesignal_notification_ids).catch(() => {});
      }
      await updateTodaysSummary().catch(() => {});
    })();

    // Home offers Undo for a few seconds (a stray tap on the alarm's big round
    // Done; Anna, Nov 16 2026). It waits for the bookkeeping above, so a
    // repeating task's next copy is taken back too (snoozeTask.js).
    stashReminderDone(task, after);
    navigate(createPageUrl("Home"), {
      state: { reload: true, message: "Great job! Task completed! 🎉" }
    });
  };

  const handleSnooze = async (minutes) => {
    if (!task) return;
    actedRef.current = true;
    setProcessingAction(`snooze-${minutes}`);

    try {
      // Shared helper: the task stays active and one reminder is booked at the
      // snoozed time. (The old "snoozed" status silenced the task for good.)
      await snoozeTask(task, minutes);

      const label = SNOOZE_OPTIONS.find(o => o.minutes === minutes)?.label || `${minutes} min`;
      navigate(createPageUrl("Home"), {
        state: { reload: true, message: `Snoozed! Reminder in ${label} ⏰` }
      });
    } catch (error) {
      console.error("Error snoozing task:", error);
      setProcessingAction(null);
    }
  };

  const getUrgencyColor = (urgency) => {
    if (theme === 'minimalist') {
      return {
        low: 'bg-gray-100 text-gray-600 border-gray-200',
        medium: 'bg-blue-100 text-blue-700 border-blue-200',
        high: 'bg-amber-100 text-amber-700 border-amber-200',
        urgent: 'bg-red-100 text-red-700 border-red-200'
      }[urgency] || '';
    }
    return {
      low: 'bg-teal-200 text-teal-800 border-teal-300',
      medium: 'bg-purple-200 text-purple-800 border-purple-300',
      high: 'bg-orange-200 text-orange-800 border-orange-300',
      urgent: 'bg-red-300 text-red-900 border-red-400 font-bold'
    }[urgency] || '';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!task) {
    if (!loadError) return null;
    return (
      <div className={`min-h-screen p-4 flex items-center justify-center ${
        theme === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-br from-purple-50 via-white to-orange-50'
      }`}>
        <Card className={`w-full max-w-md border-none shadow-2xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
          <CardContent className="p-8 text-center">
            <p className={`mb-6 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
              Couldn't reach ADHDone to check this off, so it's still open. Check your connection and try again.
            </p>
            <Button
              onClick={() => { setLoadError(false); setIsLoading(true); loadTask(); }}
              className="w-full h-12 mb-2 bg-green-600 hover:bg-green-700"
            >
              Try again
            </Button>
            <button
              onClick={() => navigate(createPageUrl("Home"))}
              className={`w-full mt-2 text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}
            >
              Not now
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isProcessing = !!processingAction;
  const notesButtons = recorderPresent ? notesButtonsFor(task, Date.now()) : null;
  const isEvent = task.classification === "event" || !!task.device_event_id;
  const when = isEvent ? eventWhen(task, Date.now()) : null;
  // An appointment with something to get ready first (prep_worthy, or a prep
  // note already on it): the box to type it in, right under the event. The
  // night-before and morning-of reminders of one with no note yet ask for it
  // and open here (an alarm's "Add prep notes" button too); saving re-words
  // every reminder still ahead (base44/shared/prepNote.ts).
  const startMs = new Date(task.event_time || task.next_reminder || task.due_date || "").getTime();
  const prepBox = isEvent && task.status === "active" && !task.birthday_person
    && (task.prep_worthy === true || String(task.prep_note || "").trim())
    && Number.isFinite(startMs) && Date.now() < startMs;
  // "Got it" is an acknowledgment, not a brush-off: it isn't counted.
  const gotIt = () => { actedRef.current = true; navigate(createPageUrl("Home")); };
  const openNotes = (what) => {
    actedRef.current = true; // going to prep or record isn't brushing the reminder off
    navigate(`${createPageUrl("Notes")}?task=${encodeURIComponent(task.id)}&${what}=1`);
  };

  return (
    <div className={`min-h-screen p-4 flex items-center justify-center ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-br from-purple-50 via-white to-orange-50'
    }`}>
      <Card className={`w-full max-w-md border-none shadow-2xl ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
        <CardContent className="p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center ${
              theme === 'dark' ? 'bg-purple-900/30' : 'bg-gradient-to-br from-purple-100 to-pink-100'
            }`}>
              {isEvent
                ? <CalendarDays className={`w-8 h-8 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />
                : <Clock className={`w-8 h-8 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`} />}
            </div>
            <h2 className={`text-2xl font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {isEvent ? when.heading : 'Task Reminder'}
            </h2>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              {isEvent ? when.line : 'Time to check in on this task'}
            </p>
          </div>

          {/* Task info */}
          <div className={`p-4 rounded-xl mb-6 ${
            theme === 'dark' ? 'bg-gray-900/50' : 'bg-purple-50/60'
          }`}>
            <h3 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {task.title}
            </h3>
            {isEvent ? (
              task.location ? (
                <p className={`flex items-center gap-1 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  {task.location}
                </p>
              ) : null
            ) : (
            <div className="flex flex-wrap gap-2">
              {task.urgency && (
                <Badge className={`${getUrgencyColor(task.urgency)} border`}>{task.urgency}</Badge>
              )}
              {task.energy_required && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  {task.energy_required} energy
                </Badge>
              )}
            </div>
            )}
            {task.description && (
              <p className={`mt-2 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {task.description}
              </p>
            )}
          </div>

          {/* Birthday text button — shown when the task is a birthday with a saved message */}
          {task.birthday_person && !task.birthday_animal && !task.birthday_no_text && task.birthday_text_message && (
            <Button
              onClick={async () => {
                const body = encodeURIComponent(task.birthday_text_message);
                try {
                  await base44.entities.Task.update(task.id, { birthday_text_sent: true });
                } catch (e) {
                  console.error('Failed to mark text as sent:', e);
                }
                const cleanPhone = (task.birthday_phone_number || "").replace(/[^0-9+]/g, "");
                window.location.href = cleanPhone ? `sms:${cleanPhone}?body=${body}` : `sms:?&body=${body}`;
              }}
              disabled={isProcessing}
              className={`w-full h-14 text-lg mb-4 ${
                theme === 'minimalist'
                  ? 'bg-pink-600 hover:bg-pink-700'
                  : 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700'
              }`}
            >
              <Send className="w-5 h-5 mr-2" />
              Send Birthday Text 🎂
            </Button>
          )}

          {/* Draft birthday text button — shown when the task is a birthday with no saved message */}
          {task.birthday_person && !task.birthday_animal && !task.birthday_no_text && !task.birthday_text_message && (
            <Button
              onClick={() => setShowBirthdayDraft(true)}
              disabled={isProcessing}
              className={`w-full h-14 text-lg mb-4 ${
                theme === 'minimalist'
                  ? 'bg-purple-600 hover:bg-purple-700'
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
              }`}
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Draft Birthday Text 🎂
            </Button>
          )}

          {/* A task that IS sending someone a text: the words they typed
              ahead of time (or the spot to type them now), and Send, which
              opens the texting app with the number and the words filled in.
              Part of the page, never a popup. They check the task off
              themselves once it's sent. */}
          {task.texts_someone === true && !task.birthday_person && task.status !== 'completed' && (
            <div className="mb-4">
              <TextAheadBox
                task={task}
                theme={theme}
                showSend
                onSaved={(fields) => setTask((t) => ({ ...t, ...fields }))}
              />
            </div>
          )}

          {/* A task that IS making a phone call: who it's to and the number
              (saved ahead of time, or typed now), and Call, which hands the
              number to the phone's own dialer. Part of the page, never a
              popup. They check the task off themselves once the call is
              made. */}
          {task.calls_someone === true && !task.birthday_person && task.status !== 'completed' && (
            <div className="mb-4">
              <CallBox
                task={task}
                theme={theme}
                showCall
                onSaved={(fields) => setTask((t) => ({ ...t, ...fields }))}
              />
            </div>
          )}

          {prepBox && (
            <div className="mb-4">
              {/* The keyboard opens only when they came to type it: an alarm's
                  "Add prep notes" button. From a tray reminder the box just sits there. */}
              <PrepNoteBox
                task={task}
                theme={theme}
                autoFocus={!String(task.prep_note || "").trim() && new URLSearchParams(window.location.search).get('from') === 'alarm'}
                onSaved={(note) => setTask((t) => ({ ...t, prep_note: note }))}
              />
            </div>
          )}

          {notesButtons && (
            <div className="flex gap-2 mb-4">
              {notesButtons.prep && (
                <Button variant="outline" onClick={() => openNotes("prep")} disabled={isProcessing} className="flex-1 h-12">
                  <ListChecks className="w-5 h-5 mr-2" />
                  {(task.prep_questions || []).length ? `Questions (${task.prep_questions.length})` : "Jot down questions"}
                </Button>
              )}
              {notesButtons.record && (
                <Button onClick={() => openNotes("record")} disabled={isProcessing} className="flex-1 h-12 bg-red-600 hover:bg-red-700 text-white">
                  <Mic className="w-5 h-5 mr-2" />
                  Record notes
                </Button>
              )}
            </div>
          )}

          {/* An event: "Got it" and nothing else to answer. */}
          {isEvent && (
            <Button
              onClick={gotIt}
              disabled={isProcessing}
              className={`w-full h-14 text-lg mb-2 ${
                theme === 'minimalist'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
              }`}
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Got it
            </Button>
          )}

          {saveError && !isEvent && (
            <p role="alert" className="mb-3 text-sm text-center text-red-600">{saveError}</p>
          )}

          {/* Complete button */}
          {!isEvent && (
          <Button
            onClick={handleComplete}
            disabled={isProcessing}
            className={`w-full h-14 text-lg mb-4 ${
              theme === 'minimalist'
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
            }`}
          >
            {processingAction === 'complete' ? (
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            ) : (
              <CheckCircle2 className="w-5 h-5 mr-2" />
            )}
            ✅ Yes, I did this!
          </Button>
          )}

          {/* Snooze options — shown directly, no extra tap needed */}
          {!isEvent && (
          <div className={`rounded-xl p-3 ${theme === 'dark' ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide mb-3 text-center ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              ⏰ Not yet — remind me in...
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SNOOZE_OPTIONS.map(({ label, minutes }) => (
                <Button
                  key={minutes}
                  variant="outline"
                  disabled={isProcessing}
                  onClick={() => handleSnooze(minutes)}
                  className={`h-11 text-sm font-medium ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 hover:bg-gray-600 text-gray-200'
                      : 'hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700'
                  } ${processingAction === `snooze-${minutes}` ? 'opacity-70' : ''}`}
                >
                  {processingAction === `snooze-${minutes}` ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    label
                  )}
                </Button>
              ))}
            </div>
          </div>
          )}

          <BirthdayTextDialog
            isOpen={showBirthdayDraft}
            onClose={() => setShowBirthdayDraft(false)}
            birthdayTask={task}
            onSaved={() => {
              setShowBirthdayDraft(false);
              loadTask();
            }}
          />

          {!isEvent && (
          <button
            onClick={() => navigate(createPageUrl("Home"))}
            disabled={isProcessing}
            className={`w-full mt-4 text-sm ${
              theme === 'dark' ? 'text-gray-500 hover:text-gray-400' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Dismiss
          </button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}