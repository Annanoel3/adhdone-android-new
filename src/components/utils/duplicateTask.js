import { base44 } from '@/api/base44Client';
import { trackFire } from '@/lib/appTrack';

// Duplicate a task or event (Anna, Oct 25 2026: "Can we make a way to
// duplicate a task or event?").
//
// A copy keeps what the task IS — its words, place, kind, urgency, repeat
// pattern, alert style, attachments, steps — and nothing about WHEN it was or
// what was booked for it: no date, no time, no reminders, no plan, no link to
// the calendar row or capture the original came from. The copy opens on its
// own details card, where picking a date or time goes through the card's
// usual path and books the reminders exactly as it would for any task. Until
// then a copied task is a dateless Smart Reminders task like any other; a
// copied event waits for its date.
//
// The named time (anchor_time) is a "when" too, so it stays behind (Nov 14
// 2026): a copy of the 10 AM "Take heart pill" kept 10:00 with nothing
// booked, and a repeat is told apart from its twin by name + named time
// (taskRecurrence: findNextCopy, carriesOn), so the copy read as the 10 AM
// chain itself — a broken 10 AM chain would not have been repaired, and
// finishing the copy would have made a second 10 AM pill.
const KEEP = [
  'title', 'description', 'notes', 'location', 'business_name', 'business_hours',
  'classification', 'urgency', 'energy_required', 'takes_time', 'worth_breaking_down', 'prep_worthy', 'prep_things', 'prep_note', 'life_area', 'tag',
  'day_only_task', 'deadline_style', 'reminder_interval', 'recurrence_pattern',
  'recurrence_days', 'recurrence_nth_weekday', 'reminder_wish', 'alert_style', 'quiet_hours_exempt',
  'pictures', 'prep_questions', 'typical_minutes',
  'task_family', 'original_input',
  // The model's reading of whether it has to happen at its time (RIGHT THEN,
  // shared/rightThen.ts): it belongs to the words, and the copy has the same words.
  'right_then',
  // What the event is: how long it usually runs (shared/leaveOrigin.ts only,
  // never shown) and whether it means going somewhere (the address line).
  'event_guess_minutes', 'goes_somewhere',
  // A text to someone: who it's to, their number and the words typed so far.
  'texts_someone', 'text_person', 'text_phone', 'text_message',
  // A phone call to make: who it's to and their number.
  'calls_someone', 'call_person', 'call_phone',
];

export async function duplicateTask(task) {
  if (!task?.id) throw new Error('no task');
  const me = await base44.auth.me();
  const data = {};
  for (const k of KEEP) {
    if (task[k] !== undefined && task[k] !== null) data[k] = task[k];
  }
  const copy = await base44.entities.Task.create({
    ...data,
    status: 'active',
    notification_recipient_email: me.email,
    reminder_count: 0,
    next_reminder: null,
    due_date: null,
    start_date: null,
    end_date: null,
    event_time: null,
    end_time: null,
    time_stated: false,
    anchor_time: null,
    onesignal_notification_ids: [],
    reminder_schedule: [],
    silenced: false,
  });

  // Its steps come along, unchecked, in the same order.
  let steps = [];
  try {
    steps = await base44.entities.Task.filter({ parent_task_id: task.id }, 'subtask_order', 200);
  } catch (e) {
    steps = [];
  }
  for (const s of steps) {
    await base44.entities.Task.create({
      title: s.title,
      parent_task_id: copy.id,
      subtask_order: s.subtask_order ?? null,
      status: 'active',
      classification: 'task',
      urgency: s.urgency || task.urgency || 'medium',
      life_area: s.life_area || task.life_area || 'personal',
      notification_recipient_email: me.email,
    }).catch(() => {});
  }

  trackFire('task_duplicated', {
    props: { classification: task.classification || 'task', steps: steps.length, from_completed: task.status === 'completed' },
  });
  return copy;
}
