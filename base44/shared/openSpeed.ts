// HOW LONG THE APP TOOK TO OPEN, from the record (FAST OPEN, Dec 9 2026).
//
// Anna, Dec 9 2026: "Adhdone seems to be loading way slower than usual even
// though i have service". That morning it could only be measured from her PC,
// by hand, after the fact. Now each start of the app writes one `open_timing`
// event per page (src/lib/fastOpen.js): how long until the fresh list was on
// screen, how many tasks, whether a saved copy was shown first and how fast.
// This reads those events: per day and page, and hour by hour for the last
// two days, in Central time. Numbers only; an event holds no task and no name.
//
// Pure: rows in, counts out. Tests: docs/smart-reminders/fastOpen.test.ts

const SLOW_MS = 5000;

function utcMs(v: any): number {
  if (!v) return NaN;
  const s = String(v);
  return Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
}

function localParts(ms: number, tz: string): { day: string; hour: string } {
  try {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false }).formatToParts(new Date(ms));
    const get = (t: string) => p.find((x) => x.type === t)?.value || '';
    const hour = get('hour') === '24' ? '00' : get('hour');
    return { day: `${get('year')}-${get('month')}-${get('day')}`, hour };
  } catch {
    const d = new Date(ms - 6 * 3600000).toISOString();
    return { day: d.slice(0, 10), hour: d.slice(11, 13) };
  }
}

// The value a given share of the list is at or under (0.5 = the middle one).
export function atShare(list: number[], share: number): number | null {
  const v = list.filter(Number.isFinite).slice().sort((a, b) => a - b);
  if (!v.length) return null;
  return v[Math.min(v.length - 1, Math.max(0, Math.ceil(share * v.length) - 1))];
}

const secs = (v: number | null) => (v === null ? null : Math.round(v / 100) / 10);

function sumUp(rows: any[]) {
  const fresh = rows.filter((r) => r?.props?.failed !== true).map((r) => Number(r?.props?.ms)).filter(Number.isFinite);
  const savedFirst = rows.filter((r) => Number.isFinite(Number(r?.props?.saved_ms)) && r?.props?.saved_ms !== null);
  return {
    opens: rows.length,
    typical_s: secs(atShare(fresh, 0.5)),
    slow_one_in_ten_s: secs(atShare(fresh, 0.9)),
    over_5s: fresh.filter((v) => v > SLOW_MS).length,
    failed: rows.filter((r) => r?.props?.failed === true).length,
    saved_list_first: savedFirst.length,
    saved_list_typical_ms: atShare(savedFirst.map((r) => Number(r.props.saved_ms)), 0.5),
    people: new Set(rows.map((r) => String(r?.user_email || '')).filter(Boolean)).size,
  };
}

// eventRows: AppEvent 'open_timing' rows. nowMs: when it is read.
export function readOpenSpeed(eventRows: any[], nowMs: number, tz = 'America/Chicago') {
  const byDayPage: Record<string, any[]> = {};
  const byHour: Record<string, any[]> = {};
  let read = 0;
  for (const r of eventRows || []) {
    const at = utcMs(r?.created_date);
    const page = String(r?.props?.page || '');
    if (!Number.isFinite(at) || !page) continue;
    read++;
    const { day, hour } = localParts(at, tz);
    (byDayPage[`${day} ${page}`] ||= []).push(r);
    if (nowMs - at <= 48 * 3600000) (byHour[`${day} ${hour}:00`] ||= []).push(r);
  }
  const lines = (groups: Record<string, any[]>) => Object.keys(groups).sort().reverse().map((k) => ({ when: k, ...sumUp(groups[k]) }));
  return {
    opens_read: read,
    how_to_read: [
      'typical_s: half of the opens had the fresh list on screen within this many seconds. slow_one_in_ten_s: one open in ten took at least this long.',
      'saved_list_first: opens where the list saved on the phone was shown before the fresh one arrived, and how fast that was.',
      'An open is counted once per page per start of the app. All times Central.',
    ],
    by_day_and_page: lines(byDayPage),
    last_two_days_by_hour: lines(byHour),
  };
}
