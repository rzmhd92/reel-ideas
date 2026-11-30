// Calendar dates as "YYYY-MM-DD" strings, always in India time (SPEC: dates stored as IST).

const IST = "Asia/Kolkata";

export function todayIST(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function asUTC(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

export function addDays(iso: string, days: number): string {
  const d = asUTC(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isISODate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = asUTC(value);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export type PresetDates = { today: string; thisWeek: string; nextWeek: string };

/** "This week" = the next Sunday strictly after today; "Next week" = 7 days after that. */
export function presetDates(today: string = todayIST()): PresetDates {
  const dayOfWeek = asUTC(today).getUTCDay(); // 0 = Sunday
  const thisWeek = addDays(today, 7 - dayOfWeek);
  return { today, thisWeek, nextWeek: addDays(thisWeek, 7) };
}

/** "Sun 6 Dec", plus the year when it isn't the current one. */
export function formatDate(iso: string, today: string = todayIST()): string {
  const base = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(asUTC(iso));
  return iso.slice(0, 4) === today.slice(0, 4) ? base : `${base} ${iso.slice(0, 4)}`;
}
