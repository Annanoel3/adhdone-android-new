import React, { useState, useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Task } from "@/entities/Task";
import {
  CheckCircle2,
  Circle,
  Clock,
  Zap,
  ListChecks,
  Bell,
  BellOff,
  Trash2,
  Calendar,
  CalendarClock,
  Pencil,
  ChevronDown,
  ChevronRight,
  Rocket,
  PlayCircle,
  Brain,
  RefreshCw,
  CalendarOff,
  RotateCcw,
  ClipboardList,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverClose,
} from "@/components/ui/popover";
import { formatTimeRange } from "../utils/timeRangeLabel";
import SubtaskQuickAdd from "./SubtaskQuickAdd";
import BreakItDownOffer from "./BreakItDownOffer";
import AddAddressOffer from "./AddAddressOffer";
import PrepOffer, { prepOfferWanted } from "./PrepOffer";
import PrepNoteBox from "./PrepNoteBox";
import TextOffer, { textOfferWanted, TextReadyLine } from "./TextOffer";
import TextAheadBox from "./TextAheadBox";
import CallOffer, { callOfferWanted, CallReadyLine } from "./CallOffer";
import CallBox from "./CallBox";
import LifeAreaPill, { TagPill } from "./LifeAreaPill";
import { checkDuePushEgg } from "../eastereggs/duePushEgg";
import { firstDateMakesDeadline, isPastDue } from "../utils/todayTasks";
import { cancelEventWithUndo, restoreEvent } from "../utils/snoozeTask";
import { appConfirm } from "@/components/ui/alert-dialog";
import { TimeItButton, StepTimeButton } from "../launch/LaunchButtons";
import RecordNotesButton from "./RecordNotesButton";

import SubtaskProgressBar from "@/components/tasks/SubtaskProgressBar";
import { noteTaskTimeChanged } from "../utils/notificationOwnership";
import { ownTimeStamp, routineStyle } from "../utils/ownTime";
import { dayForRepeatTime, repeatValueOf, repeatFieldsOf, repeatShortLabel, monthlyRuleOf, monthlyRuleValue, dayForMonthlyRule } from "../utils/repeatTime";
import MonthlyRuleFields from "./MonthlyRuleFields";

export default function TaskCard({
  task,
  theme,
  onRefreshTasks,
  onUpdateTask,
  onEditTitle,
  onEdit,
  onComplete,
  onUncomplete,
  onSnooze,
  onShowDetails,
  onDelete,
  subtaskCount,
  completedSubtaskCount,
  subtasks,
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);
  // Steps show the moment the card is opened; the "n/m Subtasks" chip hides
  // them (Anna, Oct 8 2026: "I don't want to have to press a tiny expand
  // thing to make the subtasks show").
  const [subtasksExpanded, setSubtasksExpanded] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const dateInputRef = useRef(null);
  const timeInputRef = useRef(null);
  // The date/time popover saves ONCE, when it closes, with both fields read
  // together. It used to save on every keystroke of each field separately, so
  // changing the day first saved "that day at the old time" — often a time
  // already gone by — which moved the card into another group (closing the
  // editor mid-edit) and then failed to book a push for a past time, at which
  // point the refresh put the old date back. Editing looked possessed.
  const [dateTimeOpen, setDateTimeOpen] = useState(false);
  // The closed card's date chip opens a small date (and time) editor of its
  // own, so a date can be changed without opening the task at all.
  const [chipDateOpen, setChipDateOpen] = useState(false);
  const chipDateRef = useRef(null);
  const chipTimeRef = useRef(null);
  // The open card's repeat pill ("Daily 10 PM") opens a small editor of its
  // own too: how often it repeats and its time (see commitRepeat).
  const [repeatOpen, setRepeatOpen] = useState(false);
  // While the repeat popup is open: the repeat picked in its list, and for
  // Monthly the two blanks of "the [2nd] [Tuesday] of every month".
  const [repeatPick, setRepeatPick] = useState(null);
  const [repeatRule, setRepeatRule] = useState(null);
  const repeatSelectRef = useRef(null);
  const repeatTimeRef = useRef(null);

  const commitDateTime = () => {
    const newDate = dateInputRef.current?.value || '';
    const newTime = timeInputRef.current?.value || '';
    if (!newDate && !newTime) return;
    const sameDate = !newDate || newDate === getCurrentReminderDate(task);
    const sameTime = !newTime || newTime === getCurrentReminderTime(task);
    if (sameDate && sameTime) return;
    if (isBirthday) {
      handleBirthdayDateTimeChange(newDate || getCurrentReminderDate(task), newTime || getCurrentReminderTime(task));
      return;
    }
    // An event's date and time are the event's own (event_time), with the
    // event's reminders: leave now, at the time (Anna, Oct 12 2026: setting
    // Bike Night to 6 PM here saved it like a to-do, with an AI plan and no
    // event time). A day-only event moved to another day stays day-only.
    if (isEvent) {
      const date = newDate || getCurrentReminderDate(task);
      const timeChanged = !!newTime && !sameTime;
      if (timeChanged || (task.event_time && !task.day_only_task)) {
        handleEventDateTimeChange(date, timeChanged ? newTime : null);
      } else {
        handleReminderDateChange(date, null);
      }
      return;
    }
    handleReminderDateChange(newDate || getCurrentReminderDate(task), newTime || getCurrentReminderTime(task));
  };

  // A birthday's date and time are when its reminders go out (a week before,
  // the day before, on the day). Changing them here has to move those: the
  // booked ones are cancelled and the set is booked again from the new date
  // and time. (It used to go down the one-time-task path, which only moved
  // the date on the card and left every reminder where it was.)
  const handleBirthdayDateTimeChange = async (newDate, newTime) => {
    try {
      const [y, mo, d] = String(newDate).split('-').map(n => parseInt(n, 10));
      const [h, mi] = String(newTime || '09:00').split(':').map(n => parseInt(n, 10));
      const at = new Date(y, mo - 1, d, h, mi, 0, 0);
      if (isNaN(at.getTime())) return;
      const updates = { next_reminder: at.toISOString(), onesignal_notification_ids: [], reminder_schedule: [] };
      if (onUpdateTask) onUpdateTask({ ...task, ...updates });
      const oldIds = Array.from(new Set([
        ...(task.onesignal_notification_ids || []),
        ...(task.reminder_schedule || []).map(r => r.notification_id),
      ])).filter(id => id && !String(id).startsWith('planned_'));
      if (oldIds.length > 0) {
        const { cancelScheduledReminder } = await import('../utils/reminderScheduler');
        await cancelScheduledReminder(oldIds).catch(e => console.error("Cancel failed:", e));
      }
      await Task.update(task.id, updates);
      const { scheduleBirthdayReminders } = await import('../utils/birthdayScheduler');
      await scheduleBirthdayReminders({ ...task, ...updates });
      // The full-screen alarm lives on the phone — hand it the new time now.
      import('../utils/widgetBridge').then((m) => m.refreshAlarms()).catch(() => {});
      if (onRefreshTasks) onRefreshTasks();
    } catch (error) {
      console.error("Error moving the birthday reminders:", error);
      if (onRefreshTasks) onRefreshTasks();
    }
  };

  const specialMode = localStorage.getItem('special_mode') || 'normal';

  const isSeasonalTheme = () => {
    return ['christmas', 'valentines', 'newyears', 'stpatricks', 'fourthjuly', 'summer', 'spring', 'kawaii', 'halloween', 'harvest', 'fall', 'winter'].includes(specialMode);
  };

  const getUrgencyColor = (urgency) => {
    if (theme === 'minimalist') {
      return {
        low: 'bg-gray-100 text-gray-600 border-gray-200',
        medium: 'bg-blue-100 text-blue-700 border-blue-200',
        high: 'bg-amber-100 text-amber-700 border-amber-200',
        urgent: 'bg-red-100 text-red-700 border-red-200'
      }[urgency];
    } else if (theme === 'dark') {
      return {
        low: 'bg-gray-700 text-gray-300 border-gray-600',
        medium: 'bg-blue-900 text-blue-300 border-blue-700',
        high: 'bg-amber-900 text-amber-300 border-amber-700',
        urgent: 'bg-red-900 text-red-300 border-red-700'
      }[urgency];
    } else {
      return {
        low: 'bg-teal-200 text-teal-800 border-teal-300 font-medium',
        medium: 'bg-purple-200 text-purple-800 border-purple-300 font-medium',
        high: 'bg-orange-200 text-orange-800 border-orange-300 font-medium',
        urgent: 'bg-red-300 text-red-900 border-red-400 font-bold'
      }[urgency];
    }
  };

  const dueDate = task.next_reminder ? new Date(task.next_reminder) : new Date(task.created_date);

  // "10:00 AM – 6:00 PM" when this task occupies a block of time, else null.
  const timeRange = formatTimeRange(task);

  const isEvent = task.classification === 'event';
  // An event that isn't happening: kept on the list, crossed out (see
  // cancelEventWithUndo). Only events get this status.
  const isCancelled = task.status === 'cancelled';
  const typeEmoji = task.classification === 'event' ? '📅' : task.classification === 'birthday' ? '🎂' : task.classification === 'payment' ? '💳' : null;

  const taskDate = dueDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: dueDate.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
  });

  const today = new Date();
  const isToday = dueDate.getFullYear() === today.getFullYear() &&
    dueDate.getMonth() === today.getMonth() &&
    dueDate.getDate() === today.getDate();

  const formatReminderInterval = (interval) => {
    const formats = {
      '10min': 'Every 10 min',
      '20min': 'Every 20 min',
      '30min': 'Every 30 min',
      '1hour': 'Every hour',
      '2hours': 'Every 2 hours',
      'daily': 'Daily',
      'every_other_day': 'Every other day',
      'once': 'Once'
    };
    return formats[interval] || interval;
  };

  const formatReminderTime = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const handleCompleteTask = () => {
    onComplete(task);
  };

  // Events only: it isn't happening. The row stays, crossed out here and on
  // the calendar, with Undo for a few seconds — the same as the details card.
  const handleCancelEvent = async () => {
    if (!isEvent || task.status !== 'active') return;
    if (onUpdateTask) onUpdateTask({ ...task, status: 'cancelled' });
    const ok = await cancelEventWithUndo(task);
    if (!ok && onRefreshTasks) onRefreshTasks();
  };

  // It's happening after all.
  const handleRestoreEvent = async () => {
    if (task.status !== 'cancelled') return;
    if (onUpdateTask) onUpdateTask({ ...task, status: 'active' });
    const ok = await restoreEvent(task);
    if (!ok && onRefreshTasks) onRefreshTasks();
  };

  const handleDeleteTask = async () => {
    if (await appConfirm(`Delete "${task.title}"?`, { okText: 'Delete', destructive: true })) {
      // Nothing is cancelled here any more: the page's delete handler gives a
      // five-second Undo, and the task's reminders are only cancelled once
      // that window has passed (see deleteTaskWithUndo). Cancelling first
      // would leave an undone task alive but silent.
      onDelete(task);
    }
  };

  const handleSaveTitle = async () => {
    if (!editedTitle.trim() || editedTitle === task.title) {
      setEditedTitle(task.title);
      setIsEditingTitle(false);
      return;
    }

    try {
      await onEditTitle(task.id, editedTitle.trim());
      setIsEditingTitle(false);
    } catch (error) {
      console.error("Error updating task title:", error);
      setEditedTitle(task.title);
      setIsEditingTitle(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSaveTitle();
    } else if (e.key === 'Escape') {
      setEditedTitle(task.title);
      setIsEditingTitle(false);
    }
  };

  const handleIntervalChange = async (newInterval) => {
    try {
      const now = new Date();
      let nextReminder = new Date();

      if (task.next_reminder) {
        nextReminder = new Date(task.next_reminder);
      } else {
        if (newInterval === 'once') {
          nextReminder.setTime(now.getTime() + (10 * 60 * 1000));
        }
      }

      if (newInterval !== 'once') {
        switch (newInterval) {
          case '10min':
            if (nextReminder < now) nextReminder = new Date(now.getTime() + 10 * 60 * 1000);
            break;
          case '20min':
            if (nextReminder < now) nextReminder = new Date(now.getTime() + 20 * 60 * 1000);
            break;
          case '30min':
            if (nextReminder < now) nextReminder = new Date(now.getTime() + 30 * 60 * 1000);
            break;
          case '1hour':
            if (nextReminder < now) nextReminder = new Date(now.getTime() + 60 * 60 * 1000);
            break;
          case '2hours':
            if (nextReminder < now) nextReminder = new Date(now.getTime() + 2 * 60 * 60 * 1000);
            break;
          case 'daily':
            if (nextReminder < now) {
              nextReminder.setDate(nextReminder.getDate() + 1);
            }
            break;
          case 'every_other_day':
            if (nextReminder < now) {
              nextReminder.setDate(nextReminder.getDate() + 2);
            }
            break;
        }
      } else {
        if (nextReminder < now) {
          nextReminder.setTime(now.getTime() + (10 * 60 * 1000));
        }
      }

      // Optimistic — update UI instantly
      if (onUpdateTask) onUpdateTask({ ...task, reminder_interval: newInterval, next_reminder: nextReminder.toISOString() });

      // Cancel + save in the background
      (async () => {
        try {
          if (task.onesignal_notification_ids && task.onesignal_notification_ids.length > 0) {
            const { base44 } = await import('@/api/base44Client');
            await base44.functions.invoke('cancelTaskNotifications', { taskId: task.id });
          }
          await Task.update(task.id, {
            reminder_interval: newInterval,
            next_reminder: nextReminder.toISOString()
          });
        } catch (error) {
          console.error("Error updating interval:", error);
          if (onRefreshTasks) onRefreshTasks();
        }
      })();
    } catch (error) {
      console.error("Error updating interval:", error);
    }
  };

  const handleReminderTimeChange = async (newTime) => {
    try {
      const [hours, minutes] = newTime.split(':');
      const nextReminder = new Date(task.next_reminder || new Date());
      nextReminder.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      await Task.update(task.id, {
        next_reminder: nextReminder.toISOString()
      });
      onRefreshTasks();
    } catch (error) {
      console.error("Error updating reminder time:", error);
    }
  };

  const handleUrgencyChange = async (newUrgency) => {
    if (onUpdateTask) onUpdateTask({ ...task, urgency: newUrgency });
    Task.update(task.id, { urgency: newUrgency }).catch(error => {
      console.error("Error updating urgency:", error);
      if (onRefreshTasks) onRefreshTasks();
    });
  };

  const handleEnergyChange = async (newEnergy) => {
    if (onUpdateTask) onUpdateTask({ ...task, energy_required: newEnergy });
    Task.update(task.id, { energy_required: newEnergy }).catch(error => {
      console.error("Error updating energy:", error);
      if (onRefreshTasks) onRefreshTasks();
    });
  };

  // Back Burner — silence/reactivate all notifications for this task. The
  // onTaskUpdate automation handles cancelling/rescheduling OneSignal pushes.
  const handleToggleSilenced = async () => {
    const newSilenced = !task.silenced;
    if (onUpdateTask) onUpdateTask({ ...task, silenced: newSilenced });
    // Parking it leaves a permanent mark, so finishing it later still counts
    // as a rescue on the Progress page.
    const patch = newSilenced ? { silenced: true, was_back_burnered: true } : { silenced: false };
    Task.update(task.id, patch)
      // The phone's full-screen alarms are its own copy: parking the task
      // takes them off, bringing it back puts them back — now, not whenever
      // Home is next opened.
      .then(() => import('../utils/widgetBridge').then((m) => m.refreshAlarms()))
      .catch(error => {
        console.error("Error toggling silenced:", error);
        if (onRefreshTasks) onRefreshTasks();
      });
  };

  const getCurrentReminderTime = (taskItem) => {
    if (!taskItem.next_reminder) return '';
    const date = new Date(taskItem.next_reminder);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const getCurrentReminderDate = (taskItem) => {
    if (!taskItem.next_reminder) return '';
    const date = new Date(taskItem.next_reminder);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // A repeating task's closed card says WHEN it repeats — "Daily at 10 AM",
  // "Mon, Wed at 6 PM" — as one pill, instead of a reminder interval ("Every
  // hour" is how it nags after the time, not when it's due) and a date pill.
  // The time is the one the person named (anchor_time). The section it sits
  // in already says which day. Same wording as the Home card.
  const isRepeating = !!task.recurrence_pattern && task.recurrence_pattern !== 'none';
  const isBirthday = task.classification === 'birthday' || !!task.birthday_person;
  const showRepeatPill = isRepeating && !isEvent && !isBirthday;
  const repeatWords = {
    daily: 'Daily', every_other_day: 'Every other day', weekdays: 'Weekdays', weekly: 'Weekly',
    every_other_week: 'Every other week', monthly: 'Monthly', yearly: 'Yearly',
  };
  // The weekdays a weekly task is on ("Sat, Sun"), '' when it has none.
  const repeatDayNames = Array.isArray(task.recurrence_days) && task.recurrence_days.length
    ? task.recurrence_days.map((n) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][n]).filter(Boolean).join(', ')
    : '';
  const repeatScheduleLabel = (() => {
    if (!isRepeating) return null;
    // "Daily", "Sat, Sun", "Monthly 2nd Tue" (utils/repeatTime.js: the one
    // copy of these words).
    const days = repeatShortLabel(task);
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(task.anchor_time || ''));
    if (!m) return days;
    const h = Number(m[1]);
    const time = `${h % 12 || 12}${m[2] === '00' ? '' : `:${m[2]}`} ${h < 12 ? 'AM' : 'PM'}`;
    // No "at": "Daily 9 PM" fits the chip; "Daily at 9…" got cut off (Anna, Oct 6 2026).
    return `${days} ${time}`;
  })();

  const formatReminderDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };

  // Multi-day events: show "Dec 3 – Dec 7" when end_date is set on a
  // different day than the start.
  const formatEventDateRange = () => {
    if (!task.next_reminder) return null;
    const startStr = formatReminderDate(task.next_reminder);
    if (!task.end_date) return startStr;
    if (new Date(task.next_reminder).toDateString() === new Date(task.end_date).toDateString()) return startStr;
    return `${startStr} – ${formatReminderDate(task.end_date)}`;
  };

  // Events: the pill IS the event date/time — from event_time, else due_date,
  // else next_reminder. Never a "due date", never an empty "add" prompt.
  const eventDateTimeLabel = (() => {
    if (!isEvent) return null;
    const at = task.event_time || task.due_date || task.next_reminder;
    if (!at) return null;
    const range = task.end_date && new Date(at).toDateString() !== new Date(task.end_date).toDateString()
      ? `${formatReminderDate(at)} – ${formatReminderDate(task.end_date)}`
      : formatReminderDate(at);
    return task.day_only_task ? `${range} • all day` : `${range} • ${formatReminderTime(at)}`;
  })();

  const shortInterval = (interval) => {
    const m = { '10min':'10m','20min':'20m','30min':'30m','1hour':'1h','2hours':'2h','4hours':'4h','daily':'Daily','every_other_day':'2 days','once':'Once' };
    return m[interval] || interval;
  };

  // Single collapsed-line date label: for one-time tasks the next_reminder IS
  // the date the user picked — it must win over a stale due_date.  For
  // recurring tasks the due_date (deadline) still takes priority.
  const collapsedDate = (() => {
    if (isEvent) {
      const at = task.event_time || task.due_date || task.next_reminder;
      if (!at) return null;
      const d = new Date(at);
      const evToday = d.toDateString() === today.toDateString();
      if (task.end_date && d.toDateString() !== new Date(task.end_date).toDateString()) {
        return { label: `${formatReminderDate(at)} – ${formatReminderDate(task.end_date)}`, overdue: false, isTodayLabel: false };
      }
      return { label: evToday ? 'Today' : formatReminderDate(at), overdue: false, isTodayLabel: evToday };
    }
    // A deadline ("by Friday", "sometime this week") is not the day the task
    // happens, so the chip says "By Oct 18", not "Oct 18 • all day", and says
    // Overdue once that day is gone (Anna, Oct 14 2026). The task itself sits
    // under Today from the day it was said (start_date, see taskSchedule).
    if (task.deadline_style === 'by' && task.due_date && !(task.recurrence_pattern && task.recurrence_pattern !== 'none')) {
      const overdue = isPastDue(task.due_date) && task.status !== 'completed';
      const dueToday = new Date(task.due_date).toDateString() === today.toDateString();
      return {
        label: overdue ? formatReminderDate(task.due_date) : dueToday ? 'Today' : `By ${formatReminderDate(task.due_date)}`,
        overdue,
        isTodayLabel: dueToday && !overdue,
      };
    }
    if (task.reminder_interval === 'once' && task.next_reminder) {
      // Multi-day events show the full span (e.g. "Dec 3 – Dec 7") on the
      // collapsed card instead of just the start date.
      if (task.end_date && new Date(task.next_reminder).toDateString() !== new Date(task.end_date).toDateString()) {
        return { label: formatEventDateRange(), overdue: false, isTodayLabel: false };
      }
      return { label: isToday ? 'Today' : formatReminderDate(task.next_reminder), overdue: false, isTodayLabel: isToday };
    }
    if (task.due_date) {
      const dd = new Date(task.due_date);
      // Late once their day is over, not at midnight (todayTasks.isPastDue).
      const overdue = isPastDue(task.due_date) && task.status !== 'completed';
      const dueToday = dd.toDateString() === today.toDateString();
      // A due date that lands on today reads "Today" (matching the next_reminder
      // path) so the badge is consistent across all tasks owed today.
      return {
        label: dueToday && !overdue ? 'Today' : formatReminderDate(task.due_date),
        overdue,
        isTodayLabel: dueToday && !overdue,
      };
    }
    if (task.next_reminder) {
      return { label: isToday ? 'Today' : formatReminderDate(task.next_reminder), overdue: false, isTodayLabel: isToday };
    }
    if (task.reminder_interval && task.reminder_interval !== 'once') {
      // A recurring task with no due date is owed today — show "Today" to
      // match sibling tasks in the Today list. The interval frequency itself
      // is still visible in the expanded card.
      return { label: 'Today', overdue: false, isTodayLabel: true };
    }
    return null;
  })();

  // opts.also: other fields saved in the same write as the time (the repeat
  // pill's editor saves the new repeat this way, so one edit is one save).
  // opts.notAPush: this isn't putting the task off, so it isn't counted as one
  // (a repeating task's time moved later is a new time, not a delay).
  const handleReminderDateChange = async (newDate, newTime, opts = {}) => {
    try {
      let nextReminder;

      if (newDate) {
        const [year, month, day] = newDate.split('-').map(n => parseInt(n, 10));
        const timeStr = newTime || (task.next_reminder ? getCurrentReminderTime(task) : '09:00');
        const [hours, minutes] = timeStr.split(':').map(n => parseInt(n, 10));
        nextReminder = new Date(year, month - 1, day, hours, minutes, 0, 0);
      } else if (newTime) {
        const existingDate = task.next_reminder ? new Date(task.next_reminder) : new Date();
        const [hours, minutes] = newTime.split(':').map(n => parseInt(n, 10));
        nextReminder = new Date(existingDate.getFullYear(), existingDate.getMonth(), existingDate.getDate(), hours, minutes, 0, 0);
      } else {
        return;
      }

      // A new task's first booking still on its way cancels itself now
      // instead of ringing the old time (notificationOwnership.js).
      noteTaskTimeChanged(task.id);

      const interval = task.reminder_interval;

      // A one-time task's date IS its deadline — moving it later is a push.
      if (interval === 'once' && !opts.notAPush) {
        checkDuePushEgg(task, task.next_reminder, nextReminder.toISOString());
      }

      // A time picked here is the task's time from now on (anchor_time — what
      // the repeat pill shows and where each new occurrence starts), and a task
      // with a time isn't all-day any more. An all-day task moved to another
      // day moves its due date with it (the day smart nudges plan around).
      const allDayMove = !newTime && !!task.day_only_task && !!newDate;
      // A date given to a task that only had a time: it gets that date as its
      // due date and becomes a deadline ("by") — see todayTasks.
      const styleFix = newDate ? firstDateMakesDeadline(task, nextReminder.toISOString()) : {};
      const firstDate = styleFix.deadline_style ? { ...styleFix, due_date: nextReminder.toISOString() } : {};
      const namedTime = {
        ...firstDate,
        // A time picked here is one they set themselves: it may go off inside
        // their quiet hours (time_stated, RULES.md §9 Q4).
        ...(newTime
          ? { anchor_time: newTime, time_stated: true, day_only_task: false, ...(task.day_only_task ? { due_date: nextReminder.toISOString() } : {}) }
          : allDayMove
            ? { due_date: new Date(nextReminder.getFullYear(), nextReminder.getMonth(), nextReminder.getDate(), 23, 59, 0, 0).toISOString() }
            : {}),
        ...(opts.also || {}),
      };
      // A task with no rhythm of its own that leaves here with a clock time is
      // filed as one with a time of its own ('once'), the way the repeat pill
      // below always has (commitRepeat). utils/ownTime.js, Dec 8 2026: a task
      // moved to tomorrow from this chip stayed unfiled, Smart Reminders was
      // shown "no date" for it, and it rang twice the same day.
      const ownTime = interval ? {} : ownTimeStamp(task, {
        dayOnly: !newTime && !!task.day_only_task,
        picked: !!newTime,
        styleAfter: namedTime.deadline_style || task.deadline_style,
      });
      Object.assign(namedTime, ownTime);
      // And a clock time picked for a repeating task is the time it rings
      // each round, so a "by" it still carried is dropped and its reminder at
      // that time is booked below (the same rule as Task Details).
      const after = { ...task, ...(opts.also || {}) };
      if (newTime && (!interval || interval === 'once')) {
        Object.assign(namedTime, routineStyle(after, {
          repeating: !!after.recurrence_pattern && after.recurrence_pattern !== 'none',
          rhythm: false,
          dayOnly: false,
        }));
      }

      // Optimistic — update UI instantly
      if (onUpdateTask) onUpdateTask({ ...task, next_reminder: nextReminder.toISOString(), ...namedTime });

      if (interval && interval !== 'once' && task.focus_mode_original_interval) {
        // In Focus Mode the session owns this task's pushes (its check-ins);
        // only the time is saved, and leaving Focus Mode puts the rhythm back.
        Task.update(task.id, {
          next_reminder: nextReminder.toISOString(),
          ...namedTime,
        }).catch(error => {
          console.error("Error updating reminder date/time:", error);
          if (onRefreshTasks) onRefreshTasks();
        });
      } else if (interval && interval !== 'once') {
        // Recurring task: cancel and rebook here, the same way the details
        // card does. The server does NOT do it — onTaskUpdate ignores
        // next_reminder edits (the pings move it every hour) and only
        // re-books on a title, interval or due-date change — so the pushes
        // already booked kept going off at the old time.
        (async () => {
          try {
            // Including any the server booked that this copy doesn't know about yet.
            const { bookedIdsForTask } = await import('../utils/reminderScheduler');
            const oldIds = await bookedIdsForTask(task);
            if (oldIds.length > 0) {
              const { cancelScheduledReminder } = await import('../utils/reminderScheduler');
              await cancelScheduledReminder(oldIds).catch(e => console.error("Cancel failed:", e));
            }

            const { INTERVAL_MS } = await import('../utils/taskSchedule');
            const ms = INTERVAL_MS[interval];
            // A time already gone by starts the pings one interval from now
            // (same rule as the details card).
            const startAt = !ms || nextReminder.getTime() > Date.now() + 2 * 60 * 1000
              ? nextReminder
              : new Date(Date.now() + ms);

            let notificationIds = [];
            let lastScheduledUntil = null;
            if (ms) {
              const { base44 } = await import('@/api/base44Client');
              const currentUser = await base44.auth.me();
              const { scheduleRecurringReminders } = await import('../utils/reminderScheduler');
              const { getReminderCopy } = await import('../utils/reminderCopy');
              const booked = await scheduleRecurringReminders({
                email: currentUser.email,
                ...getReminderCopy(task, startAt),
                startTime: startAt.toISOString(),
                intervalMs: ms,
                count: 10,
                taskId: task.id,
                task: { ...task, next_reminder: startAt.toISOString(), ...namedTime },
                data: { screen: "/TaskNotification", taskId: task.id, urgency: task.urgency, type: 'task_reminder' },
                buttons: [{ id: "snooze_15", text: "Snooze 15 min" }, { id: "snooze_60", text: "Snooze 1 hour" }, { id: "complete", text: "✅ Done" }]
              });
              notificationIds = booked.notificationIds || [];
              lastScheduledUntil = booked.lastScheduledUntil || null;
            }

            // An empty list with no last_scheduled_until tells the refill cron
            // to book a fresh run, so a failed booking isn't silent for good.
            await Task.update(task.id, {
              next_reminder: startAt.toISOString(),
              ...namedTime,
              onesignal_notification_ids: notificationIds,
              last_scheduled_until: lastScheduledUntil,
            });
            import('../utils/widgetBridge').then((m) => m.refreshAlarms()).catch(() => {});
          } catch (error) {
            console.error("Error updating reminder date/time:", error);
            if (onRefreshTasks) onRefreshTasks();
          }
        })();
      } else {
        // One-time task: backend automation skips these, so frontend must cancel + reschedule.
        // Fire in the background — UI already updated optimistically.
        (async () => {
          try {
            // The new date and time are saved FIRST. They used to be saved
            // last, after the slow reminder booking, so leaving the app part
            // way lost the edit while the new reminders still went out (Anna,
            // Oct 12 2026: Bike Night kept its old 9 AM and all-day after she
            // set 6 PM, but got 6 PM reminders).
            await Task.update(task.id, { next_reminder: nextReminder.toISOString(), ...namedTime });
            // Including any the server booked that this copy doesn't know about
            // yet (Tricia, Oct 28 2026: a new task moved a minute after adding it).
            const { bookedIdsForTask } = await import('../utils/reminderScheduler');
            const oldIds = await bookedIdsForTask(task);
            if (oldIds.length > 0) {
              const { cancelScheduledReminder } = await import('../utils/reminderScheduler');
              await cancelScheduledReminder(oldIds).catch(e => console.error("Cancel failed:", e));
            }

            const { base44 } = await import('@/api/base44Client');
            const currentUser = await base44.auth.me();

            const { scheduleMultiReminders } = await import('../utils/multiReminderScheduler');
            const multiIds = await scheduleMultiReminders({
              email: currentUser.email,
              title: task.title,
              scheduledDateISO: nextReminder.toISOString(),
              taskId: task.id,
              urgency: task.urgency,
              dayOnly: !newTime && !!task.day_only_task,
              timeStated: !!newTime || task.time_stated === true,
            });

            let notificationIds = [];
            if (multiIds) {
              notificationIds = multiIds;
            } else {
              // A time that is already past, or under two minutes away, can't be
              // booked as a push (schedulePush refuses it). The user's date still
              // stands — the overdue system takes it from there — so a refused
              // booking must not undo the edit.
              try {
                const { scheduleReminder } = await import('../utils/reminderScheduler');
                const { getReminderCopy } = await import('../utils/reminderCopy');
                const notificationId = await scheduleReminder({
                  email: currentUser.email,
                  ...getReminderCopy(task, nextReminder),
                  sendAtISO: nextReminder.toISOString(),
                  taskId: task.id,
                  exact: !!newTime || task.time_stated === true,
                  data: { screen: "/TaskNotification", taskId: task.id, urgency: task.urgency, type: 'task_reminder' },
                  buttons: [{ id: "snooze_15", text: "Snooze 15 min" }, { id: "snooze_60", text: "Snooze 1 hour" }, { id: "complete", text: "✅ Done" }]
                });
                if (notificationId) notificationIds = [notificationId];
              } catch (bookErr) {
                console.warn("Reminder not booked for the new time (kept the date anyway):", bookErr?.message || bookErr);
              }
            }

            await Task.update(task.id, {
              next_reminder: nextReminder.toISOString(),
              ...namedTime,
              onesignal_notification_ids: notificationIds,
              reminder_schedule: multiIds ? undefined : null,
            });
            // The phone's alarms move with the pushes.
            import('../utils/widgetBridge').then((m) => m.refreshAlarms()).catch(() => {});
          } catch (error) {
            console.error("Error updating reminder date/time:", error);
            if (onRefreshTasks) onRefreshTasks();
          }
        })();
      }
    } catch (error) {
      console.error("Error updating reminder date/time:", error);
    }
  };

  // Timed blocks: let the user say when a task/event FINISHES, so the pill can
  // read "10:00 AM – 6:00 PM". Clearing it returns the card to a single time.
  const handleEndTimeChange = async (newTime) => {
    try {
      let endTimeISO = null;
      if (newTime) {
        const anchor = new Date(task.event_time || task.next_reminder || task.due_date || new Date());
        const [hours, minutes] = newTime.split(':').map(n => parseInt(n, 10));
        endTimeISO = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate(), hours, minutes, 0, 0).toISOString();
      }
      if (onUpdateTask) onUpdateTask({ ...task, end_time: endTimeISO });
      Task.update(task.id, { end_time: endTimeISO }).catch(error => {
        console.error("Error updating end time:", error);
        if (onRefreshTasks) onRefreshTasks();
      });
    } catch (error) {
      console.error("Error updating end time:", error);
    }
  };

  // Multi-day events: let the user set / clear the last day of the span.
  const handleEndDateChange = async (newDate) => {
    try {
      let endDateISO = null;
      if (newDate) {
        const [y, m, d] = newDate.split('-').map(n => parseInt(n, 10));
        endDateISO = new Date(y, m - 1, d, 9, 0, 0, 0).toISOString();
      }
      if (onUpdateTask) onUpdateTask({ ...task, end_date: endDateISO });
      Task.update(task.id, { end_date: endDateISO }).catch(error => {
        console.error("Error updating end date:", error);
        if (onRefreshTasks) onRefreshTasks();
      });
    } catch (error) {
      console.error("Error updating end date:", error);
    }
  };

  // An event's own date and time (event_time). Its lead-time reminders are
  // booked from that moment, so the old ones come down and a fresh set goes
  // up from the new one — the same as the details card does — and the
  // phone's alarm moves with it. Its due date (the day it sits under on the
  // list and the calendar) moves too.
  const handleEventDateTimeChange = async (newDate, newTime) => {
    try {
      const [y, mo, d] = String(newDate).split('-').map((n) => parseInt(n, 10));
      const src = task.event_time || task.due_date || task.next_reminder;
      const old = src ? new Date(src) : new Date();
      const [h, mi] = newTime
        ? String(newTime).split(':').map((n) => parseInt(n, 10))
        : [old.getHours(), old.getMinutes()];
      const at = new Date(y, mo - 1, d, h, mi, 0, 0);
      if (isNaN(at.getTime())) return;
      const iso = at.toISOString();
      const updates = {
        event_time: iso,
        next_reminder: iso,
        // A time picked here is one they set (RULES.md §9 Q4), and an event
        // with a time isn't all-day any more; a date-only move keeps whatever
        // the old time was.
        ...(newTime ? { time_stated: true, day_only_task: false } : {}),
        ...(task.due_date ? { due_date: iso } : {}),
        onesignal_notification_ids: [],
        reminder_schedule: [],
      };
      if (onUpdateTask) onUpdateTask({ ...task, ...updates });
      const oldIds = Array.from(new Set([
        ...(task.onesignal_notification_ids || []),
        ...(task.reminder_schedule || []).map((r) => r.notification_id),
      ])).filter((id) => id && !String(id).startsWith('planned_'));
      if (oldIds.length > 0) {
        const { cancelScheduledReminder } = await import('../utils/reminderScheduler');
        await cancelScheduledReminder(oldIds).catch((e) => console.error("Cancel failed:", e));
      }
      await Task.update(task.id, updates);
      const { base44 } = await import('@/api/base44Client');
      const currentUser = await base44.auth.me();
      const { scheduleMultiReminders } = await import('../utils/multiReminderScheduler');
      const multiIds = await scheduleMultiReminders({
        email: currentUser.email,
        title: task.title,
        scheduledDateISO: iso,
        taskId: task.id,
        urgency: task.urgency,
        classification: 'event',
        timeStated: !!newTime || task.time_stated === true,
      });
      if (multiIds && multiIds.length > 0) {
        await Task.update(task.id, { onesignal_notification_ids: multiIds });
      }
      import('../utils/widgetBridge').then((m) => m.refreshAlarms()).catch(() => {});
      if (onRefreshTasks) onRefreshTasks();
    } catch (error) {
      console.error("Error moving the event:", error);
      if (onRefreshTasks) onRefreshTasks();
    }
  };

  const handleDueDateChange = async (newDate) => {
    try {
      let dueDateValue = null;
      if (newDate) {
        const [year, month, day] = newDate.split('-').map(n => parseInt(n, 10));
        const existing = task.due_date ? new Date(task.due_date) : null;
        const hours = existing ? existing.getHours() : 17;
        const minutes = existing ? existing.getMinutes() : 0;
        dueDateValue = new Date(year, month - 1, day, hours, minutes, 0, 0).toISOString();
      }
      checkDuePushEgg(task, task.due_date, dueDateValue);
      // A first date makes the task a deadline ("by") — see todayTasks.
      const updates = { due_date: dueDateValue, ...firstDateMakesDeadline(task, dueDateValue) };
      if (onUpdateTask) onUpdateTask({ ...task, ...updates });
      Task.update(task.id, updates).catch(error => {
        console.error("Error updating due date:", error);
        if (onRefreshTasks) onRefreshTasks();
      });
    } catch (error) {
      console.error("Error updating due date:", error);
    }
  };

  const handleStartDateChange = async (newDate) => {
    try {
      let startDateValue = null;
      if (newDate) {
        const [year, month, day] = newDate.split('-').map(n => parseInt(n, 10));
        startDateValue = new Date(year, month - 1, day, 9, 0, 0, 0).toISOString();
      }
      if (onUpdateTask) onUpdateTask({ ...task, start_date: startDateValue });
      Task.update(task.id, { start_date: startDateValue }).catch(error => {
        console.error("Error updating start date:", error);
        if (onRefreshTasks) onRefreshTasks();
      });
    } catch (error) {
      console.error("Error updating start date:", error);
    }
  };

  // "In Progress" badge: shown when start_date has arrived but due_date
  // hasn't passed yet (or there's no due_date).
  const isInProgress = (() => {
    if (!task.start_date || task.status === 'completed') return false;
    // A deadline's window ("by Friday", on Today until then) is not them
    // having started on it — no badge for that.
    if (task.deadline_style === 'by' && !(task.reminder_interval && task.reminder_interval !== 'once')) return false;
    if (new Date(task.start_date) > new Date()) return false;
    if (task.due_date && new Date(task.due_date) < new Date()) return false;
    return true;
  })();

  // Which date the closed card's chip stands for, so tapping it edits THAT
  // (an event's own time, a birthday, a one-time task's reminder, a "by"
  // deadline) and not some other field. A repeating task with no date shows
  // "Today" as a placeholder — nothing to edit there.
  const chipDateKind = (() => {
    if (isEvent) return (task.event_time || task.due_date || task.next_reminder) ? 'event' : null;
    if (isBirthday) return task.next_reminder ? 'birthday' : null;
    if (task.reminder_interval === 'once' && task.next_reminder) return 'reminder';
    if (task.due_date) return 'due';
    if (task.next_reminder) return 'reminder';
    return null;
  })();
  const chipSourceISO = chipDateKind === 'event'
    ? (task.event_time || task.due_date || task.next_reminder)
    : chipDateKind === 'due' ? task.due_date : task.next_reminder;
  const chipHasTime = chipDateKind === 'birthday'
    || ((chipDateKind === 'event' || chipDateKind === 'reminder') && !task.day_only_task);
  const chipDateLabel = chipDateKind === 'event' ? 'Event date'
    : chipDateKind === 'birthday' ? 'Birthday'
      : chipDateKind === 'due' ? 'Due date' : 'Date';
  const dateValueOf = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const timeValueOf = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  // Saves once, when the chip's editor closes (same reason as commitDateTime).
  const commitChipDate = () => {
    if (!chipDateKind) return;
    const newDate = chipDateRef.current?.value || '';
    const newTime = chipHasTime ? (chipTimeRef.current?.value || '') : '';
    if (!newDate && !newTime) return;
    const oldDate = dateValueOf(chipSourceISO);
    const oldTime = timeValueOf(chipSourceISO);
    const date = newDate || oldDate;
    const time = newTime || oldTime;
    if (date === oldDate && (!chipHasTime || time === oldTime)) return;
    if (chipDateKind === 'event') { handleEventDateTimeChange(date, chipHasTime ? time : null); return; }
    if (chipDateKind === 'birthday') { handleBirthdayDateTimeChange(date, time); return; }
    if (chipDateKind === 'due') { handleDueDateChange(date); return; }
    handleReminderDateChange(date, chipHasTime && time !== oldTime ? time : null);
  };

  // The open card's repeat pill, tapped (Anna, Nov 13 2026, with "Daily 10 PM"
  // open on the Tasks page: "I want to be able to click daily at 10 pm to
  // change it from here"). Until then the pill was plain text and the repeat
  // could only be changed in Task Details. The editor holds the two things
  // the pill says: how often, and the time.
  //  - How often: the same choices Task Details offers, plus whatever the task
  //    has now if it's one of the others (every other week). Only the repeat
  //    is saved: this occurrence keeps its day, its reminder and anything they
  //    added; the new repeat decides when the NEXT copy comes. "Doesn't
  //    repeat" turns it off, as in Task Details (the same task, nothing else
  //    changed).
  //  - The time, for a task with a clock time of its own (not an all-day task
  //    or a "by" deadline, whose next_reminder isn't its time): saved the way
  //    the closed card's date chip saves a time (handleReminderDateChange:
  //    anchor_time, the reminder booked again at the new time, the phone's
  //    alarm moved), on the day this occurrence is already on.
  // Saves once, when the editor closes (same reason as commitDateTime).
  const repeatChoices = (() => {
    const list = [
      { value: 'daily', label: repeatWords.daily },
      { value: 'every_other_day', label: repeatWords.every_other_day },
      { value: 'weekdays', label: 'Weekdays (Mon–Fri)' },
      { value: 'weekly', label: repeatDayNames ? `Weekly (${repeatDayNames})` : repeatWords.weekly },
      // Monthly: which day is said in the sentence under the list ("the 2nd
      // Tuesday of every month", MonthlyRuleFields).
      { value: 'monthly', label: repeatWords.monthly },
      { value: 'yearly', label: repeatWords.yearly },
    ];
    if (isRepeating && !list.some((o) => o.value === task.recurrence_pattern)) {
      list.push({ value: task.recurrence_pattern, label: repeatWords[task.recurrence_pattern] || String(task.recurrence_pattern).replace(/_/g, ' ') });
    }
    list.push({ value: 'none', label: "Doesn't repeat" });
    return list;
  })();
  // Time is offered on every repeating task except a "by" deadline (that
  // time is the deadline's own, set in Task Details). A task with no time yet
  // gets an empty field to ADD one (Anna, Nov 14 2026, on a daily task whose
  // popup showed Repeats alone: "The option to add a time needs to be in the
  // pop-up in my screenshot. I shouldn't have to open the task details just
  // to add a time"). Until then it was offered only when a time was already
  // set.
  const repeatHasTime = showRepeatPill && task.deadline_style !== 'by';
  // What the pill shows: the time they named (anchor_time), else the
  // reminder's; nothing for an all-day task (its 9 AM is only an anchor).
  const repeatTimeValue = (() => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(task.anchor_time || ''));
    if (m) return `${m[1].padStart(2, '0')}:${m[2]}`;
    return task.day_only_task ? '' : timeValueOf(task.next_reminder);
  })();
  // The day a time set here lands on is worked out in one place for this pill
  // and for Task Details (utils/repeatTime.js, dayForRepeatTime): the day the
  // task is already on, or for a task with no day the next time that clock
  // time comes round on a day the repeat allows.
  const commitRepeat = () => {
    if (!showRepeatPill) return;
    const pattern = repeatPick || repeatSelectRef.current?.value || task.recurrence_pattern || '';
    const newTime = repeatHasTime ? (repeatTimeRef.current?.value || '') : '';
    // The repeat as one value ('daily', 'monthly:2TU', 'monthly:D15'); a change
    // saves every repeat field together (repeatFieldsOf).
    const picked = pattern === 'monthly' ? monthlyRuleValue(repeatRule) : pattern;
    const patternChanged = !!picked && picked !== repeatValueOf(task);
    const timeChanged = !!newTime && newTime !== repeatTimeValue;
    if (!patternChanged && !timeChanged) return;
    const also = patternChanged ? repeatFieldsOf(picked) : {};
    // A monthly rule names its day ("the 2nd Tuesday", "the 15th day"): the
    // task moves to the next such day, unless the day it is on already fits.
    const ownDay = task.day_only_task ? dateValueOf(task.due_date || task.next_reminder) : dateValueOf(task.next_reminder || task.due_date);
    const ruleDay = patternChanged && pattern === 'monthly' && repeatRule
      ? dayForMonthlyRule(task, repeatRule, newTime || repeatTimeValue)
      : null;
    const moveTo = ruleDay && ruleDay !== ownDay ? ruleDay : null;
    if (moveTo && !timeChanged && !ownDay) {
      // No day and no time yet: it becomes an all-day task on that day (9 AM
      // is only where it sorts; nothing is booked for an all-day task).
      const [y, m, d] = moveTo.split('-').map((n) => parseInt(n, 10));
      const fields = {
        ...also,
        day_only_task: true,
        next_reminder: new Date(y, m - 1, d, 9, 0, 0, 0).toISOString(),
        due_date: new Date(y, m - 1, d, 23, 59, 0, 0).toISOString(),
        ...(task.reminder_interval ? {} : { reminder_interval: 'once' }),
      };
      if (onUpdateTask) onUpdateTask({ ...task, ...fields });
      Task.update(task.id, fields).catch((error) => {
        console.error("Error updating the repeat:", error);
        if (onRefreshTasks) onRefreshTasks();
      });
      return;
    }
    if (timeChanged || moveTo) {
      // A task with no rhythm of its own becomes one with a time of its own
      // ('once': what every reminder at a set time is filed as, and what the
      // phone's alarm looks for).
      if (timeChanged && !task.reminder_interval) also.reminder_interval = 'once';
      // A deadline with its own clock time moves to the new day with it.
      if (moveTo && task.due_date && !task.day_only_task) {
        const [y, m, d] = moveTo.split('-').map((n) => parseInt(n, 10));
        const old = new Date(task.due_date);
        if (!isNaN(old.getTime())) also.due_date = new Date(y, m - 1, d, old.getHours(), old.getMinutes(), 0, 0).toISOString();
      }
      handleReminderDateChange(moveTo || dayForRepeatTime({ ...task, ...also }, newTime), timeChanged ? newTime : null, { also, notAPush: true });
      return;
    }
    if (onUpdateTask) onUpdateTask({ ...task, ...also });
    Task.update(task.id, also).catch((error) => {
      console.error("Error updating the repeat:", error);
      if (onRefreshTasks) onRefreshTasks();
    });
  };
  // The chip shrinks (and ellipsizes) before anything else does: on a narrow
  // phone a multi-day date plus a status pill used to squeeze the title to
  // nothing and push the expand arrow off the card (Anna, Oct 3 2026).
  const chipClass = `min-w-0 shrink truncate text-xs px-2 py-1 rounded border whitespace-nowrap ${
    collapsedDate?.overdue
      ? 'border-red-700 bg-red-600 text-white font-semibold'
      : collapsedDate?.isTodayLabel
        ? theme === 'dark' ? 'border-green-700 bg-green-900/30 text-green-400' : 'border-green-300 bg-green-50 text-green-700'
        : theme === 'dark' ? 'border-gray-700 bg-gray-800 text-gray-300' : 'border-gray-200 bg-gray-50 text-gray-600'
  }`;
  // A repeating task's collapsed chip is the repeat circle and the day it's
  // next due ("Nov 1"), plus the time they set when it has one ("Today 9 PM"),
  // so two daily doses with the same title don't read as duplicates (Anna,
  // Oct 2 2026). Until Oct 22 2026 it said how often it repeats ("Monthly");
  // Anna: "put the date and the circle instead". The open card still says how
  // often. Overdue still wins: that's the signal that matters.
  const repeatDateLabel = (() => {
    if (!task.due_date) return collapsedDate?.label || '';
    const d = new Date(task.due_date);
    return d.toDateString() === today.toDateString() ? 'Today' : formatReminderDate(task.due_date);
  })();
  const repeatTimeLabel = (() => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(task.anchor_time || ''));
    if (!m) return '';
    const h = Number(m[1]);
    return `${h % 12 || 12}${m[2] === '00' ? '' : `:${m[2]}`} ${h < 12 ? 'AM' : 'PM'}`;
  })();
  const chipRepeats = !!(collapsedDate && showRepeatPill && !collapsedDate.overdue && repeatDateLabel);
  const chipText = collapsedDate
    ? chipRepeats
      ? `${repeatDateLabel}${repeatTimeLabel ? ` ${repeatTimeLabel}` : ''}`
      : `${collapsedDate.overdue ? `Overdue · ${collapsedDate.label}` : collapsedDate.label}${timeRange ? ` · ${timeRange}` : ''}`
    : '';
  const chipIcon = chipRepeats ? <RefreshCw className="w-3 h-3 inline-block mr-1 -mt-0.5" /> : null;

  return (
    <Card
      className={`relative overflow-hidden border transition-all duration-200 hover:shadow-lg ${
        isSeasonalTheme() ? `${specialMode}-card` :
        (task.birthday_person || task.classification === 'birthday')
          ? theme === 'dark'
            ? 'bg-pink-950/40 border-pink-800'
            : 'bg-gradient-to-r from-pink-50 to-amber-50 border-pink-300'
        : theme === 'minimalist'
          ? 'bg-white border-gray-200 hover:border-gray-300'
          : theme === 'dark'
            ? 'bg-gray-800 border-gray-700 hover:border-gray-600'
            : 'bg-gradient-to-br from-white to-purple-50 border-purple-200 hover:border-purple-300'
      }`}
    >
      <CardContent className="p-2 sm:p-3">
        {/* Compact single-line row: complete · date · title · priority · expand */}
        <div className="flex items-center gap-2 min-w-0">
          {isCancelled ? (
            <button
              onClick={handleRestoreEvent}
              className={`flex-shrink-0 ${theme === 'dark' ? 'text-amber-400 hover:text-amber-300' : 'text-amber-600 hover:text-amber-700'}`}
              aria-label="Put the event back on"
              title="It's happening after all"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          ) : task.status === 'completed' ? (
            <button
              onClick={() => onUncomplete && onUncomplete(task, 'task_card')}
              className={`flex-shrink-0 ${theme === 'dark' ? 'text-green-400 hover:text-green-300' : 'text-green-600 hover:text-green-700'}`}
              aria-label="Mark as active"
            >
              <CheckCircle2 className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleCompleteTask}
              className={`flex-shrink-0 ${theme === 'dark' ? 'text-gray-500 hover:text-green-400' : 'text-gray-300 hover:text-green-600'}`}
              aria-label="Mark task complete"
            >
              <Circle className="w-5 h-5" />
            </button>
          )}

          {/* Back-burnered tasks show the title only — no date, status, or
              priority pills. They're parked, so the row stays quiet. */}
          {collapsedDate && !task.silenced && (
            chipDateKind && task.status === 'active' ? (
              // Tap the date to change it, right here.
              <Popover open={chipDateOpen} onOpenChange={(o) => { setChipDateOpen(o); if (!o) commitChipDate(); }}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className={`${chipClass} cursor-pointer hover:opacity-80 transition-opacity`}
                    aria-label="Change the date"
                    title="Change the date"
                  >
                    {chipIcon}{chipText}
                  </button>
                </PopoverTrigger>
                <PopoverContent noClose className={`w-64 p-3 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                  <div className="space-y-3">
                    <div>
                      <label className={`text-sm font-medium block mb-1 ${theme === 'dark' ? 'text-gray-200' : ''}`}>{chipDateLabel}</label>
                      <input
                        type="date"
                        ref={chipDateRef}
                        defaultValue={dateValueOf(chipSourceISO)}
                        className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                      />
                    </div>
                    {chipHasTime && (
                      <div>
                        <label className={`text-sm font-medium block mb-1 ${theme === 'dark' ? 'text-gray-200' : ''}`}>Time</label>
                        <input
                          type="time"
                          ref={chipTimeRef}
                          defaultValue={timeValueOf(chipSourceISO)}
                          className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                        />
                      </div>
                    )}
                    <Button size="sm" className="w-full" onClick={(e) => { e.stopPropagation(); setChipDateOpen(false); commitChipDate(); }}>
                      Done
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            ) : (
              <span className={chipClass}>{chipIcon}{chipText}</span>
            )
          )}

          {isCancelled && (
            <span className={`flex-shrink-0 text-xs px-2 py-1 rounded border whitespace-nowrap ${
              theme === 'dark' ? 'border-amber-700 bg-amber-900/30 text-amber-300' : 'border-amber-300 bg-amber-50 text-amber-700'
            }`}>
              Cancelled
            </span>
          )}

          {isInProgress && !task.silenced && (
            <span className={`shrink min-w-0 text-xs px-2 py-1 rounded border flex items-center gap-1 ${
              theme === 'dark'
                ? 'border-blue-700 bg-blue-900/30 text-blue-300'
                : 'border-blue-300 bg-blue-50 text-blue-700'
            }`}>
              <PlayCircle className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">In Progress</span>
            </span>
          )}

          <h3
            className={`flex-1 min-w-[4.5rem] ${expanded ? '' : 'line-clamp-2'} break-words text-sm font-medium leading-snug ${
              task.status === 'completed' || isCancelled ? 'line-through opacity-60' : ''
            } ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}
            onClick={() => setExpanded(v => !v)}
          >
            {typeEmoji && <span className="mr-1">{typeEmoji}</span>}{task.life_area === 'work' && <span className="mr-1">💼</span>}{task.title}
          </h3>

          {/* The custom tag, just left of the priority (see TagPill). */}
          {!task.silenced && !isCancelled && (
            <TagPill task={task} theme={theme} onUpdateTask={onUpdateTask} onRefreshTasks={onRefreshTasks} />
          )}

          <TimeItButton task={task} theme={theme} steps={subtasks} />
          <RecordNotesButton task={task} theme={theme} compact />

          {/* The priority pill is the picker, right on the collapsed card
              (Anna, Oct 27 2026: "change the priority by just clicking on
              it"); it used to need the card opened first. */}
          {!task.silenced && !isCancelled && (
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`Priority: ${task.urgency}. Tap to change it`}
                  title="Change the priority"
                  className={`flex-shrink-0 text-xs px-2 py-1 rounded border whitespace-nowrap cursor-pointer hover:opacity-80 transition-opacity ${getUrgencyColor(task.urgency)}`}
                >
                  {task.urgency === 'medium' ? 'med' : task.urgency}
                </button>
              </PopoverTrigger>
              <PopoverContent className={`w-40 p-2 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                <div className="space-y-1">
                  {[['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['urgent', 'Urgent']].map(([v, label]) => (
                    <PopoverClose asChild key={v}>
                      <button
                        type="button"
                        onClick={() => handleUrgencyChange(v)}
                        className={`w-full text-left px-3 py-2 text-sm rounded ${task.urgency === v ? 'font-semibold' : ''} ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}
                      >
                        {label}
                      </button>
                    </PopoverClose>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          )}


          <button
            onClick={() => setExpanded(v => !v)}
            className={`flex-shrink-0 p-1 rounded transition-colors ${
              theme === 'dark' ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
            }`}
            aria-label="Expand task"
          >
            {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* A several-steps job offers its break-down right here, without
            opening the card (opened, the same button is in the card). */}
        {!expanded && (
          <BreakItDownOffer task={task} theme={theme} subtaskCount={subtaskCount || 0} onRefreshTasks={onRefreshTasks} />
        )}
        {/* An event's saved prep note, in plain sight on the collapsed row
            (every reminder repeats it; base44/shared/prepNote.ts). */}
        {!expanded && isEvent && String(task.prep_note || '').trim() && !isCancelled && (
          <p className={`mt-1.5 flex items-start gap-1.5 text-xs leading-snug ${theme === 'dark' ? 'text-amber-300' : 'text-amber-800'}`}>
            <ClipboardList className="w-3.5 h-3.5 flex-shrink-0 mt-px" />
            <span className="break-words"><span className="font-semibold">Prep:</span> {task.prep_note}</span>
          </p>
        )}
        {/* One offer line at a time on an event's row, never two: an
            appointment with nothing noted to get ready first asks for its
            prep note (PrepOffer); otherwise an upcoming event with no
            address, on an account with a home circle, gets "Add the address
            and I'll time when to leave" (the drive-timed reminder needs a
            place). The address line comes back once the prep is answered
            or hidden. */}
        {/* A task that IS sending someone a text (texts_someone): while
            nothing is typed its row offers "Type the text now so it's ready
            to send" (TextOffer, in the one offer spot below); once the words
            are typed the row says it's ready and sends it in one tap. */}
        {!expanded && <TextReadyLine task={task} theme={theme} />}
        {/* The same for a task that IS making a phone call (calls_someone):
            "Add the number now so it's one tap to call" in the one offer
            spot (CallOffer); once a number is saved the row calls it in one
            tap (CallReadyLine). */}
        {!expanded && <CallReadyLine task={task} theme={theme} />}
        {!expanded && (
          prepOfferWanted(task)
            ? <PrepOffer task={task} theme={theme} onRefreshTasks={onRefreshTasks} />
            : textOfferWanted(task)
              ? <TextOffer task={task} theme={theme} onRefreshTasks={onRefreshTasks} />
              : callOfferWanted(task)
                ? <CallOffer task={task} theme={theme} onRefreshTasks={onRefreshTasks} />
                : <AddAddressOffer task={task} theme={theme} onRefreshTasks={onRefreshTasks} />
        )}

        {/* Expanded section: all other info + inline editing */}
        {expanded && (
          <div className={`mt-3 pt-3 border-t space-y-3 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'}`}>
            {/* The open card used to say the title a second time here, with
                the rename pencil beside it. The row above now shows the whole
                title while the card is open (it stops at two lines only when
                closed), and renaming is the "Rename" pill in the row of pills
                below (Nov 14 2026). */}
            {isEditingTitle && (
              <Input
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={handleKeyDown}
                autoFocus
              />
            )}

            {task.description && (
              <p className={`text-sm break-words whitespace-pre-wrap ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {task.description}
              </p>
            )}

            {/* What to get ready before an appointment, editable on the open
                card; saving re-words every reminder still ahead (pushes and
                alarms) to end with it. Shown for an appointment the parser
                flagged (prep_worthy) or any event that already has a note. */}
            {isEvent && task.status === 'active' && !isCancelled && (task.prep_worthy === true || String(task.prep_note || '').trim()) && (
              <PrepNoteBox task={task} theme={theme} compact onSaved={() => { if (onRefreshTasks) onRefreshTasks(); }} />
            )}

            {/* The text for a text-someone task, typed ahead of time and
                editable here; Send opens the texting app with it filled in
                (TextAheadBox). */}
            {task.texts_someone === true && task.status === 'active' && !task.parent_task_id && (
              <TextAheadBox task={task} theme={theme} compact showSend onSaved={() => { if (onRefreshTasks) onRefreshTasks(); }} />
            )}

            {/* The number for a call-someone task, saved ahead of time and
                editable here; Call hands it to the phone's dialer (CallBox). */}
            {task.calls_someone === true && task.status === 'active' && !task.parent_task_id && (
              <CallBox task={task} theme={theme} showCall onSaved={() => { if (onRefreshTasks) onRefreshTasks(); }} />
            )}

            {/* Badges / inline editors */}
            <div className="flex flex-wrap items-center gap-2">
              {!isEditingTitle && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setIsEditingTitle(true); }}
                  aria-label="Edit task title"
                  className={`flex items-center gap-1 border px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                    theme === 'dark' ? 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600' : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Pencil className="w-3 h-3" />
                  Rename
                </button>
              )}
              {/* The priority is the pill on the row above, which is also its
                  picker. It is only repeated here when the row has none: a
                  task on the Back Burner or a cancelled event. */}
              {(task.silenced || isCancelled) && (
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className={`${getUrgencyColor(task.urgency)} border px-2 py-1 rounded text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity`}>
                    {task.urgency === 'medium' ? 'med' : task.urgency}
                  </button>
                </PopoverTrigger>
                <PopoverContent className={`w-48 p-2 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                  <div className="space-y-1">
                    <PopoverClose asChild><button onClick={() => handleUrgencyChange('low')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Low</button></PopoverClose>
                    <PopoverClose asChild><button onClick={() => handleUrgencyChange('medium')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Medium</button></PopoverClose>
                    <PopoverClose asChild><button onClick={() => handleUrgencyChange('high')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>High</button></PopoverClose>
                    <PopoverClose asChild><button onClick={() => handleUrgencyChange('urgent')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Urgent</button></PopoverClose>
                  </div>
                </PopoverContent>
              </Popover>
              )}

              {!isEvent && task.classification !== 'birthday' && !task.birthday_person && (
                <LifeAreaPill task={task} theme={theme} onUpdateTask={onUpdateTask} />
              )}

              {task.energy_required && (
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className={`flex items-center gap-1 border px-2 py-1 rounded text-xs cursor-pointer hover:bg-gray-50 transition-colors ${
                        theme === 'dark' ? 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600' : 'border-gray-300'
                      }`}
                    >
                      <Zap className="w-3 h-3" />
                      {task.energy_required} energy
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className={`w-48 p-2 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                    <div className="space-y-1">
                      <PopoverClose asChild><button onClick={() => handleEnergyChange('low')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Low</button></PopoverClose>
                      <PopoverClose asChild><button onClick={() => handleEnergyChange('medium')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Medium</button></PopoverClose>
                      <PopoverClose asChild><button onClick={() => handleEnergyChange('high')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>High</button></PopoverClose>
                    </div>
                  </PopoverContent>
                </Popover>
              )}

              {/* How long this kind of task usually takes them: the middle timed
                  session on its family, so "Put away my laundry" and "Put away
                  Antonio's laundry" count together. Set by the server. */}
              {Number(task.typical_minutes) > 0 && (
                <span className={`flex items-center gap-1 border px-2 py-1 rounded text-xs ${
                  theme === 'dark' ? 'bg-gray-700 text-gray-300 border-gray-600' : 'border-gray-300 text-gray-700'
                }`}>
                  ⏱ ~{Math.round(Number(task.typical_minutes))} min
                </span>
              )}

              {/* A "you usually do this around…" offer waiting for a yes or no;
                  it's answered in the task's details. */}
              {task.habit_suggestion?.time && !task.habit_suggestion?.answer && (
                <span className={`flex items-center gap-1 border px-2 py-1 rounded text-xs ${
                  theme === 'dark' ? 'bg-purple-900/40 text-purple-200 border-purple-700' : 'bg-purple-50 text-purple-700 border-purple-200'
                }`}>
                  💡 New reminder time?
                </span>
              )}

              {/* A repeating task: one pill saying when it repeats. Tap it to
                  change how often and at what time, right here. */}
              {showRepeatPill && (task.status === 'active' ? (
                <Popover open={repeatOpen} onOpenChange={(o) => { if (o) { setRepeatPick(task.recurrence_pattern); setRepeatRule(monthlyRuleOf(task)); } setRepeatOpen(o); if (!o) commitRepeat(); }}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      onClick={(e) => e.stopPropagation()}
                      className={`flex items-center gap-1 px-2 py-1 rounded text-xs cursor-pointer hover:opacity-80 transition-opacity ${
                        theme === 'dark' ? 'bg-indigo-900 text-indigo-300' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                      }`}
                      aria-label="Change how often it repeats and its time"
                      title="Change the repeat"
                    >
                      <RefreshCw className="w-3 h-3" />
                      {repeatScheduleLabel}
                    </button>
                  </PopoverTrigger>
                  {/* Wide enough for the monthly sentence ("the [2nd] [Wednesday] of
                       every month"), never wider than the phone. */}
                  <PopoverContent noClose className={`w-80 max-w-[calc(100vw-1.5rem)] p-3 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                    <div className="space-y-3">
                      <div>
                        <label className={`text-sm font-medium block mb-1 ${theme === 'dark' ? 'text-gray-200' : ''}`}>Repeats</label>
                        <select
                          ref={repeatSelectRef}
                          value={repeatPick || task.recurrence_pattern}
                          onChange={(e) => { setRepeatPick(e.target.value); if (e.target.value === 'monthly' && !repeatRule) setRepeatRule(monthlyRuleOf(task)); }}
                          className={`w-full border rounded px-3 py-2 text-sm ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : 'bg-white'}`}
                        >
                          {repeatChoices.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                        {/* Monthly: which day, as a sentence with two blanks
                             (Anna, Nov 14 2026: "the ____ ____ of every month"). */}
                        {(repeatPick || task.recurrence_pattern) === 'monthly' && (
                          <MonthlyRuleFields className="mt-2" rule={repeatRule} task={task} theme={theme} onChange={setRepeatRule} />
                        )}
                      </div>
                      {repeatHasTime && (
                        <div>
                          <label className={`text-sm font-medium block mb-1 ${theme === 'dark' ? 'text-gray-200' : ''}`}>Time</label>
                          <input
                            type="time"
                            ref={repeatTimeRef}
                            defaultValue={repeatTimeValue}
                            className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                          />
                        </div>
                      )}
                      <Button size="sm" className="w-full" onClick={(e) => { e.stopPropagation(); setRepeatOpen(false); commitRepeat(); }}>
                        Done
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              ) : (
                <span className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${
                  theme === 'dark' ? 'bg-indigo-900 text-indigo-300' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                }`}>
                  <RefreshCw className="w-3 h-3" />
                  {repeatScheduleLabel}
                </span>
              ))}

              {/* Show interval badge for recurring reminders (not on a repeating task) */}
              {task.reminder_interval && task.reminder_interval !== 'once' && !showRepeatPill && (
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className={`flex items-center gap-1 border px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                        theme === 'dark' ? 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600' : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      {formatReminderInterval(task.reminder_interval)}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className={`w-56 p-2 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                    <div className="space-y-1">
                      {/* Minutes and hours only, here and on the Smart Reminders pill
                          further down. "Daily" and "Every other day" were offered too: the
                          same words as the Repeat choices, but ONE task pinging once a day
                          (Anna, Nov 14 2026: "Fix all 3"). A task already on one keeps it,
                          and its label (formatReminderInterval). */}
                      <PopoverClose asChild><button onClick={() => handleIntervalChange('10min')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Every 10 minutes</button></PopoverClose>
                      <PopoverClose asChild><button onClick={() => handleIntervalChange('20min')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Every 20 minutes</button></PopoverClose>
                      <PopoverClose asChild><button onClick={() => handleIntervalChange('30min')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Every 30 minutes</button></PopoverClose>
                      <PopoverClose asChild><button onClick={() => handleIntervalChange('1hour')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Every hour</button></PopoverClose>
                      <PopoverClose asChild><button onClick={() => handleIntervalChange('2hours')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Every 2 hours</button></PopoverClose>
                      <div className={`border-t my-1 ${theme === 'dark' ? 'border-gray-700' : ''}`}></div>
                      <PopoverClose asChild><button onClick={() => handleIntervalChange('once')} className={`w-full text-left px-3 py-2 text-sm rounded font-medium ${theme === 'dark' ? 'hover:bg-blue-900 text-blue-400' : 'hover:bg-blue-50 text-blue-600'}`}>Pick an exact date</button></PopoverClose>
                    </div>
                  </PopoverContent>
                </Popover>
              )}

              {/* Due date option for recurring (interval) reminders. None on a
                  repeating task's closed card — its day is in the details. */}
              {task.reminder_interval && task.reminder_interval !== 'once' && !showRepeatPill && (
                task.due_date ? (
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className={`flex items-center gap-1 border px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                          isPastDue(task.due_date) && task.status !== 'completed'
                            ? theme === 'dark'
                              ? 'border-red-700 bg-red-900/30 text-red-300 hover:bg-red-900/50'
                              : 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                            : theme === 'dark'
                              ? 'border-amber-700 bg-amber-900/30 text-amber-300 hover:bg-amber-900/50'
                              : 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100'
                        }`}
                      >
                        <CalendarClock className="w-3 h-3" />
                        {isPastDue(task.due_date) && task.status !== 'completed'
                          ? 'Overdue'
                          : `Due ${formatReminderDate(task.due_date)}`}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className={`w-56 p-3 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                      <div className="space-y-2">
                        <label className={`text-sm font-medium block ${theme === 'dark' ? 'text-gray-200' : ''}`}>Due Date:</label>
                        <input
                          type="date"
                          defaultValue={task.due_date ? task.due_date.split('T')[0] : ''}
                          onChange={(e) => handleDueDateChange(e.target.value)}
                          className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                        />
                        <button
                          onClick={() => handleDueDateChange(null)}
                          className={`w-full text-left px-3 py-2 text-sm rounded font-medium ${theme === 'dark' ? 'hover:bg-gray-700 text-red-400' : 'hover:bg-red-50 text-red-600'}`}
                        >
                          Remove due date
                        </button>
                      </div>
                    </PopoverContent>
                  </Popover>
                ) : (
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className={`flex items-center gap-1 border border-dashed px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                          theme === 'dark'
                            ? 'border-gray-600 text-gray-400 hover:bg-gray-700'
                            : 'border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        <CalendarClock className="w-3 h-3" />
                        Add Due Date
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className={`w-56 p-3 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                      <div className="space-y-2">
                        <label className={`text-sm font-medium block ${theme === 'dark' ? 'text-gray-200' : ''}`}>Due Date:</label>
                        <input
                          type="date"
                          onChange={(e) => { if (e.target.value) handleDueDateChange(e.target.value); }}
                          className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                        />
                        <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          You're reminded up to this date. After that, reminders treat it as overdue.
                        </p>
                      </div>
                    </PopoverContent>
                  </Popover>
                )
              )}

              {/* Start date for recurring tasks — marks when you began working on it */}
              {task.reminder_interval && task.reminder_interval !== 'once' && (
                task.start_date ? (
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className={`flex items-center gap-1 border px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                          theme === 'dark'
                            ? 'border-blue-700 bg-blue-900/30 text-blue-300 hover:bg-blue-900/50'
                            : 'border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100'
                        }`}
                      >
                        <PlayCircle className="w-3 h-3" />
                        Started {formatReminderDate(task.start_date)}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className={`w-56 p-3 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                      <div className="space-y-2">
                        <label className={`text-sm font-medium block ${theme === 'dark' ? 'text-gray-200' : ''}`}>Start Date:</label>
                        <input
                          type="date"
                          defaultValue={task.start_date ? task.start_date.split('T')[0] : ''}
                          onChange={(e) => handleStartDateChange(e.target.value)}
                          className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                        />
                        <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          The day you start on it. It shows on your list every day from then until it's due.
                        </p>
                        <button
                          onClick={() => handleStartDateChange(null)}
                          className={`w-full text-left px-3 py-2 text-sm rounded font-medium ${theme === 'dark' ? 'hover:bg-gray-700 text-red-400' : 'hover:bg-red-50 text-red-600'}`}
                        >
                          Remove start date
                        </button>
                      </div>
                    </PopoverContent>
                  </Popover>
                ) : (
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className={`flex items-center gap-1 border border-dashed px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                          theme === 'dark'
                            ? 'border-gray-600 text-gray-400 hover:bg-gray-700'
                            : 'border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        <PlayCircle className="w-3 h-3" />
                        Add Start Date
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className={`w-56 p-3 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                      <div className="space-y-2">
                        <label className={`text-sm font-medium block ${theme === 'dark' ? 'text-gray-200' : ''}`}>Start Date:</label>
                        <input
                          type="date"
                          onChange={(e) => { if (e.target.value) handleStartDateChange(e.target.value); }}
                          className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                        />
                        <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          The day you start on it. It shows on your list every day from then until it's due.
                        </p>
                      </div>
                    </PopoverContent>
                  </Popover>
                )
              )}

              {/* Events with no editable reminder anchor still show their date/time */}
              {isEvent && eventDateTimeLabel && !(task.reminder_interval === 'once' && task.next_reminder) && (
                <span className={`border px-2 py-1 rounded text-xs flex items-center gap-1 ${
                  theme === 'dark'
                    ? 'border-purple-700 bg-purple-900/30 text-purple-300'
                    : 'border-purple-300 bg-purple-50 text-purple-700'
                }`}>
                  <Calendar className="w-3 h-3" />
                  {eventDateTimeLabel}
                </span>
              )}

              {/* Show date badge for one-time reminders with a date set (a
                  repeating task shows its repeat pill instead) */}
              {task.reminder_interval === 'once' && task.next_reminder && !showRepeatPill && (
                <Popover open={dateTimeOpen} onOpenChange={(o) => { setDateTimeOpen(o); if (!o) commitDateTime(); }}>
                  <PopoverTrigger asChild>
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className={`border px-2 py-1 rounded text-xs cursor-pointer transition-colors flex items-center gap-1 ${
                        theme === 'dark'
                          ? 'border-purple-700 bg-purple-900/30 text-purple-300 hover:bg-purple-900/50'
                          : 'border-purple-300 bg-purple-50 text-purple-700 hover:bg-purple-100'
                      }`}
                    >
                      <Calendar className="w-3 h-3" />
                      {(() => {
                        const datePart = task.end_date && new Date(task.next_reminder).toDateString() !== new Date(task.end_date).toDateString()
                          ? formatEventDateRange()
                          : formatReminderDate(task.next_reminder);
                        // A deadline reads as one: "By Oct 18" (Anna, Oct 14 2026).
                        if (task.deadline_style === 'by' && !isEvent) return task.day_only_task ? `By ${datePart}` : `By ${datePart} • ${timeRange || formatReminderTime(task.next_reminder)}`;
                        if (task.day_only_task) return `${datePart} • all day`;
                        return `${datePart} • ${timeRange || formatReminderTime(task.next_reminder)}`;
                      })()}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent noClose className={`w-72 p-2 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                    <div className="space-y-4 p-2">
                      <div>
                        <label className={`text-sm font-medium block mb-2 ${theme === 'dark' ? 'text-gray-200' : ''}`}>{isEvent ? 'Event Date:' : 'Due Date:'}</label>
                        <input
                          type="date"
                          ref={dateInputRef}
                          defaultValue={getCurrentReminderDate(task)}
                          className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                        />
                      </div>
                      <div>
                        <label className={`text-sm font-medium block mb-2 ${theme === 'dark' ? 'text-gray-200' : ''}`}>{isEvent ? 'Event Time:' : 'Due Time:'}</label>
                        <input
                          type="time"
                          ref={timeInputRef}
                          defaultValue={getCurrentReminderTime(task)}
                          className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                        />
                      </div>
                      {/* A birthday is a day, not a block of time — no end time. */}
                      {!task.day_only_task && !isBirthday && (
                        <div>
                          <label className={`text-sm font-medium block mb-2 ${theme === 'dark' ? 'text-gray-200' : ''}`}>End Time (optional):</label>
                          <input
                            type="time"
                            defaultValue={task.end_time ? `${String(new Date(task.end_time).getHours()).padStart(2, '0')}:${String(new Date(task.end_time).getMinutes()).padStart(2, '0')}` : ''}
                            onChange={(e) => handleEndTimeChange(e.target.value || null)}
                            className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                          />
                          <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            Add an end time and the card shows the whole stretch, like 10:00 AM – 6:00 PM.
                          </p>
                        </div>
                      )}

                      {isEvent && (
                        <div>
                          <label className={`text-sm font-medium block mb-2 ${theme === 'dark' ? 'text-gray-200' : ''}`}>Multi-day End Date:</label>
                          <input
                            type="date"
                            defaultValue={task.end_date ? new Date(task.end_date).toLocaleDateString('en-CA') : ''}
                            onChange={(e) => handleEndDateChange(e.target.value || null)}
                            className={`w-full border rounded px-3 py-2 ${theme === 'dark' ? 'bg-gray-700 border-gray-600 text-gray-200' : ''}`}
                          />
                          {task.end_date && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleEndDateChange(null); }}
                              className={`mt-1 w-full text-left px-2 py-1 text-xs rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-red-400' : 'hover:bg-red-50 text-red-600'}`}
                            >
                              Remove end date (single-day)
                            </button>
                          )}
                          <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            It shows on every day from its start through this date.
                          </p>
                        </div>
                      )}

                      <Button size="sm" className="w-full" onClick={(e) => { e.stopPropagation(); setDateTimeOpen(false); commitDateTime(); }}>
                        Done
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              )}

              {/* No interval and no fixed time = the task is on Smart Reminders
                  (the app decides when to nudge), exactly as the full task card
                  labels it. It used to say "Add Reminder" here, which read as if
                  the task had none. Tasks only; events and birthdays have fixed
                  ladders. The popover still switches it to a fixed schedule. */}
              {!task.reminder_interval && !task.next_reminder && !isEvent && task.classification !== 'birthday' && !task.birthday_person && (
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className={`flex items-center gap-1 border px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                        theme === 'dark'
                          ? 'border-purple-700 bg-purple-900/30 text-purple-300 hover:bg-purple-900/50'
                          : 'border-purple-200 bg-purple-100 text-purple-700 hover:bg-purple-200'
                      }`}
                    >
                      <Brain className="w-3 h-3" />
                      Smart Reminders
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className={`w-56 p-2 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`} onClick={(e) => e.stopPropagation()}>
                    <div className="space-y-1">
                      <div className={`px-3 py-2 text-xs font-semibold uppercase ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Recurring</div>
                      <PopoverClose asChild><button onClick={() => handleIntervalChange('30min')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Every 30 minutes</button></PopoverClose>
                      <PopoverClose asChild><button onClick={() => handleIntervalChange('1hour')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Every hour</button></PopoverClose>
                      <PopoverClose asChild><button onClick={() => handleIntervalChange('2hours')} className={`w-full text-left px-3 py-2 text-sm rounded ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-100'}`}>Every 2 hours</button></PopoverClose>
                      <div className={`border-t my-1 ${theme === 'dark' ? 'border-gray-700' : ''}`}></div>
                      <PopoverClose asChild><button onClick={() => handleIntervalChange('once')} className={`w-full text-left px-3 py-2 text-sm rounded font-medium ${theme === 'dark' ? 'hover:bg-blue-900 text-blue-400' : 'hover:bg-blue-50 text-blue-600'}`}>Pick an exact date</button></PopoverClose>
                    </div>
                  </PopoverContent>
                </Popover>
              )}

              {/* Subtask Badge - clickable to toggle */}
              {subtaskCount > 0 && !isEvent && (
                <button
                  onClick={(e) => { e.stopPropagation(); setSubtasksExpanded(v => !v); }}
                  className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded border transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200'
                  }`}
                >
                  <ListChecks className="w-3 h-3" />
                  {completedSubtaskCount}/{subtaskCount} Subtasks
                  {subtasksExpanded
                    ? <ChevronDown className="w-3 h-3 ml-0.5" />
                    : <ChevronRight className="w-3 h-3 ml-0.5" />
                  }
                </button>
              )}
            </div>

            {/* Actions: details + delete + snooze */}
            <div className={`flex flex-wrap items-center justify-between gap-2 pt-2 border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'}`}>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onShowDetails(task)}
                  className={`h-8 gap-1.5 font-medium ${
                    theme === 'dark'
                      ? 'bg-gray-700 text-gray-200 border-gray-600 hover:bg-gray-600'
                      : 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100'
                  }`}
                >
                  <ListChecks className="w-4 h-4" />
                  {isEvent ? 'Event Details' : 'Task Details'}
                </Button>
                {/* An event isn't something to put on the back burner: its
                    one extra action is "Cancelled" (and "Back on" after). */}
                {isEvent ? (
                  isCancelled ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRestoreEvent}
                      className={`h-8 gap-1.5 ${theme === 'dark' ? 'text-amber-300 hover:bg-gray-700' : 'text-amber-700 hover:bg-amber-50'}`}
                      title="It's happening after all"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Back on
                    </Button>
                  ) : task.status === 'active' ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCancelEvent}
                      className={`h-8 gap-1.5 ${theme === 'dark' ? 'text-amber-300 hover:bg-gray-700' : 'text-amber-700 hover:bg-amber-50'}`}
                      title="Not happening — it stays on the list, crossed out"
                    >
                      <CalendarOff className="w-4 h-4" />
                      Cancelled
                    </Button>
                  ) : null
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleToggleSilenced}
                    className={`h-8 gap-1.5 ${
                      task.silenced
                        ? 'text-amber-600 hover:text-amber-700 hover:bg-amber-50'
                        : theme === 'dark' ? 'text-gray-400 hover:bg-gray-700' : 'text-gray-500 hover:bg-gray-100'
                    }`}
                    title={task.silenced ? 'Take it off the Back Burner: its reminders come back' : 'Put it on the Back Burner: its reminders pause'}
                  >
                    {/* One name for this everywhere: "Back Burner" to put it
                        there, "Turn back on" to bring it back, as Task Details
                        says (the card said "Silence" / "Reactivate" until Nov
                        14 2026). */}
                    {task.silenced ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                    {task.silenced ? 'Turn back on' : 'Back Burner'}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleDeleteTask}
                  className={`h-8 w-8 ${theme === 'dark' ? 'hover:bg-gray-700 text-red-500 hover:text-red-400' : 'text-red-600 hover:text-red-700 hover:bg-red-50'}`}
                  aria-label="Delete task"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              {task.status === 'completed' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onUncomplete && onUncomplete(task, 'task_card_make_active')}
                  className={`flex items-center gap-2 flex-shrink-0 ${theme === 'dark' ? 'hover:bg-gray-700 text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                  aria-label="Mark as active"
                >
                  <Clock className="w-4 h-4" />
                  Make Active
                </Button>
              )}
            </div>

            {!isEvent && task.status !== 'completed' && !task.parent_task_id && (
              <SubtaskQuickAdd
                task={task}
                theme={theme}
                subtaskCount={subtaskCount || 0}
                onRefresh={onRefreshTasks}
              />
            )}

            {/* Snooze is a task thing: an event or a birthday can't be put off
                a quarter of an hour, and a finished one has nothing to snooze. */}
            {(task.type === 'task' || task.type === 'reminder') && !isEvent && !isBirthday && task.status === 'active' && (
              <div className={`flex flex-wrap gap-2 pt-2 border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'}`}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSnooze(task, 15)}
                  className={`flex items-center gap-2 flex-1 min-w-[80px] ${theme === 'dark' ? 'bg-gray-700 text-gray-200 border-gray-600 hover:bg-gray-600' : ''}`}
                >
                  <BellOff className="w-4 h-4" />
                  15 min
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSnooze(task, 30)}
                  className={`flex items-center gap-2 flex-1 min-w-[80px] ${theme === 'dark' ? 'bg-gray-700 text-gray-200 border-gray-600 hover:bg-gray-600' : ''}`}
                >
                  <BellOff className="w-4 h-4" />
                  30 min
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSnooze(task, 60)}
                  className={`flex items-center gap-2 flex-1 min-w-[80px] ${theme === 'dark' ? 'bg-gray-700 text-gray-200 border-gray-600 hover:bg-gray-600' : ''}`}
                >
                  <BellOff className="w-4 h-4" />
                  1 hour
                </Button>
              </div>
            )}

            {/* Collapsible subtasks — inside the same card */}
            {subtasksExpanded && subtasks && subtasks.length > 0 && !isEvent && (
              <div className={`pt-2 border-t space-y-1 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'}`}>
                {subtasks.map(subtask => (
                  <div
                    key={subtask.id}
                    className={`flex items-center gap-2 px-1 py-1.5 rounded text-sm ${
                      theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                    }`}
                  >
                    <button
                      onClick={(e) => { e.stopPropagation(); subtask.status === 'completed' ? onUncomplete(subtask, 'task_card_step') : onComplete(subtask); }}
                      className={`flex-shrink-0 transition-colors ${
                        subtask.status === 'completed'
                          ? theme === 'dark' ? 'text-green-400' : 'text-green-600'
                          : theme === 'dark' ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      {subtask.status === 'completed'
                        ? <CheckCircle2 className="w-4 h-4" />
                        : <Circle className="w-4 h-4" />
                      }
                    </button>
                    <span className={`flex-1 ${
                      subtask.status === 'completed'
                        ? 'line-through opacity-50'
                        : theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      {subtask.title}
                    </span>
                    {/* Each step has its own timer (LaunchButtons). */}
                    <StepTimeButton step={subtask} parent={task} theme={theme} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {subtaskCount > 0 && !isEvent && (
          <SubtaskProgressBar done={completedSubtaskCount} total={subtaskCount} theme={theme} />
        )}
      </CardContent>
    </Card>
  );
}