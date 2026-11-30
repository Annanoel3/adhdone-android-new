// The day-7 question's answer (DAYS OF REMINDERS, STILL NOT DONE:
// shared/remindedDays.ts has the rule and Anna's words, Nov 29 2026).
//
// cronSmartTaskNudge asks once per task, in place of a reminder, when Smart
// Reminders about it went out on 6 of their days and it still isn't done:
// "Is this still high priority?" (Yes / No) for a high-priority task, "Still
// want to do this?" (Keep reminding me / Back Burner) for any other. It
// reaches them the way their reminders do: a full-screen alarm for someone on
// alarms, a regular notification for anyone else. The app calls this with
// what they picked: one of the two answers on the alarm screen (each opens
// the app on that answer, StillWantPopup), the notification's own buttons
// (OneSignalInit), or the popup a tap on the notification opens
// (StillWantPopup).
//   { mode: 'status', task_id }
//        -> { pending, kind, title, offer_back_burner }: is the question
//           waiting for an answer, which one it is, and whether they just
//           said No to "still high priority?" (the Back Burner is offered).
//   { mode: 'answer', task_id, answer }
//        'keep'        it stays on their list (still one reminder a day).
//        'still_high'  it stays high priority (still two a day).
//        'not_high'    it becomes medium priority, so one a day. Her words:
//                      "If they say no, go down to 1 a day or ask them to put
//                      on back burner". The reminded-days snapshot moves
//                      with the priority, or this would read as an edit and
//                      start the count over.
//        'back_burner' it goes to the Back Burner (the same two fields the
//                      task's own Back Burner switch sets; onTaskUpdate takes
//                      its reminders off). The first answer to "Still want to
//                      do this?", or the follow-up after 'not_high'.
//        The first answer counts: the same notification on a second phone,
//        or one tapped days later, changes nothing and gets back what is in
//        effect.
// Only ever a task of the signed-in person's own: it is read and changed as
// them, never with the service role.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { platformRequest } from '../../shared/sdkRetry.ts';
import { runAfterPriority } from '../../shared/remindedDays.ts';

const ANSWERS = ['keep', 'back_burner', 'still_high', 'not_high'];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(platformRequest(req));
    let me: any = null;
    try { me = await base44.auth.me(); } catch { me = null; }
    if (!me?.email) return Response.json({ success: false, error: 'Sign in required' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const taskId = String(body?.task_id || '').trim();
    if (!taskId) return Response.json({ success: false, error: 'task_id is required' }, { status: 400 });
    const mode = String(body?.mode || 'status');

    const rows = await base44.entities.Task.filter({ id: taskId });
    const task = rows?.[0];
    // Deleted, or not theirs (the Task rules only hand back their own).
    if (!task?.id) return Response.json({ success: true, gone: true, pending: false, changed: false });

    const asked = task.still_want && typeof task.still_want === 'object' ? task.still_want : {};
    const kind = asked.kind === 'still_high' ? 'still_high' : 'still_want';
    const open = task.status === 'active' && !task.silenced;
    const stateOf = (t: any, a: any) => ({
      // Asked, not answered, and still a task that gets reminders.
      pending: t.status === 'active' && !t.silenced && !!a.asked_at && !a.answer,
      kind,
      answer: a.answer || null,
      title: String(t.title || '').slice(0, 200),
      urgency: t.urgency || 'medium',
      silenced: t.silenced === true,
      offer_back_burner: t.status === 'active' && !t.silenced && a.answer === 'not_high',
    });

    if (mode === 'status') return Response.json({ success: true, ...stateOf(task, asked) });

    if (mode === 'answer') {
      const answer = ANSWERS.includes(String(body?.answer)) ? String(body.answer) : '';
      if (!answer) return Response.json({ success: false, error: `answer must be one of ${ANSWERS.join(', ')}` }, { status: 400 });
      // Never asked, finished or parked meanwhile: nothing changes.
      if (!open || !asked.asked_at) return Response.json({ success: true, changed: false, ...stateOf(task, asked) });
      // Already answered: only the Back Burner offer after "No" is still open.
      const followUp = answer === 'back_burner' && asked.answer === 'not_high';
      if (asked.answer && !followUp) return Response.json({ success: true, changed: false, ...stateOf(task, asked) });
      // An answer that doesn't belong to the question that was asked.
      const fits = kind === 'still_high' ? (answer === 'still_high' || answer === 'not_high' || followUp) : (answer === 'keep' || answer === 'back_burner');
      if (!fits) return Response.json({ success: false, error: 'that answer does not go with the question asked' }, { status: 400 });

      const nowIso = new Date().toISOString();
      const next = { ...asked, answer, answered_at: nowIso };
      const patch: any = { still_want: next };
      if (answer === 'not_high' && task.urgency === 'high') {
        patch.urgency = 'medium';
        // The snapshot moves with the priority. Its steps are part of the
        // snapshot; if they can't be read it is left alone (the change then
        // reads as an edit and the count starts over: more reminders, never
        // fewer).
        try {
          const steps = await base44.entities.Task.filter({ parent_task_id: taskId });
          const run = runAfterPriority(task, steps || [], 'medium');
          if (run) patch.reminded_run = run;
        } catch (e) {
          console.error('[stillWant] could not read the steps, the count starts over:', (e as any)?.message || e);
        }
      }
      if (answer === 'back_burner') {
        patch.silenced = true;
        patch.was_back_burnered = true;
      }
      await base44.entities.Task.update(taskId, patch);
      // Counted for the owner (no words of theirs: ids and the choice only).
      await base44.asServiceRole.entities.AppEvent.create({
        event: 'still_want_answer',
        user_email: String(me.email || '').toLowerCase(),
        props: { task_id: taskId, kind, answer, at: nowIso },
      }).catch((e: any) => console.error('[stillWant] could not log the answer:', e?.message || e));
      console.log(`[stillWant] ${me.email} answered ${answer} (${kind}) for task ${taskId}`);
      return Response.json({ success: true, changed: true, ...stateOf({ ...task, ...patch }, next) });
    }

    return Response.json({ success: false, error: 'unknown mode' }, { status: 400 });
  } catch (e) {
    console.error('[stillWant] Error:', e);
    return Response.json({ success: false, error: String((e as any)?.message || e) }, { status: 500 });
  }
});
