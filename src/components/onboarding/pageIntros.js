// The four ways to add a task without opening the app, in the order they're
// shown — in the Tasks page's first-visit walkthrough and in the App Guide.
// The videos live in Base44's own file storage (Dec 18 2026; before that a
// free Supabase project, which gets paused). Each is a byte-for-byte copy.
const ADD_PATHS_BASE = "https://media.base44.com/videos/public/68dd79726fce6eca73056b9b/";
export const ADD_PATHS = [
  {
    key: "text",
    title: "Share selected text",
    video: ADD_PATHS_BASE + "42f2314d149e7cfa98b02a777215323d_howto-share-selected-text.mp4",
    text: "Highlight text in any app — a message, an email, a website — tap Share and pick ADHDone. It becomes a task, idea or event.",
  },
  {
    key: "screenshot",
    title: "Share a screenshot",
    video: ADD_PATHS_BASE + "9487cbecf7618b7debe35b9a81890c48_howto-share-screenshot.mp4",
    text: "Screenshot an invite, a flyer, a receipt, then share it to ADHDone. It reads the picture and makes the task for you.",
  },
  {
    key: "widget",
    title: "The home-screen widget",
    video: ADD_PATHS_BASE + "c9a6bb2085713a3dc68641d3ad926b30_howto-widget.mp4",
    text: "Tap + on the widget, type it, done. Today's tasks sit right on your home screen too.",
  },
  {
    key: "pinned",
    title: "The pinned notification",
    video: ADD_PATHS_BASE + "9603fc7b6f2b645b0f1103d308a1d2c8_howto-fourth-way.mp4",
    // From 1.3.9 you tap it and a small typing box opens, and expanding it
    // shows the buttons that quiet notifications for 1, 2 or 3 hours. The
    // quiet sentence only shows on a build that can do it (the same check the
    // side menu's "Quiet notifications" uses); older builds keep the old words
    // (pull it down and type into it).
    get text() {
      const canQuiet = typeof window !== "undefined" &&
        typeof window.Capacitor?.Plugins?.AlarmBridge?.quietFor === "function";
      return canQuiet
        ? "With Quick Capture on, it sits in your notification tray. Tap it to add a task, or expand it to quiet notifications for 1, 2 or 3 hours. Turn it on in Settings."
        : "With Quick Capture on, it sits in your notification tray: tap or pull it down and type your task. Turn it on in Settings.";
    },
  },
];

// First-visit intros, keyed by page name. Every page gets exactly ONE short
// card. `points` are inline point-outs rendered inside that card — never extra
// steps. Anything already said in the main flow (how to add tasks, the pinned
// notification) is NOT repeated here.
// Home has no card: the welcome chat is the introduction, and a tour card
// right after it was one popup too many.
export const PAGE_TOURS = {
  Calendar: [
    {
      title: "Your calendar 📅",
      body: "Bring in your phone's calendars and reminders get timed around what you've already got going on.",
    },
  ],
  FocusTimer: [
    {
      title: "Pomodoro Timer ⏱️",
      body: "One short focused block, a break, repeat — a defined end point makes starting way easier.",
    },
  ],
  ParkingLot: [
    {
      title: "The Parking Lot 💡",
      body: "Ideas land here so they don't clutter your tasks. Missing something? Check here first.",
    },
  ],
  Birthdays: [
    {
      title: "Birthdays 🎂",
      body: "Never miss a birthday text again — get a reminder on the day and a draft you can send in one tap.",
    },
  ],
};