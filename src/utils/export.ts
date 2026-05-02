import type { BabyEvent } from '../types';
import { fmtDateTime, fmtDuration } from './date';

export function exportCSV(events: BabyEvent[], babyName: string): void {
  const rows = [['תאריך/שעה', 'סוג', 'משך/כמות', 'הערה']];

  for (const ev of events) {
    if (ev.type === 'feed') {
      rows.push([fmtDateTime(ev.ts), 'האכלה', ev.ml ? `${ev.ml} מ"ל` : '', ev.note ?? '']);
    } else {
      rows.push([fmtDateTime(ev.ts), 'שינה', fmtDuration(ev.durationMs), `עד ${fmtDateTime(ev.endTs)}`]);
    }
  }

  const csv = '\uFEFF' + rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${babyName}_tracker_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function generateTextReport(events: BabyEvent[], babyName: string, rangeLabel: string): string {
  if (events.length === 0) return 'אין נתונים לטווח הזה.';

  const feeds = events.filter(e => e.type === 'feed') as Extract<BabyEvent, { type: 'feed' }>[];
  const sleeps = events.filter(e => e.type === 'sleep') as Extract<BabyEvent, { type: 'sleep' }>[];

  const totalMl = feeds.reduce((s, e) => s + (e.ml ?? 0), 0);
  const totalSleepMs = sleeps.reduce((s, e) => s + e.durationMs, 0);
  const avgMl = feeds.length > 0 ? Math.round(totalMl / feeds.filter(f => f.ml !== null).length || 0) : 0;

  const lines = [
    `דוח ${babyName} — ${rangeLabel}`,
    '─'.repeat(32),
    '',
    `האכלות:`,
    `  סה"כ: ${feeds.length}`,
    `  כמות כוללת: ${totalMl} מ"ל`,
    feeds.filter(f => f.ml !== null).length > 0 ? `  ממוצע להאכלה: ${avgMl} מ"ל` : '',
    '',
    `שינה:`,
    `  סה"כ שינות: ${sleeps.length}`,
    `  זמן שינה כולל: ${fmtDuration(totalSleepMs)}`,
    sleeps.length > 0 ? `  ממוצע שינה: ${fmtDuration(Math.round(totalSleepMs / sleeps.length))}` : '',
    '',
    '─'.repeat(32),
    'פירוט אירועים:',
    '',
    ...events.map(ev => {
      if (ev.type === 'feed') {
        const ml = ev.ml ? ` · ${ev.ml} מ"ל` : '';
        const note = ev.note ? ` · ${ev.note}` : '';
        return `🍼 ${fmtDateTime(ev.ts)}${ml}${note}`;
      } else {
        return `😴 ${fmtDateTime(ev.ts)} → ${fmtDateTime(ev.endTs)} (${fmtDuration(ev.durationMs)})`;
      }
    }),
  ].filter(l => l !== undefined);

  return lines.join('\n');
}
