export const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

const pad = (n: number) => String(n).padStart(2, "0");

/** ローカル日付を YYYY-MM-DD で返す */
export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayStr(): string {
  return toDateStr(new Date());
}

export function parseDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(s: string, n: number): string {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

export function weekday(s: string): number {
  return parseDate(s).getDay();
}

export function monthKey(s: string): string {
  return s.slice(0, 7);
}

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export function firstOfNextMonth(s: string): string {
  return `${addMonths(monthKey(s), 1)}-01`;
}

export function endOfMonth(s: string): string {
  const d = parseDate(s);
  return toDateStr(new Date(d.getFullYear(), d.getMonth() + 1, 0));
}

export function minToTime(min: number): string {
  return `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
}

export function timeToMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** 2026-12-03 → 12/3(木) */
export function fmtDate(s: string, withYear = false): string {
  const d = parseDate(s);
  const base = `${d.getMonth() + 1}/${d.getDate()}(${WEEKDAYS[d.getDay()]})`;
  return withYear ? `${d.getFullYear()}/${base}` : base;
}

/** 2026-12-03 → 2026年12月3日(木) */
export function fmtDateLong(s: string): string {
  const d = parseDate(s);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日(${WEEKDAYS[d.getDay()]})`;
}

export function fmtMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${y}年${m}月`;
}

/** ISO 日時 → 12/3 14:05 */
export function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fmtDateTimeFull(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** date + minutes → Date */
export function slotDate(date: string, min: number): Date {
  const d = parseDate(date);
  d.setMinutes(min);
  return d;
}

export function nowMinutes(): number {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}

export function isoAt(date: string, min: number): string {
  return slotDate(date, min).toISOString();
}

export function relativeDayLabel(s: string): string {
  const t = todayStr();
  if (s === t) return "今日";
  if (s === addDays(t, 1)) return "明日";
  if (s === addDays(t, 2)) return "明後日";
  return "";
}

/** ISO日時（UTC）をローカル日付 YYYY-MM-DD に変換 */
export function localDate(iso: string): string {
  return toDateStr(new Date(iso));
}
