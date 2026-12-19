import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import WelcomeCard from "../components/home/WelcomeCard";
import DailyTipCard from "../components/home/DailyTipCard";
import QuickActions from "../components/home/QuickActions";
import TodaysTasks from "../components/home/TodaysTasks";
import EndOfDayReview from "../components/home/EndOfDayReview";
import EveningWinCard from "../components/home/EveningWinCard";
import BirthdayTextDialog from "../components/birthdays/BirthdayTextDialog";
import TaskDetailsModal from "../components/tasks/TaskDetailsModal";
import MomentumCelebration from "../components/shared/MomentumCelebration";
import TaskCompletionCelebration from "../components/tasks/TaskCompletionCelebration";
import { isTodayTask, isCompletedToday } from "../components/utils/todayTasks";
import { ensureBirthdayReminders } from "../components/utils/birthdayScheduler";
import { listActiveTasks, refreshAlarms } from "../components/utils/widgetBridge";
import { snoozeTask, deleteTaskWithUndo, offerCompletionUndo, takeReminderDone, offerReminderDoneUndo } from "../components/utils/snoozeTask";
import { updateTodaysSummary } from "../components/utils/dailySummaryHelper";
import { trackFire } from "@/lib/appTrack";
import BirthdayStrip from "../components/home/BirthdayStrip";
import GoalHomeCard from "../components/goals/GoalHomeCard";
import { GOALS_IN_APP } from "../components/goals/goalsAccess";
import NotificationsOffBanner, { CalendarOffBanner, AlarmSetupBanner } from "../components/home/NotificationsOffBanner";
import { countCompletionForGif } from "../components/utils/completionMilestone";
import PullToRefresh from "../components/shared/PullToRefresh";
import { checkCompletionEggs } from "../components/eastereggs/completionEggs";
import { usePopupTurn } from "../components/onboarding/onboardingSurface";
import { ONBOARDING_STEPS, isStepDone } from "../components/onboarding/onboardingGate";
import { readSavedList, writeSavedList, startOpenTimer } from "@/lib/fastOpen";
import { keepLocalChanges } from "@/lib/fastOpenRules";

export default function Home() {
  const [tasks, setTasks] = useState([]);
  // The task list couldn't be fetched (no signal, the server not answering):
  // Today's Focus says so instead of looking like an empty day.
  const [tasksLoadFailed, setTasksLoadFailed] = useState(false);
  // True once the list has been fetched at least once. Until then `tasks` is
  // just the empty starting value, and Today's Focus must not hand THAT to the
  // phone: the phone's alarm sync cancels every alarm missing from the list it
  // is given, so every return to Home wiped the alarms (and the snooze state
  // and the unread snooze/dismiss counts with them) for the second it took the
  // real list to load, then booked them again from scratch.
  const [tasksLoaded, setTasksLoaded] = useState(false);
  // FAST OPEN (Dec 9 2026; src/lib/fastOpen.js): the list saved on this phone
  // goes on screen at once and the fresh one replaces it when it lands. A
  // saved copy is only something to look at: `tasksLoaded` stays false until
  // the fresh list is in, so the phone's alarms and the widget (Today's
  // Focus), the day review and the momentum cheer never run on one.
  const freshTasksRef = useRef(false);
  // The saved copy exactly as it went on screen, until the fresh list lands:
  // a task they check off, rename or delete in between stays that way
  // (keepLocalChanges).
  const savedShownRef = useRef(null);
  const openTimerRef = useRef(null);
  if (!openTimerRef.current) openTimerRef.current = startOpenTimer('home');
  useEffect(() => {
    let gone = false;
    readSavedList('home').then((saved) => {
      if (gone || freshTasksRef.current || !saved) return;
      setTasks((prev) => {
        if (prev.length || freshTasksRef.current) return prev;
        savedShownRef.current = saved.rows;
        return saved.rows;
      });
      openTimerRef.current.saved(saved.rows.length, saved.at);
    });
    return () => { gone = true; };
  }, []);
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('adhd_theme') || 'minimalist');
  const [showEndOfDayReview, setShowEndOfDayReview] = useState(false);
  // The day review opens on its own, so it takes its turn: it waits until no
  // other popup is on screen and then holds the screen until it's closed.
  const endOfDayReviewShown = usePopupTurn(showEndOfDayReview, { name: 'Home.endOfDayReview' });
  const [selectedTask, setSelectedTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [birthdayTextTask, setBirthdayTextTask] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const specialMode = localStorage.getItem('special_mode') || 'normal'; // v2

  // Helper function to get local date string using toLocaleDateString
  const getLocalDateString = (date) => {
    return new Date(date).toLocaleDateString('en-CA'); // returns YYYY-MM-DD in local time
  };

  useEffect(() => {
    loadData();
  }, []);

  // The day review waits for the account and the list: it is only for people
  // who have actually been using the app (see checkEndOfDayReview).
  useEffect(() => {
    if (!tasksLoaded || !user) return;
    checkEndOfDayReview();
  }, [tasksLoaded, user]);

  // The layout writes the theme from the user's profile into localStorage a
  // moment after auth resolves — which is AFTER this page first renders. Keep
  // reading it so the dark theme isn't stuck on the initial light value.
  useEffect(() => {
    const interval = setInterval(() => {
      setTheme(localStorage.getItem('adhd_theme') || 'minimalist');
    }, 200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (location.state?.reload) {
      loadData();
      // Arrived from Done on a reminder page or the phone's alarm: the same
      // "Done … Undo" an in-app check-off gets, for a few seconds (snoozeTask.js).
      const done = takeReminderDone();
      if (done) offerReminderDoneUndo(done.task, done.saving, handleUncomplete);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  // Refresh tasks when page becomes visible (tab switch / screen wake)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadTasks();
      }
    };
    const handleTasksChanged = (e) => {
      // A sender that already knows what changed (Focus Mode's "I completed
      // this") says so in the event, and the list shows it at once instead of
      // re-fetching a copy the server hasn't updated yet. The sender fires a
      // plain tasks-changed once its save lands, and that one reloads.
      const d = e?.detail;
      if (d?.taskId && d?.patch) {
        setTasks(prev => prev.map(t => t.id === d.taskId ? { ...t, ...d.patch } : t));
        return;
      }
      loadTasks();
    };
    const handleBirthdayCreated = (e) => {
      // A pet's birthday has no text to write (Anna, Oct 12 2026).
      const t = e.detail?.task || null;
      setBirthdayTextTask(t && !t.birthday_animal && !t.birthday_no_text ? t : null);
    };
    // A task just saved goes straight onto the list — the reload that follows
    // ('tasks-changed', once the capture is fully done) only confirms it.
    const handleTaskCreated = (e) => {
      const task = e?.detail?.task;
      if (!task?.id) return;
      setTasks(prev => prev.some(t => t.id === task.id) ? prev : [task, ...prev]);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('tasks-changed', handleTasksChanged);
    window.addEventListener('task-created', handleTaskCreated);
    window.addEventListener('birthday-created', handleBirthdayCreated);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('tasks-changed', handleTasksChanged);
      window.removeEventListener('task-created', handleTaskCreated);
      window.removeEventListener('birthday-created', handleBirthdayCreated);
    };
  }, []);

  // Several reloads can be in flight at once (landing on Home after a sprint,
  // then finishing the task in Focus Mode), and a slow one fired BEFORE a save
  // can answer after the one fired AFTER it, putting the stale list back —
  // that is how a task just finished in Focus Mode kept sitting on the Home
  // list looking untouched. Only the newest request's answer is kept.
  const loadSeq = useRef(0);
  const loadTasks = async () => {
    const seq = ++loadSeq.current;
    try {
      // Every active task (paged), plus the recently finished ones that
      // "done today" and the step counts need. This list also feeds the
      // phone's alarm set (TodaysTasks → pushAlarms), and native drops every
      // alarm missing from it: the old "500 most recently edited, finished
      // ones included" let finished tasks crowd older active ones out.
      const [activeTasks, recentlyDone] = await Promise.all([
        listActiveTasks(),
        base44.entities.Task.filter({ status: 'completed' }, '-updated_date', 200).catch(() => []),
      ]);
      const seen = new Set(activeTasks.map(t => t.id));
      const allTasks = [...activeTasks, ...(recentlyDone || []).filter(t => !seen.has(t.id))];
      if (seq !== loadSeq.current) return;
      freshTasksRef.current = true;
      const savedShown = savedShownRef.current;
      savedShownRef.current = null;
      setTasks((prev) => keepLocalChanges(allTasks, prev, savedShown));
      setTasksLoaded(true);
      setTasksLoadFailed(false);
      // Kept on the phone for the next open (FAST OPEN).
      writeSavedList('home', allTasks);
      openTimerRef.current.fresh(allTasks.length);
      // Roll over passed birthdays to next year and ensure reminders exist
      const birthdayTasks = allTasks.filter(t => t.birthday_person && t.status === "active" && t.next_reminder);
      if (birthdayTasks.length > 0) {
        ensureBirthdayReminders(birthdayTasks).catch(() => {});
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
      if (seq === loadSeq.current) setTasksLoadFailed(true);
      openTimerRef.current.failed();
    }
  };

  const loadData = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.error("Error loading user:", error);
    }
    await loadTasks();
    // A repeating task finished lately whose next copy never got made is made
    // now (taskRecurrence.repairMissingRepeats; once per open, after the
    // list is up so it never holds Home back). Home reloads when it makes one.
    import('../components/utils/taskRecurrence')
      .then((m) => m.repairMissingRepeats())
      .then((made) => { if (made) loadTasks(); })
      .catch(() => {});
  };

  // Anna, Nov 6 2026: "no day in review should pop up for a brand new user.
  // Or for anyone who hasn't used the app yet." A new account opened after
  // 7 PM got "Your Day in Review" right after the welcome chat, with nothing
  // to review. Now it needs an account made before today AND at least one
  // task on their list (the welcome chat's first task counts, but not on the
  // day they joined). Base44 dates come without a zone and are UTC.
  const hasUsedTheApp = () => {
    const localDay = (v) => {
      if (!v) return '';
      const s = String(v);
      const d = new Date(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
      return Number.isNaN(d.getTime()) ? '' : getLocalDateString(d);
    };
    const todayLocal = getLocalDateString(new Date());
    const joined = localDay(user?.created_date);
    if (!joined || joined >= todayLocal) return false;
    return (tasks || []).length > 0;
  };

  const checkEndOfDayReview = () => {
    const lastReview = localStorage.getItem('last_eod_review');
    const today = new Date().toISOString().split('T')[0];
    const hour = new Date().getHours();
    if (!hasUsedTheApp()) return;
    
    if (hour >= 19 && lastReview !== today) {
      setTimeout(() => {
        // Not on a visit that is still walking someone through the app (the
        // welcome chat, the "welcome back" chat, the Home tour): reviewing a
        // day on top of all that is noise. It comes on the next evening visit.
        if (!isStepDone(ONBOARDING_STEPS.welcome) || !isStepDone(ONBOARDING_STEPS.homeTour)) return;
        setShowEndOfDayReview(true);
      }, 5000);
    }
  };

  const handleTaskComplete = async (task) => {
    // Already finished (a second tap, or a card that hadn't caught up with a
    // finish from the notification): nothing to finish again — doing it made
    // a second copy of a repeating task.
    if (task.status === 'completed') return;

    // Confetti fires immediately — before any awaits — so it never gets held up
    // by the save. Only for real tasks, not subtasks.
    if (!task.parent_task_id) {
      setShowCelebration(false);
      requestAnimationFrame(() => setShowCelebration(true));
      setTimeout(() => setShowCelebration(false), 2200);
      countCompletionForGif();
      checkCompletionEggs(task);
    }

    const localISOString = new Date().toISOString();
    
    // Cancel all scheduled reminders in the BACKGROUND — never block the UI
    if (task.onesignal_notification_ids && task.onesignal_notification_ids.length > 0) {
      import('../components/utils/reminderScheduler')
        .then(({ cancelScheduledReminder }) => cancelScheduledReminder(task.onesignal_notification_ids))
        .catch((error) => console.error("Failed to cancel reminders:", error));
    }

    // Optimistically update UI (parent + its subtasks)
    setTasks(prevTasks => 
      prevTasks.map(t => 
        t.id === task.id 
          ? { ...t, status: 'completed', completed_at: localISOString, onesignal_notification_ids: [] }
          : t.parent_task_id === task.id && t.status !== 'completed'
            ? { ...t, status: 'completed', completed_at: localISOString }
            : t
      )
    );

    const saving = (async () => {
    try {
      const { isAlreadyCompleted, createNextRecurrence } = await import('../components/utils/taskRecurrence');
      // The saved record, not the card: finished elsewhere already means its
      // next copy already exists.
      if (await isAlreadyCompleted(task)) {
        loadTasks();
        return;
      }

      await base44.entities.Task.update(task.id, { 
        status: 'completed',
        completed_at: localISOString,
        onesignal_notification_ids: []
      });

      // Mark all active subtasks as completed too
      const { completeSubtasks } = await import('../components/utils/subtaskCompletion');
      await completeSubtasks(task.id);

      // Create next recurrence if needed
      if (task.recurrence_pattern && task.recurrence_pattern !== 'none') {
        const result = await createNextRecurrence(task);
        if (result) {
          loadTasks();
        }
      }
    } catch (error) {
      console.error("Failed to complete task:", error);
      loadTasks();
    }
    })();
    offerCompletionUndo(task, saving, handleUncomplete);
    await saving;
  };

  const handleTaskUpdate = async (updatedTask) => {
    // Optimistically update the task in state
    setTasks(prevTasks => 
      prevTasks.map(t => 
        t.id === updatedTask.id ? { ...t, ...updatedTask } : t
      )
    );
    
    // If the selected task is being viewed, update it too
    if (selectedTask && selectedTask.id === updatedTask.id) {
      setSelectedTask({ ...selectedTask, ...updatedTask });
    }
  };

  const handleViewDetails = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  // Today's Focus shows the Tasks page's card now, so its controls need the
  // same handlers the Tasks page has (mirrored from there, on Home's state).
  const handleEditTitle = async (taskId, newTitle) => {
    const before = tasks.find(t => t.id === taskId) || { id: taskId };
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, title: newTitle } : t));
    // Booked pushes go out under the new name too (saveTaskTitle), and the
    // new name is read: a day, a time or a repeat typed into it goes on the
    // task (renameReread.js; the list reloads on its 'tasks-changed').
    import("../components/utils/multiReminderScheduler")
      .then(({ saveTaskTitle }) => saveTaskTitle(before, newTitle, { reread: true }))
      .catch(error => {
        console.error("Failed to update title:", error);
        loadTasks();
      });
  };

  const handleUncomplete = async (task, source = 'home') => {
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'active', completed_at: null } : t));
    trackFire('task_uncompleted', { props: { task_id: task.id, source } });
    (async () => {
      try {
        await base44.entities.Task.update(task.id, { status: 'active', completed_at: null });
        // Checking a repeating task off made its next occurrence; taking the
        // check back takes that copy back too (only while it's untouched).
        const { removeNextRecurrence } = await import('../components/utils/taskRecurrence');
        const removedId = await removeNextRecurrence(task);
        if (removedId) setTasks(prev => prev.filter(t => t.id !== removedId));
        refreshAlarms().catch(() => {});
        await updateTodaysSummary();
      } catch (error) {
        console.error("Failed to uncomplete task:", error);
        loadTasks();
      }
    })();
  };

  const handleSnooze = async (task, minutes) => {
    // The task stays active and keeps its date: a snooze adds one extra
    // reminder, it doesn't move or hide anything.
    setTasks(prev => prev.map(t =>
      t.id === task.id
        ? { ...t, snooze_count: (t.snooze_count || 0) + 1, consecutive_snoozes: (t.consecutive_snoozes || 0) + 1 }
        : t
    ));
    snoozeTask(task, minutes).catch(error => {
      console.error("Failed to snooze task:", error);
      loadTasks();
    });
  };

  const handleDelete = async (task) => {
    // Gone from the list at once; the real delete waits five seconds behind
    // an Undo toast (undo reloads the list via 'tasks-changed').
    const subtasks = tasks.filter(t => t.parent_task_id === task.id);
    setTasks(prev => prev.filter(t => t.id !== task.id && t.parent_task_id !== task.id));
    deleteTaskWithUndo(task, subtasks);
  };

  const handleReviewDismiss = () => {
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem('last_eod_review', today);
    setShowEndOfDayReview(false);
  };

  // FIXED: Filter out subtasks from today's completed count
  const todayCompleted = tasks.filter(isCompletedToday);

  // "Today" count = things you realistically need to DO today. Excludes:
  // subtasks, birthdays, events (you attend those, not "do" them), and
  // recurring no-deadline tasks (ongoing habits with no due date aren't "due today").
  const activeTasks = tasks.filter(t =>
    t.status === 'active' &&
    !t.parent_task_id &&
    isTodayTask(t) &&
    !t.birthday_person &&
    t.classification !== 'event' &&
    !(t.reminder_interval && t.reminder_interval !== 'once' && !t.due_date)
  );



  return (
    <div className={`min-h-screen p-4 md:p-8 w-full ${
      theme === 'spicybrains' 
        ? 'bg-gradient-to-br from-green-300 via-blue-300 to-purple-300' 
        : ''
    }`} style={{
      paddingBottom: 'max(8rem, calc(8rem + env(safe-area-inset-bottom)))'
    }}>
      {showCelebration && <TaskCompletionCelebration theme={theme} />}
      <PullToRefresh onRefresh={loadTasks}>
      <div className="max-w-7xl mx-auto">
        <MomentumCelebration 
          completedCount={tasksLoaded ? todayCompleted.length : 0}
          remainingCount={activeTasks.length}
          theme={theme}
        />

        <div className="space-y-6">
          <NotificationsOffBanner theme={theme} specialMode={specialMode} user={user} />
          <AlarmSetupBanner theme={theme} specialMode={specialMode} user={user} />
          <CalendarOffBanner theme={theme} specialMode={specialMode} user={user} />

          <WelcomeCard userName={user?.full_name} theme={theme} specialMode={specialMode} user={user} />
          
          <QuickActions theme={theme} specialMode={specialMode} user={user} />

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6 min-w-0">
              <div data-tour="todays-tasks">
                <TodaysTasks
                  tasks={tasks}
                  theme={theme}
                  onTaskAction={handleTaskComplete}
                  onViewDetails={handleViewDetails}
                  onUpdateTask={handleTaskUpdate}
                  onRefreshTasks={loadTasks}
                  onEditTitle={handleEditTitle}
                  onUncomplete={handleUncomplete}
                  onSnooze={handleSnooze}
                  onDelete={handleDelete}
                  specialMode={specialMode}
                  loadFailed={tasksLoadFailed}
                  tasksLoaded={tasksLoaded}
                  onRetry={loadTasks}
                />
              </div>

              {/* The step each active goal is on (GOALS_PORT.md); nothing without one.
                  Not in the iPhone app's pages for now (goalsAccess.js, GOALS_IN_APP). */}
              {GOALS_IN_APP && <GoalHomeCard user={user} theme={theme} specialMode={specialMode} />}

              {/* Birthdays get their own compact spot right under Today's Focus */}
              <BirthdayStrip
                tasks={tasks}
                theme={theme}
                specialMode={specialMode}
                onWriteText={setBirthdayTextTask}
                onRefresh={loadTasks}
              />

              {/* "How did you feel today?" + "What's one win from today?" — evenings only (EveningWinCard). */}
              <EveningWinCard user={user} theme={theme} specialMode={specialMode} />
            </div>
            
            <div className="min-w-0">
              <DailyTipCard theme={theme} specialMode={specialMode} />
            </div>
          </div>
        </div>

        <EndOfDayReview
          isOpen={endOfDayReviewShown}
          onClose={handleReviewDismiss}
          theme={theme}
        />

        {/* MotivationCoach ("Your Coach") is switched off everywhere: its
            numbers were wrong (it told Anna she had finished zero tasks on a
            day the end-of-day review counted several). Do not mount it again
            without fixing what it counts first. */}

        <TaskDetailsModal
          task={selectedTask}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTask(null);
          }}
          onUpdate={handleTaskUpdate}
          onComplete={handleTaskComplete}
          onDelete={() => {
            // Remove deleted task from state
            if (selectedTask) {
              setTasks(prevTasks => prevTasks.filter(t => t.id !== selectedTask.id));
            }
            setIsModalOpen(false);
            setSelectedTask(null);
          }}
          theme={theme}
        />

        <BirthdayTextDialog
          isOpen={!!birthdayTextTask}
          onClose={() => setBirthdayTextTask(null)}
          birthdayTask={birthdayTextTask}
          onSaved={loadTasks}
        />
      </div>
      </PullToRefresh>
    </div>
  );
}