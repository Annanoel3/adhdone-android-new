import React, { useState, useEffect, useCallback } from "react";
import { isOverDayLabel } from "../components/utils/todayTasks";
import { Task } from "@/entities/Task";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Plus, Filter, Download, Loader2, List, CalendarDays, Tag } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import TaskDetailsModal from "../components/tasks/TaskDetailsModal";
import TaskEditModal from "../components/tasks/TaskEditModal";
import { updateTodaysSummary } from "../components/utils/dailySummaryHelper";
import { snoozeTask, deleteTaskWithUndo, cancelledStillListed, offerCompletionUndo } from "../components/utils/snoozeTask";
import { refreshAlarms } from "../components/utils/widgetBridge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTaskSort, sortTasks, COMPLETED_SORT, COMPLETED_SORT_LABEL } from "@/hooks/useTaskSort";
import TaskSortDropdown from "../components/tasks/TaskSortDropdown";
import WeeklyStar from "../components/tasks/WeeklyStar";
import TaskSections from "../components/tasks/TaskSections";
import { normalizeTag, tagKey } from "../components/tasks/LifeAreaPill";
import TaskCompletionCelebration from "../components/tasks/TaskCompletionCelebration";
import { isBirthdayTask } from "../components/utils/birthdayHelpers";
import { countCompletionForGif } from "../components/utils/completionMilestone";
import PullToRefresh from "../components/shared/PullToRefresh";
import { checkCompletionEggs } from "../components/eastereggs/completionEggs";
import { trackFire } from "@/lib/appTrack";
import PendingTaskCards, { usePendingCaptures } from "../components/home/PendingTaskCards";
import { isSeasonal } from "../components/utils/launchTheme";
import { readSavedList, writeSavedList, startOpenTimer } from "@/lib/fastOpen";
import { keepLocalChanges } from "@/lib/fastOpenRules";

export default function Tasks() {
  const navigate = useNavigate();
  const location = useLocation();
  const [allTasks, setAllTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem('adhd_theme') || 'minimalist');
  const [statusFilter, setStatusFilter] = useState('active');
  const [urgencyFilter, setUrgencyFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  // 'all', 'none' (tasks with no tag) or 't:' + a tag's key (its text in
  // lower case, LifeAreaPill.tagKey), so no tag can be mistaken for the two.
  const [tagFilter, setTagFilter] = useState('all');
  const [selectedTask, setSelectedTask] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [specialMode, setSpecialMode] = useState('normal');
  const [activeTasks, setActiveTasks] = useState([]);
  const [completedThisWeek, setCompletedThisWeek] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('tasks_view_mode') || 'sections');
  const [showCelebration, setShowCelebration] = useState(false);
  const { sortBy } = useTaskSort();
  // FAST OPEN (Dec 9 2026; src/lib/fastOpen.js). `listReady`: there is a list
  // on screen, the one saved on this phone or the fresh one. `loadFailed`: the
  // fresh one could not be fetched. Until Dec 9 2026 this page said "No tasks
  // found" for as long as the 500-task download took.
  const [listReady, setListReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const freshListRef = React.useRef(false);
  // The saved copy exactly as it went on screen, until the fresh list lands:
  // anything they do to it in between is kept (keepLocalChanges).
  const savedShownRef = React.useRef(null);
  const openTimerRef = React.useRef(null);
  if (!openTimerRef.current) openTimerRef.current = startOpenTimer('tasks');

  // The list saved on this phone goes up at once; the fresh one replaces it
  // when it lands (loadTasks). Never over a fresh list or over anything
  // already on the page.
  useEffect(() => {
    let gone = false;
    readSavedList('tasks').then((saved) => {
      if (gone || freshListRef.current || !saved) return;
      setAllTasks((prev) => {
        if (prev.length || freshListRef.current) return prev;
        savedShownRef.current = saved.rows;
        return saved.rows;
      });
      setListReady(true);
      openTimerRef.current.saved(saved.rows.length, saved.at);
    });
    return () => { gone = true; };
  }, []);

  // Sections, Days or Tags: kept on this phone and on the account, so it survives a
  // reinstall and follows the user to a new phone. Layout fills the local copy
  // from the profile when this phone has none (and says so), so a fresh
  // install lands on the layout they use.
  const chooseViewMode = (mode) => {
    setViewMode(mode);
    localStorage.setItem('tasks_view_mode', mode);
    base44.auth.updateMe({ tasks_view_mode: mode }).catch(() => {});
  };
  useEffect(() => {
    const onSeeded = (e) => {
      const mode = e.detail?.mode;
      if (mode === 'sections' || mode === 'days' || mode === 'tags') setViewMode(mode);
    };
    window.addEventListener('tasks-view-mode-seeded', onSeeded);
    return () => window.removeEventListener('tasks-view-mode-seeded', onSeeded);
  }, []);

  // Tasks still being set up: rows at the top of the list, so a task just
  // typed is on the page before the AI has finished with it.
  const pending = usePendingCaptures();

  useEffect(() => {
    loadTasks();
    const handleTasksChanged = () => loadTasks();
    // A task just saved goes straight onto the list; the reload confirms it.
    const handleTaskCreated = (e) => {
      const task = e?.detail?.task;
      if (!task?.id) return;
      setAllTasks(prev => prev.some(t => t.id === task.id) ? prev : [task, ...prev]);
    };
    // Tasks captured from the native share sheet land while the app is in the
    // background — refetch whenever the app comes back to the foreground.
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') loadTasks();
    };
    window.addEventListener('tasks-changed', handleTasksChanged);
    window.addEventListener('task-created', handleTaskCreated);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    const interval = setInterval(() => {
      const newTheme = localStorage.getItem('adhd_theme') || 'minimalist';
      setTheme(newTheme);
      const newSpecialMode = localStorage.getItem('special_mode') || 'normal';
      setSpecialMode(newSpecialMode);
    }, 100);
    return () => {
      window.removeEventListener('tasks-changed', handleTasksChanged);
      window.removeEventListener('task-created', handleTaskCreated);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(interval);
    };
  }, []);

  // Reload tasks when navigating back to this page with a reload state
  useEffect(() => {
    if (location.state?.reload) {
      loadTasks();
      // Clear the state so it doesn't reload again on every render. The query
      // string stays: a reload that arrives with ?taskId= (a task just
      // duplicated, Oct 25 2026) still has to open that task's card.
      navigate(location.pathname + location.search, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  // Effect to update active and completed tasks whenever allTasks changes
  useEffect(() => {
    setActiveTasks(allTasks.filter(t => t.status === 'active' && !t.parent_task_id && !t.birthday_person && !isOverDayLabel(t)));
    
    // Calculate tasks completed this week
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
    startOfWeek.setHours(0, 0, 0, 0);
    
    const completedThisWeekCount = allTasks.filter(t => {
      if (t.status !== 'completed' || !t.completed_at || t.birthday_person) return false;
      const completedDate = new Date(t.completed_at);
      return completedDate >= startOfWeek;
    }).length;
    
    setCompletedThisWeek(completedThisWeekCount);
  }, [allTasks]);

  const applyFilters = useCallback(() => {
    // Birthdays are listed here like any dated item — they sit in the section
    // for their day, on a birthday card, and can be filtered to on their own.
    // They are still birthdays, not tasks: the card says so.
    let topLevelTasks = allTasks.filter(t => !t.parent_task_id);
    // A cancelled event stays in the Active list, crossed out, until its day
    // has passed (cancelledStillListed): it isn't done and it isn't gone.
    let filtered = topLevelTasks.filter(t => t.status === statusFilter
      || (statusFilter === 'active' && t.classification === 'event' && cancelledStillListed(t)));
    // A past day label from their calendar (work hours, a day off, a holiday)
    // is off the list once its day is over (todayTasks.isOverDayLabel).
    if (statusFilter === 'active') filtered = filtered.filter(t => !isOverDayLabel(t));
    
    if (urgencyFilter !== 'all') {
      filtered = filtered.filter(t => t.urgency === urgencyFilter);
    }

    if (typeFilter !== 'all') {
      if (typeFilter === 'task') {
        // "Tasks" = anything not tagged as an event, payment or birthday
        filtered = filtered.filter(t => (!t.classification || t.classification === 'task') && !isBirthdayTask(t));
      } else if (typeFilter === 'birthday') {
        filtered = filtered.filter(isBirthdayTask);
      } else {
        filtered = filtered.filter(t => t.classification === typeFilter);
      }
    }

    // One tag, or the tasks that have none (Nov 17 2026). "Home" and "home"
    // are one tag. "No tag" leaves birthdays out: they are never tagged.
    if (tagFilter === 'none') {
      filtered = filtered.filter(t => !tagKey(t.tag) && !isBirthdayTask(t));
    } else if (tagFilter !== 'all') {
      filtered = filtered.filter(t => `t:${tagKey(t.tag)}` === tagFilter);
    }

    // Sort tasks using the shared sort preference. "Recently Completed" only
    // means something in the Completed list; elsewhere it falls back.
    const effectiveSort = sortBy === COMPLETED_SORT && statusFilter !== 'completed' ? 'created_date' : sortBy;
    setFilteredTasks(sortTasks(filtered, effectiveSort));
  }, [allTasks, statusFilter, urgencyFilter, typeFilter, tagFilter, sortBy]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // The tags in use among the tasks this list can show (same Active /
  // Completed / Snoozed choice), A to Z, for the Tag box in "Filter & sort".
  // The chosen tag stays listed even when its last task has just lost it, so
  // the box never goes blank.
  const tagOptions = React.useMemo(() => {
    const seen = new Map();
    allTasks.forEach((t) => {
      if (t.parent_task_id || t.status !== statusFilter) return;
      const key = tagKey(t.tag);
      if (key && !seen.has(key)) seen.set(key, normalizeTag(t.tag));
    });
    if (tagFilter.startsWith('t:') && !seen.has(tagFilter.slice(2))) seen.set(tagFilter.slice(2), tagFilter.slice(2));
    return Array.from(seen, ([key, label]) => ({ value: `t:${key}`, label }))
      .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }));
  }, [allTasks, statusFilter, tagFilter]);

  // Changes made on this screen that may not have reached the server yet (a
  // step's checkbox tapped a moment ago). A reload already in flight — a
  // capture finishing in the background fires one — used to land with the
  // old state and un-check the box until the save caught up (Anna, Oct 8
  // 2026: "I checked off CBR and it unchecked itself"). Reloads now re-apply
  // these on top of what they fetch, and each is kept a while after its save
  // so a slow reload can't revert it either. The token keeps a release from
  // dropping a newer change to the same task (checked, then unchecked).
  const localChangesRef = React.useRef(new Map());
  const LOCAL_CHANGE_KEEP_MS = 15000;
  const rememberLocal = (id, patch) => {
    const token = Symbol('local change');
    localChangesRef.current.set(id, { patch, token });
    return token;
  };
  const releaseLocal = (id, token) => {
    setTimeout(() => {
      if (localChangesRef.current.get(id)?.token === token) localChangesRef.current.delete(id);
    }, LOCAL_CHANGE_KEEP_MS);
  };
  const withLocalChanges = (tasks) => (localChangesRef.current.size === 0 ? tasks
    : tasks.map((t) => (localChangesRef.current.has(t.id) ? { ...t, ...localChangesRef.current.get(t.id).patch } : t)));

  const loadTasks = async () => {
    let fetchedTasks;
    try {
      fetchedTasks = await Task.list('-created_date', 500);
    } catch (error) {
      // Said on the page when there is nothing to show; what is on screen
      // (the saved list) stays. Thrown on, as before, for whoever asked.
      setLoadFailed(true);
      openTimerRef.current.failed();
      throw error;
    }
    freshListRef.current = true;
    const savedShown = savedShownRef.current;
    savedShownRef.current = null;
    setAllTasks((prev) => withLocalChanges(keepLocalChanges(fetchedTasks, prev, savedShown)));
    setListReady(true);
    setLoadFailed(false);
    // Kept on the phone for the next open (as fetched, without this
    // screen's unsaved changes).
    writeSavedList('tasks', fetchedTasks);
    openTimerRef.current.fresh(fetchedTasks.length);
  };

  // Opened with ?taskId= (e.g. tapping a task on the home-screen widget) —
  // show that task's details card once the tasks are loaded.
  // Remembers WHICH id was opened, not just that one was: a second ?taskId=
  // on the same visit (a duplicate made from a card here) opens too.
  const openedFromParamRef = React.useRef(null);
  useEffect(() => {
    if (allTasks.length === 0) return;
    const taskId = new URLSearchParams(window.location.search).get('taskId');
    if (!taskId || openedFromParamRef.current === taskId) return;
    const found = allTasks.find(t => t.id === taskId);
    if (!found) return;
    openedFromParamRef.current = taskId;
    setSelectedTask(found);
    setIsDetailsModalOpen(true);
  }, [allTasks, location.search]);

  const handleTaskUpdate = (updatedTask) => {
    setAllTasks(prev => prev.map(t => t.id === updatedTask.id ? { ...t, ...updatedTask } : t));
  };

  const handleComplete = async (task) => {
    // Already finished (a second tap, or the details card's button on a done
    // task): nothing to finish again — doing it made a second copy of a
    // repeating task.
    if (task.status === 'completed') return;

    // Confetti fires immediately — before any awaits. Only for real tasks.
    if (!task.parent_task_id) {
      setShowCelebration(false);
      requestAnimationFrame(() => setShowCelebration(true));
      setTimeout(() => setShowCelebration(false), 2200);
      countCompletionForGif();
      checkCompletionEggs(task);
    }

    // When it was finished, in true UTC like every other way a task gets
    // finished (until Oct 16 2026 this stamped local clock time as UTC, so
    // wins, Insights and Smart Reminders read these completions hours off).
    const localISOString = new Date().toISOString();

    // Optimistic — update UI instantly
    setAllTasks(prev => prev.map(t =>
      t.id === task.id
        ? { ...t, status: 'completed', completed_at: localISOString }
        : t.parent_task_id === task.id && t.status !== 'completed'
          ? { ...t, status: 'completed', completed_at: localISOString }
          : t
    ));
    const localToken = rememberLocal(task.id, { status: 'completed', completed_at: localISOString });

    // Its booked reminders are cancelled from here straight away, as Home and
    // the details card do. The server cancels them too, but only once the save
    // has landed and its clean-up has started, and a reminder booked for this
    // very minute (an hourly "keep reminding me" ping) went out in between.
    if (task.onesignal_notification_ids?.length) {
      import('../components/utils/reminderScheduler')
        .then(({ cancelScheduledReminder }) => cancelScheduledReminder(task.onesignal_notification_ids))
        .catch((error) => console.error("Failed to cancel reminders:", error));
    }

    // Save + side effects in the background
    const saving = (async () => {
      try {
        const { isAlreadyCompleted, createNextRecurrence } = await import('../components/utils/taskRecurrence');
        // The saved record, not the card: finished elsewhere (its
        // notification, another screen) already means its next copy exists.
        if (await isAlreadyCompleted(task)) {
          loadTasks();
          return;
        }
        await Task.update(task.id, { status: 'completed', completed_at: localISOString });
        // A finished task's alarms come off the phone now, not whenever Home
        // is next opened.
        refreshAlarms().catch(() => {});
        await updateTodaysSummary();
        const { completeSubtasks } = await import('../components/utils/subtaskCompletion');
        await completeSubtasks(task.id);
        if (task.recurrence_pattern && task.recurrence_pattern !== 'none') {
          const result = await createNextRecurrence(task);
          // Show the next occurrence the moment it exists — it lands in the
          // section for its day — rather than waiting on a full reload.
          if (result?.task) {
            setAllTasks(prev => prev.some(t => t.id === result.task.id) ? prev : [result.task, ...prev]);
          }
          if (result) loadTasks();
        }
      } catch (error) {
        console.error("Failed to complete task:", error);
        loadTasks();
      } finally {
        releaseLocal(task.id, localToken);
      }
    })();
    offerCompletionUndo(task, saving, (t, source) => handleUncomplete(t, source));
  };

  // `source` says which control did it (the card, a step on the card, …).
  const handleUncomplete = async (task, source = 'tasks_page') => {
    // Optimistic — update UI instantly
    setAllTasks(prev => prev.map(t =>
      t.id === task.id ? { ...t, status: 'active', completed_at: null } : t
    ));
    const localToken = rememberLocal(task.id, { status: 'active', completed_at: null });
    // Counted, so we can see how often a finished task is taken back (and
    // from where).
    trackFire('task_uncompleted', { props: { task_id: task.id, source } });

    (async () => {
      try {
        await Task.update(task.id, { status: 'active', completed_at: null });
        // Checking a repeating task off made its next occurrence; taking the
        // check back takes that copy back too (only while it's untouched) —
        // otherwise checking it again made a second one.
        const { removeNextRecurrence } = await import('../components/utils/taskRecurrence');
        const removedId = await removeNextRecurrence(task);
        if (removedId) setAllTasks(prev => prev.filter(t => t.id !== removedId));
        refreshAlarms().catch(() => {});
        await updateTodaysSummary();
      } catch (error) {
        console.error("Failed to uncomplete task:", error);
        loadTasks();
      } finally {
        releaseLocal(task.id, localToken);
      }
    })();
  };

  const handleSnooze = async (task, minutes) => {
    // Optimistic — update UI instantly. The task stays ACTIVE and keeps its
    // date: a snooze adds one extra reminder, it doesn't move or hide anything.
    setAllTasks(prev => prev.map(t =>
      t.id === task.id
        ? { ...t, snooze_count: (t.snooze_count || 0) + 1, consecutive_snoozes: (t.consecutive_snoozes || 0) + 1 }
        : t
    ));

    // Shared helper: books ONE extra reminder at the snoozed time and counts
    // the snooze; everything else already booked stays put.
    snoozeTask(task, minutes).catch(error => {
      console.error("Failed to snooze task:", error);
      loadTasks();
    });
  };

  const handleDelete = async (task) => {
    // Optimistic — remove from UI instantly; the real delete waits five
    // seconds behind an Undo toast (undo reloads the list via 'tasks-changed').
    const subtasks = allTasks.filter(t => t.parent_task_id === task.id);
    setAllTasks(prev => prev.filter(t => t.id !== task.id && t.parent_task_id !== task.id));
    deleteTaskWithUndo(task, subtasks);
  };

  const getSubtaskCount = (taskId) => {
    return allTasks.filter(t => t.parent_task_id === taskId).length;
  };

  const getCompletedSubtaskCount = (taskId) => {
    return allTasks.filter(t => t.parent_task_id === taskId && t.status === 'completed').length;
  };

  const getTasksForExport = () => {
    return allTasks;
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const tasksToExport = getTasksForExport();
      console.log("Preparing to export tasks:", tasksToExport);
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert("PDF export simulated! Check console for tasks that would be exported.");
    } catch (error) {
      console.error("Failed to export PDF:", error);
      alert("Failed to export PDF due to an error.");
    } finally {
      setIsExporting(false);
    }
  };

  // The shared list — this page kept its own, which left out halloween, kawaii,
  // harvest, fall and winter, so on those five it fell back to the plain light
  // look: a white card and black text sitting on the wallpaper.
  const isSeasonalTheme = () => isSeasonal(specialMode);
  // Sections / Days in the dark theme: the chosen one is a lighter pill with
  // white text, the other is dimmer text. Anna, Nov 14 2026, with the Tasks
  // page open in dark mode: "Sections and days have text too dark when
  // selected in dark mode". WHY: the dark theme set its dark `--secondary`
  // and `--accent` colours in Layout.jsx but never their text colours, so a
  // chosen pill was near-black text on a near-black pill (fixed there too,
  // which also covers the highlighted row of every dropdown list). Other
  // themes keep the button's own look.
  const viewPill = (chosen) => (theme !== 'dark' ? '' : chosen
    ? 'bg-gray-700 text-white hover:bg-gray-600'
    : 'text-gray-300 hover:bg-gray-800 hover:text-white');
  // What the Filter button says is on, when anything is (see the button).
  const filtersOn = [
    { completed: 'Completed', snoozed: 'Snoozed' }[statusFilter],
    { urgent: 'Urgent', high: 'High priority', medium: 'Medium priority', low: 'Low priority' }[urgencyFilter],
    { payment: 'Payments', event: 'Events', birthday: 'Birthdays', task: 'Tasks only' }[typeFilter],
    tagFilter === 'none' ? 'No tag' : tagFilter !== 'all' ? `Tag: ${(tagOptions.find(o => o.value === tagFilter) || {}).label || tagFilter.slice(2)}` : null,
  ].filter(Boolean);

  return (
    <div className={`min-h-screen p-4 md:p-8 w-full pb-0 ${
      theme === 'spicybrains' && !isSeasonalTheme()
        ? 'bg-gradient-to-br from-red-300 via-orange-300 to-red-400'
        : ''
    }`}>
      {showCelebration && <TaskCompletionCelebration theme={theme} />}
      <PullToRefresh onRefresh={loadTasks}>
      <div className="max-w-6xl mx-auto">
        <Card className={`${isSeasonalTheme() ? `${specialMode}-card` : ''} border-none shadow-lg mb-6 ${
          !isSeasonalTheme() ? (
            theme === 'minimalist'
              ? 'bg-white/90 backdrop-blur-sm'
              : theme === 'dark'
                ? 'bg-gray-800/90 backdrop-blur-sm'
                : 'bg-gradient-to-br from-blue-100 to-purple-100'
          ) : ''
        }`}>
          <CardContent className="p-6">
            <div className="flex flex-col gap-4">
              <div>
                <h1 className={`text-3xl font-bold mb-2 ${
                  isSeasonalTheme() ? `${specialMode}-title` :
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  My Tasks
                  <WeeklyStar slot={2} />
                </h1>
                <p className={`mt-1 ${
                  isSeasonalTheme() ? `${specialMode}-text` :
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {/* No counts until a list is on screen: "0 active" while it downloads is as untrue as "No tasks found" was (FAST OPEN, Dec 9 2026). */}
                  {listReady ? <>{activeTasks.length} active • {completedThisWeek} completed this week</> : <span aria-hidden="true">&nbsp;</span>}
                  <WeeklyStar slot={1} />
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => navigate(createPageUrl("AddTask"))}
                  className={`${
                    isSeasonalTheme()
                      ? 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-200'
                      : theme === 'minimalist'
                        ? 'bg-green-600 hover:bg-green-700'
                        : theme === 'dark'
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-gradient-to-r from-purple-600 to-orange-600 hover:from-purple-700 hover:to-orange-700'
                  }`}
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Task
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* One button holds the four choices (which tasks, priority, type,
              order) and Export PDF. They were four boxes in a row, two rows
              on a phone, with Export PDF beside Add Task: together they took
              the top half of a phone screen before the first task (Nov 14
              2026). A filter that is on is never hidden: the button turns
              purple and names it ("Completed · High priority"). */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                aria-label={filtersOn.length ? `Filter and sort. Showing: ${filtersOn.join(', ')}` : 'Filter and sort'}
                className={`h-9 gap-1.5 max-w-[62vw] ${
                  filtersOn.length
                    ? 'border-purple-400 bg-purple-50 text-purple-800 hover:bg-purple-100'
                    : isSeasonalTheme() ? 'bg-white/80 hover:bg-white border-gray-200' : ''
                }`}
              >
                <Filter className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{filtersOn.length ? filtersOn.join(' · ') : 'Filter & sort'}</span>
              </Button>
            </PopoverTrigger>
            {/* Never taller than the room under the button: on a short screen
                it scrolls inside itself, so Close stays reachable. */}
            <PopoverContent align="start" className={`w-72 p-3 space-y-3 max-h-[var(--radix-popover-content-available-height)] overflow-y-auto ${theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-100' : ''}`}>
              <div className="space-y-1">
                <p className={`text-xs font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Show</p>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="snoozed">Snoozed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <p className={`text-xs font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Priority</p>
                <Select value={urgencyFilter} onValueChange={setUrgencyFilter}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All priorities</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <p className={`text-xs font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Type</p>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="payment">💳 Payments</SelectItem>
                    <SelectItem value="event">📅 Events</SelectItem>
                    <SelectItem value="birthday">🎂 Birthdays</SelectItem>
                    <SelectItem value="task">📌 Tasks</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {/* One tag, or the tasks with none (Nov 17 2026). The list is
                  the tags in use, so there is nothing to set up first. */}
              <div className="space-y-1">
                <p className={`text-xs font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Tag</p>
                <Select value={tagFilter} onValueChange={setTagFilter}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All tags</SelectItem>
                    {tagOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                    <SelectItem value="none">No tag</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <p className={`text-xs font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Sort</p>
                <TaskSortDropdown className="!w-full" extra={statusFilter === 'completed' ? { [COMPLETED_SORT]: COMPLETED_SORT_LABEL } : null} />
              </div>
              {filtersOn.length > 0 && (
                <button
                  type="button"
                  onClick={() => { setStatusFilter('active'); setUrgencyFilter('all'); setTypeFilter('all'); setTagFilter('all'); }}
                  className={`text-sm font-medium underline ${theme === 'dark' ? 'text-purple-300' : 'text-purple-700'}`}
                >
                  Clear filters
                </button>
              )}
              <Button
                variant="outline"
                onClick={handleExportPDF}
                disabled={isExporting}
                className="w-full"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </>
                )}
              </Button>
            </PopoverContent>
          </Popover>

          <WeeklyStar slot={0} />

          <div className="flex items-center gap-1 ml-auto">
            <Button
              variant={viewMode === 'sections' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => chooseViewMode('sections')}
              className={`h-8 px-2 sm:px-3 text-xs ${
                isSeasonalTheme() ? 'bg-white/70 text-gray-800' : viewPill(viewMode === 'sections')
              }`}
            >
              <List className="hidden sm:inline-block w-3.5 h-3.5 mr-1" />
              Sections
            </Button>
            <Button
              variant={viewMode === 'days' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => chooseViewMode('days')}
              className={`h-8 px-2 sm:px-3 text-xs ${
                isSeasonalTheme() ? 'bg-white/70 text-gray-800' : viewPill(viewMode === 'days')
              }`}
            >
              <CalendarDays className="hidden sm:inline-block w-3.5 h-3.5 mr-1" />
              Days
            </Button>
            {/* Tags: the list under each tag in use (TaskSections). With a
                third button the row no longer fit a phone with icons on (it
                wrapped onto a second line, measured at 320 to 393 px), so
                the three are words only on a phone and keep their icons on
                a wider screen. */}
            <Button
              variant={viewMode === 'tags' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => chooseViewMode('tags')}
              className={`h-8 px-2 sm:px-3 text-xs ${
                isSeasonalTheme() ? 'bg-white/70 text-gray-800' : viewPill(viewMode === 'tags')
              }`}
            >
              <Tag className="hidden sm:inline-block w-3.5 h-3.5 mr-1" />
              Tags
            </Button>
            <WeeklyStar slot={3} />
          </div>
        </div>

        {pending.length > 0 && (
          <div className="space-y-3 mb-4">
            <PendingTaskCards theme={theme} captures={pending} />
          </div>
        )}

        {filteredTasks.length > 0 ? (
          <TaskSections
            tasks={filteredTasks}
            allTasks={allTasks}
            theme={theme}
            onRefreshTasks={loadTasks}
            onEditTitle={async (taskId, newTitle) => {
              const before = allTasks.find(t => t.id === taskId) || { id: taskId };
              setAllTasks(prev => prev.map(t => t.id === taskId ? { ...t, title: newTitle } : t));
              // Booked pushes go out under the new name too (saveTaskTitle),
              // and the new name is read: a day, a time or a repeat typed into
              // it goes on the task (renameReread.js; the list reloads on its
              // 'tasks-changed').
              import("../components/utils/multiReminderScheduler")
                .then(({ saveTaskTitle }) => saveTaskTitle(before, newTitle, { reread: true }))
                .catch(error => {
                  console.error("Failed to update title:", error);
                  loadTasks();
                });
            }}
            onUpdateTask={handleTaskUpdate}
            onEdit={(taskToEdit) => {
              setSelectedTask(taskToEdit);
              setIsEditModalOpen(true);
            }}
            onComplete={handleComplete}
            onUncomplete={handleUncomplete}
            onSnooze={handleSnooze}
            onShowDetails={(taskToShow) => {
              setSelectedTask(taskToShow);
              setIsDetailsModalOpen(true);
            }}
            onDelete={handleDelete}
            onAddTask={(date) => navigate(createPageUrl("AddTask"), { state: { presetDate: date } })}
            isSeasonalTheme={isSeasonalTheme}
            specialMode={specialMode}
            viewMode={viewMode}
          />
        ) : pending.length > 0 ? null : !listReady && !loadFailed ? (
          <div className="flex flex-col items-center gap-3 py-12" role="status">
            <div className="w-8 h-8 border-4 border-gray-300 border-t-purple-500 rounded-full animate-spin" />
            <p className={isSeasonalTheme() ? `${specialMode}-text` : theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>Loading your tasks…</p>
          </div>
        ) : loadFailed && allTasks.length === 0 ? (
          <div className="text-center py-12">
            <p className={`font-semibold ${isSeasonalTheme() ? `${specialMode}-text` : theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>
              Couldn't load your tasks just now.
            </p>
            <p className={`mt-1 text-sm ${isSeasonalTheme() ? `${specialMode}-text` : theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              They're all still saved. Check your connection and try again.
            </p>
            <Button variant="outline" size="sm" onClick={() => loadTasks().catch(() => {})} className="mt-4">
              Try again
            </Button>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className={`text-lg ${isSeasonalTheme() ? `${specialMode}-text` : 'text-gray-500'}`}>No tasks found</p>
          </div>
        )}

        <TaskDetailsModal
          task={selectedTask}
          isOpen={isDetailsModalOpen}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedTask(null);
          }}
          onUpdate={handleTaskUpdate}
          onComplete={handleComplete}
          onDelete={() => {
            // Gone from the list at once. The details card deletes (or moves to
            // the Parking Lot) in the background AFTER calling this, so a
            // reload here still fetched the task and it sat on the list looking
            // untouched until the next visit (Anna, Oct 5 2026).
            if (selectedTask) {
              setAllTasks(prev => prev.filter(t => t.id !== selectedTask.id && t.parent_task_id !== selectedTask.id));
            }
            setIsDetailsModalOpen(false);
            setSelectedTask(null);
          }}
          theme={theme}
        />

        <TaskEditModal
          task={selectedTask}
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedTask(null);
          }}
          onUpdate={handleTaskUpdate}
          theme={theme}
        />
      </div>
      </PullToRefresh>

      {/* Android Navigation Button Spacer */}
      <div style={{ height: '120px' }} aria-hidden="true"></div>
    </div>
  );
}