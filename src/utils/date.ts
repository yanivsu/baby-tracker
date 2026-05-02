import { format, formatDistanceToNow, startOfDay, isToday, isYesterday } from 'date-fns';
import { he } from 'date-fns/locale';

export function fmtTime(ts: number): string {
  return format(ts, 'HH:mm');
}

export function fmtDate(ts: number): string {
  const d = new Date(ts);
  if (isToday(d)) return 'היום';
  if (isYesterday(d)) return 'אתמול';
  return format(d, 'dd/MM/yyyy');
}

export function fmtDateTime(ts: number): string {
  return `${fmtDate(ts)} ${fmtTime(ts)}`;
}

export function fmtDuration(ms: number): string {
  const totalMin = Math.round(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0 && m > 0) return `${h}ש׳ ${m}ד׳`;
  if (h > 0) return `${h}ש׳`;
  return `${m}ד׳`;
}

export function timeAgo(ts: number): string {
  return formatDistanceToNow(ts, { addSuffix: true, locale: he });
}

export function toLocalInputValue(ts: number): string {
  const d = new Date(ts);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function nowLocalInputValue(): string {
  return toLocalInputValue(Date.now());
}

export function startOfToday(): number {
  return startOfDay(new Date()).getTime();
}

export function groupByDay(timestamps: number[]): Record<string, number[]> {
  return timestamps.reduce<Record<string, number[]>>((acc, ts) => {
    const key = format(ts, 'yyyy-MM-dd');
    if (!acc[key]) acc[key] = [];
    acc[key].push(ts);
    return acc;
  }, {});
}
