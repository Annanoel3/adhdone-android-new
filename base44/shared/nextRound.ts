// A REPEATING TASK'S NEXT ROUND IS NOT A FIRST-DAY TASK (Anna, Dec 8 2026:
// "Quiet next round").
//
// NEW HERE (cronSmartTaskNudge) tells the planner, on someone's first day:
// "Make sure at least one of them gets a mention today ... Not tomorrow."
// "Them" was every open task.
//
// What happened: someone who joined on Dec 5 2026 checked off her first task,
// a daily one, at 8:39 PM CST. Checking off a round of a repeating task makes
// its next round, for the next day, and that was now her only open task. The
// planner was shown NEW HERE over that one task (replayed for free at 8:49
// PM), and at 8:59 PM, twenty minutes after she had finished for the day, a
// notification told her it was due tomorrow.
//
// THE RULE: an open task that is the next round of a repeating task, made
// when the round before it was checked off (the finished round points at it:
// Task.next_occurrence_id, written by the app and by shared/nextCopy.ts),
// does not count for NEW HERE while its day is still ahead, or when it has no
// day on it. With nothing else open, NEW HERE is not said. With other tasks
// open, it is said about those, and the planner is told which numbers on its
// list are such rounds.
// A next round whose day has come (today, or already past) counts like any
// other task. Nothing else about a next round changes: its line, the
// reminder at its own time, and what the planner does about it on its day.
// Tests: docs/smart-reminders/nextRound.test.ts.

// Ids of the tasks that are a next round: what the finished rounds point at.
export function nextRoundIds(tasks: any[]): Set<string> {
  const out = new Set<string>();
  for (const t of Array.isArray(tasks) ? tasks : []) {
    if (t && t.status === 'completed' && t.next_occurrence_id) out.add(String(t.next_occurrence_id));
  }
  return out;
}

// Does this open task count for NEW HERE? dayKey: the day the task is for, in
// the planner's own day keys ('' when it has no day). todayKey: today, the
// same way.
export function countsOnDayOne(task: any, rounds: Set<string>, dayKey: string, todayKey: string): boolean {
  if (!task || !task.id) return false;
  if (!rounds || !rounds.has(String(task.id))) return true;
  return !!dayKey && !!todayKey && dayKey <= todayKey;
}

// What NEW HERE adds when some of the numbered tasks are such rounds.
export function nextRoundNote(numbers: number[]): string {
  const n = (Array.isArray(numbers) ? numbers : []).filter((x) => Number.isFinite(x) && x > 0);
  if (!n.length) return '';
  if (n.length === 1) return `Number ${n[0]} on the list is the next round of a repeating task they already checked off: its day is still ahead, so it does not count toward this.`;
  return `Numbers ${n.slice(0, -1).join(', ')} and ${n[n.length - 1]} on the list are the next rounds of repeating tasks they already checked off: their days are still ahead, so they do not count toward this.`;
}
