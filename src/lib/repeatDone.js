// REPEAT DONE: the next copy of a repeating task no longer depends on the app
// staying open after Done (Dec 10 2026).
//
// WHAT KEPT HAPPENING. Done on a reminder or on the phone's alarm opens the
// app only to tick the task off, and the person puts the phone away again,
// often inside a second. Finishing the task was one request. Its next copy
// was a SECOND request, sent once the first had saved. When Android froze the
// app in between, the repeat ended there, and for someone who only meets the
// app through that alarm nothing brought it back until the phone's 12-hour
// check-in or their next open. Nov 6 2026 (a daily 8 AM medication), Nov 14
// 2026 (a daily 7 PM task), Dec 10 2026 (a daily 3:40 PM task: Done saved at
// 3:40:05 PM, nothing more came from the app). Anna, Nov 14: "Why does this
// keep happening". Each time the gap was made shorter; it was never closed.
//
// WHAT HAPPENS NOW. The reminder page sends two requests in the same instant
// (TaskNotification.handleComplete): the Done itself, and a request to the
// server to make the next copy (cancelTaskNotifications, mode "repeat_done").
// Whatever happens to the app after that instant, the server finishes the
// job: it waits for the Done to land, then makes the copy under the person's
// own sign-in (never asServiceRole, RULES 8.5), the same copy the 12-hour
// check-in has made since Nov 11 2026 (base44/shared/nextCopy.ts), with its
// reminder booked and the phone's alarm list told. It never finishes the task
// itself and makes nothing when the Done doesn't land.
//
// The app still makes the copy itself when the server says it didn't (no
// answer, an error, an older server): looked up fresh first, so a copy that
// did land is found and not made twice (taskRecurrence.nextCopyAfterDone).
//
// No imports: checked by docs/smart-reminders/repeatDone.test.ts.

// How long the page waits for the server's answer before making the copy
// itself. The server waits up to 8 seconds for the Done and then needs a few
// more to make and book the copy.
export const REPEAT_DONE_ANSWER_MS = 25000;

// Which tasks ask the server: a repeating task of its own. Not a step (its
// parent repeats, not it) and not a birthday (next year's copy is made by the
// birthday code, as before).
export function serverMakesCopy(task) {
  if (!task || !task.id) return false;
  if (!task.recurrence_pattern || task.recurrence_pattern === 'none') return false;
  if (task.parent_task_id) return false;
  if (task.birthday_person || task.classification === 'birthday' || task.is_own_birthday) return false;
  return true;
}

// What is sent. The task's id and nothing else: the server reads the task
// itself, as the person.
export function repeatDoneBody(task) {
  return { mode: 'repeat_done', taskId: String(task.id) };
}

// Did the server make (or find) the copy? Only a plain yes counts: it saw the
// task finished and names the copy. Anything else (no answer, an error, an
// answer from a server that doesn't know this request) means the app makes
// the copy itself.
export function serverMadeCopy(answer) {
  return !!answer && typeof answer === 'object' && answer.success === true && answer.finished === true
    && typeof answer.next_id === 'string' && answer.next_id.length > 0;
}

// One ask per task at a time. A second tap on Done after "that didn't save"
// reuses an ask that is still waiting for the Done to land (two asks could
// each make a copy); an ask that has already answered is not reused.
export function askOnce(holder, taskId, send) {
  const held = holder.current;
  if (held && held.id === taskId && !held.settled) return held.job;
  const entry = { id: taskId, settled: false, job: null };
  // `send` is called right here, not a moment later: the ask has to leave the
  // phone in the same instant as the Done.
  let sent;
  try { sent = Promise.resolve(send()); } catch (e) { sent = Promise.resolve(null); }
  entry.job = sent.then((a) => a, () => null).then((a) => { entry.settled = true; return a; });
  holder.current = entry;
  return entry.job;
}

// The answer, or null once `ms` have gone by.
export function withinMs(job, ms) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    Promise.resolve(job).then((a) => { clearTimeout(timer); resolve(a); }, () => { clearTimeout(timer); resolve(null); });
  });
}
