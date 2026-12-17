export const START_MIN = 23 * 60 + 47; // 11:47 PM
export const END_MIN = 30 * 60; // 6:00 AM next day
export const TOTAL_NIGHT_MIN = END_MIN - START_MIN; // 373

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function clockParts(totalMin: number) {
  const mod = ((Math.floor(totalMin) % 1440) + 1440) % 1440;
  const h24 = Math.floor(mod / 60);
  const m = mod % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return {
    h24,
    m,
    ampm,
    label: `${h12}:${String(m).padStart(2, '0')} ${ampm}`,
    short: `${h12}:${String(m).padStart(2, '0')}`,
    ampmShort: ampm,
    hourLabel: `${h12} ${ampm}`,
  };
}

export function clockLabel(totalMin: number): string {
  return clockParts(totalMin).label;
}

export interface DateInfo {
  weekday: string;
  month: string;
  day: number;
  full: string;
  short: string;
}

export function dateInfo(base: Date, dayOffset: number): DateInfo {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + dayOffset);
  const weekday = DAYS[d.getDay()];
  const month = MONTHS[d.getMonth()];
  const day = d.getDate();
  return { weekday, month, day, full: `${weekday}, ${month} ${day}`, short: `${weekday.slice(0, 3)}, ${month.slice(0, 3)} ${day}` };
}

export function timeAgoLabel(totalMin: number): string {
  const c = clockParts(totalMin);
  return `${c.short} ${c.ampm}`;
}

export function formatDuration(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const mm = m % 60;
  if (h === 0) return `${mm}m`;
  return `${h}h ${String(mm).padStart(2, '0')}m`;
}

export function hoursUntilAlarm(totalMin: number): string {
  // Minutes from "now" to the next 6:00 AM wake-up alarm.
  const mod = ((Math.floor(totalMin) % 1440) + 1440) % 1440;
  let target = 6 * 60;
  if (target <= mod) target += 1440;
  const diff = target - mod;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function formatCount(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1).replace(/\.0$/, '') + 'M';
  if (n >= 10_000) return (n / 1000).toFixed(0) + 'K';
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toLocaleString('en-US');
}

export function formatFullCount(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}
