// Who sees Goals.
//
// Open to everyone since Dec 18 2026 (Anna: "after that, go live"). Until then
// only her own account saw it (Oct 31 2026: "Show goals only on my account
// for now").
//
// THE one gate for everything Goals: the Tools menu item, the /Goals,
// /Planner and /goal/:id pages (anyone not let in is sent Home), the Home card
// and GoalStepSync. An iPhone build keeps the gate it shipped with, so an
// iPhone shows Goals to everyone from the first build made after this change.
export function goalsEnabled(user) {
  return !!user?.email;
}
