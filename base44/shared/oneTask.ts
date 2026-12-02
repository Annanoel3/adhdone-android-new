// ONE TASK PER REMINDER: the net under the rule.
//
// Anna, Dec 1 2026: "When an alarm combines 2 tasks and a user presses done,
// it seems like it just checks a random one off. ... either we need to find
// another solution, or we need to stop combining tasks", then: "Stop
// combining". cronSmartTaskNudge (ONE_TASK_LIVE, the note at the top of that
// file) has what led to it and the rule the planner is told. This file is the
// part that does not depend on the planner listening: a planned reminder that
// still names several tasks goes out for one of them alone.
//
// No imports on purpose, so docs/smart-reminders/oneTask.test.ts runs
// anywhere for free.

// How soon a task cut out of a shared reminder is looked at again.
export const ONE_TASK_NEXT_MS = 10 * 60 * 1000;

// Given the tasks a planned reminder names (`ids`, in the order the planner
// listed them) and the one it tied the reminder to (`pickId`, may be empty):
//  - null when it names one task or none: nothing to do, it goes out as written;
//  - otherwise the one task it goes out for (the planner's own pick when that
//    is a real task, else the first it listed) and the ids left over, each of
//    which gets a reminder of its own afterwards.
// `tasks` is the list the planner was shown; an id that is not in it is not a
// task and is never kept.
export function oneTaskOnly(pickId: string | null | undefined, ids: unknown[], tasks: any[]): { task: any; rest: string[] } | null {
  const named = Array.from(new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String)));
  if (named.length < 2) return null;
  const byId = (id: string) => (Array.isArray(tasks) ? tasks : []).find((x: any) => x && String(x.id) === id);
  const task = (pickId ? byId(String(pickId)) : null) || named.map(byId).find(Boolean);
  if (!task) return null;
  return { task, rest: named.filter((id) => id !== String(task.id)) };
}
