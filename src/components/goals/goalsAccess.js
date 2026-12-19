// Who sees Goals.
//
// Open to everyone since Dec 18 2026 (Anna: "after that, go live"). Until then
// only her own account saw it (Oct 31 2026: "Show goals only on my account
// for now").
//
// THE one gate for everything Goals: the Tools menu item, the /Goals,
// /Planner and /goal/:id pages (anyone not let in is sent Home), the Home card
// and GoalStepSync.
//
// NOT IN THE iPHONE APP YET (Anna, Dec 18 2026: "Goals later"). The iPhone
// app's pages are built without Goals until Apple has approved the app once:
// the planner is an AI chat, and on iPhone it comes with a Report button and
// the same check on replies Support Space has, in the first update after that.
// GOALS_IN_APP is fixed when the pages are built (codemagic.yaml sets
// VITE_IPHONE_PAGES=1 for the iPhone app only), so the build drops the Goals
// pages, the menu item, the Home card, the step sync and the two lines about
// goals on the deletion pages; the website and Android are not touched. Every
// place Goals is mounted says `GOALS_IN_APP && ...` so the code itself is left
// out, not just switched off. To bring Goals to iPhone: make this line `true`
// and take the Goals check out of codemagic.yaml.
export const GOALS_IN_APP = import.meta.env.VITE_IPHONE_PAGES !== '1';

export function goalsEnabled(user) {
  return GOALS_IN_APP && !!user?.email;
}
