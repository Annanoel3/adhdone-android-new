// Shared alert sound library — used by the Pomodoro timer, the 5-minute Sprint,
// the Launchpad and the Focus Rooms, so all of them offer the exact same set of
// sounds from this one list.
// The files live in Base44's own file storage, next to the alarm sounds
// (Dec 18 2026). Before that they sat on a free Supabase project, which
// Supabase pauses after a week of low activity (Jun 15 and Nov 7 2026), and a
// paused project serves nothing. Each file here is a byte-for-byte copy.
const SOUND_BASE = 'https://media.base44.com/files/public/68dd79726fce6eca73056b9b/';
export const COMPLETION_SOUNDS = {
  joyful_melody: { name: "Joyful Melody", url: SOUND_BASE + "87d447d607d37f0a77b97613eed0d8d2_chime-joyful-melody.wav" },
  piano_melody: { name: "Piano Melody", url: SOUND_BASE + "8f749acc893c2e6bcea4ea5c6b1889c2_chime-piano-melody.mp3" },
  short_notification: { name: "Short Notification", url: SOUND_BASE + "1c7676b0e8180ae7bb46b7e47dbd4f79_chime-short-notification.wav" },
  short_piano: { name: "Short Piano Notification", url: SOUND_BASE + "96da03892db2ec785e8e34b57495a2ef_chime-short-piano.mp3" },
  applause: { name: "Applause", url: SOUND_BASE + "bf2d27149edcbfe8372fe3aaf686514c_chime-applause.wav" },
  jr_station: { name: "JR Station Notification", url: SOUND_BASE + "4cb1ab4e55df28a5b6891b470860a34a_chime-jr-station.mp3" },
  jr_station_3: { name: "JR Station Notification 3", url: SOUND_BASE + "b7ae5f6512a7cfc362412fb004721010_chime-jr-station-3.mp3" },
  jr_osaka_loop: { name: "JR Osaka Loop", url: SOUND_BASE + "234373008efbab74cf049a6a40a88aec_chime-jr-osaka-loop.mp3" },
  jr_morning_tranquility: { name: "JR Morning Tranquility", url: SOUND_BASE + "fc086c8261449a290bd6b5279428d903_chime-jr-morning-tranquility.mp3" },
  jr_flower_shop: { name: "JR Flower Shop", url: SOUND_BASE + "0aeb6064a4c0d375d1516823fc59e9da_chime-jr-flower-shop.mp3" },
};

export const LAUNCH_SOUND_KEY = 'launch_alert_sound';

export function getLaunchAlertSound() {
  const key = localStorage.getItem(LAUNCH_SOUND_KEY);
  return COMPLETION_SOUNDS[key] ? key : 'joyful_melody';
}