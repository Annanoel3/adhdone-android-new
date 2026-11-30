// RIGHT THEN (shared/rightThen.ts has the rule and Anna's words, Nov 30 2026):
// the parts of it that reach outside. The model's reading of one task, and
// booking or taking down one come-back with OneSignal and the send ledger.
// Used by cancelTaskNotifications (Later pressed) and cronSmartTaskNudge
// (someone on notifications: not checked off is the Later).

import OpenAI from 'npm:openai';
import { lean } from './aiCost.ts';
import { ledgerRecord, ledgerCancel } from './sendLedger.ts';
import { taskRingsAsAlarm, bellHeading } from './reminderTitle.ts';
import { rightThenPrompt, rightThenFacts, judgmentStamp, ownTimeWords, ringEntry, RIGHT_THEN_STEPS_MIN } from './rightThen.ts';

// One reading of one task: is it a right-then task? Returns the answer and
// what to save on the task (Task.right_then). No answer in time, or anything
// wrong with it: yes is null and the stamp says only that it was tried, so
// it is tried again in an hour, not every run. Never throws.
export async function judgeRightThen(
  task: any, owner: any, T: number, timeZone: string, nowMs: number, timeoutMs = 8000,
): Promise<{ yes: boolean | null; why: string; stamp: any }> {
  const atIso = new Date(nowMs).toISOString();
  try {
    const openai = lean(new OpenAI({ apiKey: Deno.env.get('OPENAI_API_KEY') }), { name: 'rightThen' });
    const ask = openai.chat.completions.create({
      // Whose call this is (Claude or OpenAI, shared/claudeAi.ts).
      ai_person: owner?.email || task?.notification_recipient_email || task?.created_by || '',
      model: 'gpt-6-astra',
      reasoning_effort: 'low',
      response_format: { type: 'json_object' },
      max_completion_tokens: 1000,
      messages: [
        { role: 'system', content: rightThenPrompt() },
        { role: 'user', content: rightThenFacts(task, owner, T, timeZone, nowMs) },
      ],
    } as any);
    // A late answer is dropped, not waited for.
    ask.catch(() => {});
    const late = new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs));
    const res: any = await Promise.race([ask, late]);
    const parsed = res ? JSON.parse(res.choices?.[0]?.message?.content || '{}') : null;
    if (parsed && typeof parsed.right_then === 'boolean') {
      const why = String(parsed.why || '').replace(/\s+/g, ' ').trim().slice(0, 200);
      return { yes: parsed.right_then, why, stamp: judgmentStamp(task, parsed.right_then, why, atIso) };
    }
  } catch (e) {
    console.error('[rightThen] the task was not read:', (e as any)?.message || e);
  }
  return { yes: null, why: '', stamp: judgmentStamp(task, null, '', atIso) };
}

// The words a come-back goes out with: the ones the reminder at its time had,
// so it rings again as it was; the app's plain words for that moment (the
// ones every booking path starts from) when the task's list doesn't have them.
export function ringWords(task: any, T: number): { title: string; body: string } {
  const had = ownTimeWords(task, T);
  if (had) return had;
  const t = String(task?.title || '').replace(/\s+/g, ' ').trim() || 'your task';
  return { title: `🔔 ${t}`, body: `It's time — "${t}". You've got this! 💪` };
}

// Books one come-back for `atMs` and returns its entry for the task's
// reminder list (Task.reminder_schedule), or null when OneSignal would not
// take it. Booked directly, not through schedulePush: its ledger check holds
// back a second push about the same task within 9 minutes, and this one is
// 5 minutes after the first on purpose. It is still written in the ledger,
// so Smart Reminders keeps its own nudges 20 minutes clear of it, a Later
// break finds it, and the day's list shows it.
// For someone on alarms the push asks to ring (the phone rings its own copy
// from the alarm list at the same moment, and then shows this one quietly;
// if that list reached the phone late, this is the ring). Not on an iPhone,
// where a push can't ring and the short life would only lose it.
export async function bookRing(
  base44: any, task: any, owner: any, atMs: number, words: { title: string; body: string }, step: number,
): Promise<any | null> {
  const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
  const restKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
  const email = String(task?.notification_recipient_email || task?.created_by || '').trim();
  if (!appId || !restKey || !email || !task?.id || !Number.isFinite(atMs)) return null;
  const rings = !!owner && taskRingsAsAlarm(task, owner) && owner.app_platform !== 'ios';
  const sendAt = new Date(atMs).toISOString();
  try {
    const res = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8', Authorization: `Basic ${restKey}` },
      body: JSON.stringify({
        app_id: appId,
        include_external_user_ids: [email],
        channel_for_external_user_ids: 'push',
        // An alarm at a time they set is headed with the bell (reminderTitle.bellHeading).
        headings: { en: rings ? bellHeading(words.title, task.title) : words.title },
        contents: { en: words.body },
        send_after: sendAt,
        data: {
          screen: '/TaskNotification',
          taskId: task.id,
          urgency: task.urgency || 'medium',
          type: 'task_reminder',
          ...(rings ? { alarm: true, at: atMs, theirTime: true } : {}),
        },
        // For a set moment, so not held back by a sleeping phone (schedulePush).
        priority: 10,
        // A ringing one is never put back on the screen later (schedulePush).
        ...(rings ? { ttl: 10 * 60 } : {}),
      }),
    });
    const json: any = await res.json().catch(() => ({}));
    if (!res.ok || json?.errors || !json?.id) {
      console.error(`[rightThen] come-back not booked for task ${task.id}:`, res.status, JSON.stringify(json?.errors || json).slice(0, 300));
      return null;
    }
    await ledgerRecord(base44, { email, taskId: task.id, kind: 'task_reminder', source: 'rightThen', sendAt, notificationId: json.id, title: words.title });
    return ringEntry(atMs, String(json.id), words, step);
  } catch (e) {
    console.error(`[rightThen] come-back not booked for task ${task?.id}:`, (e as any)?.message || e);
    return null;
  }
}

// Takes booked come-backs down (OneSignal and the ledger). Never throws.
export async function dropRings(base44: any, ids: string[]): Promise<void> {
  const list = (ids || []).map((x) => String(x || '')).filter(Boolean);
  if (!list.length) return;
  const appId = Deno.env.get('ONESIGNAL_APP_ID')?.trim();
  const restKey = Deno.env.get('ONESIGNAL_REST_API_KEY')?.trim();
  if (appId && restKey) {
    await Promise.all(list.map((id) => fetch(`https://onesignal.com/api/v1/notifications/${id}?app_id=${appId}`, {
      method: 'DELETE', headers: { Authorization: `Basic ${restKey}` },
    }).catch(() => null)));
  }
  await ledgerCancel(base44, list).catch(() => {});
}

// How many minutes the step is (for the task's own record of the Later).
export function stepMinutes(step: number): number {
  return RIGHT_THEN_STEPS_MIN[Math.min(Math.max(0, step), RIGHT_THEN_STEPS_MIN.length - 1)];
}
