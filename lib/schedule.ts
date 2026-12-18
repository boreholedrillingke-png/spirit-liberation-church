// Pure time helpers for the live schedule. No React in here, so they are easy to test.

export type Weekly = { day: number; time: string; title?: string; minutes?: number }; // day: 0 = Sunday ... 6 = Saturday, time: "HH:MM" in the church's time zone
export type Special = { title: string; startsAt: string; minutes?: number }; // startsAt: ISO time with offset, e.g. "2026-12-31T22:00:00-05:00"
export type Schedule = { timeZone: string; weekly: Weekly[]; special: Special[] };
export type Occurrence = { title: string; start: number; end: number };
export type LiveState =
  | { kind: "none" }
  | { kind: "upcoming"; next: Occurrence }
  | { kind: "live"; current: Occurrence };

const DEFAULT_MINUTES = 120;

function offsetMs(ts: number, timeZone: string): number {
  const t = Math.floor(ts / 1000) * 1000;
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(t));
  const g = (k: string) => Number(p.find((x) => x.type === k)?.value);
  return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second")) - t;
}

/** The moment (UTC milliseconds) when the wall clock in `timeZone` reads y-m-d h:mi. */
export function zonedToUtc(y: number, m: number, d: number, h: number, mi: number, timeZone: string): number {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const o1 = offsetMs(guess, timeZone);
  let t = guess - o1;
  const o2 = offsetMs(t, timeZone);
  if (o2 !== o1) t = guess - o2;
  return t;
}

function todayIn(timeZone: string, now: number) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(now));
  const g = (k: string) => Number(p.find((x) => x.type === k)?.value);
  return { y: g("year"), m: g("month"), d: g("day") };
}

export function occurrences(s: Schedule, now: number): Occurrence[] {
  const out: Occurrence[] = [];
  if (s.timeZone) {
    const t = todayIn(s.timeZone, now);
    for (let i = -1; i <= 8; i++) {
      const cal = new Date(Date.UTC(t.y, t.m - 1, t.d + i));
      for (const w of s.weekly) {
        if (cal.getUTCDay() !== w.day) continue;
        const [hh, mm] = w.time.split(":").map(Number);
        const start = zonedToUtc(cal.getUTCFullYear(), cal.getUTCMonth() + 1, cal.getUTCDate(), hh, mm, s.timeZone);
        out.push({ title: w.title || "Live service", start, end: start + (w.minutes ?? DEFAULT_MINUTES) * 60000 });
      }
    }
  }
  for (const e of s.special) {
    const start = Date.parse(e.startsAt);
    if (!Number.isNaN(start)) out.push({ title: e.title, start, end: start + (e.minutes ?? DEFAULT_MINUTES) * 60000 });
  }
  return out.sort((a, b) => a.start - b.start);
}

export function liveState(s: Schedule, now: number): LiveState {
  const occ = occurrences(s, now);
  const current = occ.find((o) => now >= o.start && now < o.end);
  if (current) return { kind: "live", current };
  const next = occ.find((o) => o.start > now);
  return next ? { kind: "upcoming", next } : { kind: "none" };
}

export function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
