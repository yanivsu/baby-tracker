import { useState, useMemo } from 'react';
import { startOfDay, subDays } from 'date-fns';
import type { BabyEvent } from '../types';
import { fmtDuration } from '../utils/date';
import { exportCSV, generateTextReport } from '../utils/export';
import styles from './ReportPage.module.scss';

interface Props {
  events: BabyEvent[];
  babyName: string;
}

type Range = 'today' | 'week' | 'all';

export function ReportPage({ events, babyName }: Props) {
  const [range, setRange] = useState<Range>('today');
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    
    if (range === 'today') {
      const today = startOfDay(new Date()).getTime();
      return events.filter(e => e.ts >= today);
    }
    if (range === 'week') {
      const weekAgo = subDays(new Date(), 7).getTime();
      return events.filter(e => e.ts >= weekAgo);
    }
    return events;
  }, [events, range]);

  const stats = useMemo(() => {
    const feeds = filtered.filter(e => e.type === 'feed') as Extract<BabyEvent, { type: 'feed' }>[];
    const sleeps = filtered.filter(e => e.type === 'sleep') as Extract<BabyEvent, { type: 'sleep' }>[];
    const totalMl = feeds.reduce((s, e) => s + (e.ml ?? 0), 0);
    const totalSleepMs = sleeps.reduce((s, e) => s + e.durationMs, 0);
    const feedsWithMl = feeds.filter(f => f.ml !== null);
    return {
      feedCount: feeds.length,
      totalMl,
      avgMl: feedsWithMl.length ? Math.round(totalMl / feedsWithMl.length) : 0,
      sleepCount: sleeps.length,
      totalSleepMs,
      avgSleepMs: sleeps.length ? Math.round(totalSleepMs / sleeps.length) : 0,
    };
  }, [filtered]);

  const rangeLabel = range === 'today' ? 'היום' : range === 'week' ? '7 ימים אחרונים' : 'כל הזמן';
  const reportText = generateTextReport(filtered, babyName, rangeLabel);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={styles.page}>
      <div className={styles.filters}>
        {(['today', 'week', 'all'] as Range[]).map(r => (
          <button
            key={r}
            className={`${styles.filterBtn} ${range === r ? styles.active : ''}`}
            onClick={() => setRange(r)}
          >
            {r === 'today' ? 'היום' : r === 'week' ? '7 ימים' : 'הכל'}
          </button>
        ))}
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statBox}>
          <div className={styles.statLabel}>האכלות</div>
          <div className={`${styles.statValue} ${styles.green}`}>{stats.feedCount}</div>
        </div>
        <div className={styles.statBox}>
          <div className={styles.statLabel}>סה&quot;כ מ&quot;ל</div>
          <div className={`${styles.statValue} ${styles.green}`}>{stats.totalMl}</div>
        </div>
        <div className={styles.statBox}>
          <div className={styles.statLabel}>ממוצע להאכלה</div>
          <div className={`${styles.statValue} ${styles.green}`}>{stats.avgMl ? `${stats.avgMl}מ"ל` : '—'}</div>
        </div>
        <div className={styles.statBox}>
          <div className={styles.statLabel}>שינות</div>
          <div className={`${styles.statValue} ${styles.blue}`}>{stats.sleepCount}</div>
        </div>
        <div className={styles.statBox}>
          <div className={styles.statLabel}>שינה כוללת</div>
          <div className={`${styles.statValue} ${styles.blue}`}>{stats.totalSleepMs > 0 ? fmtDuration(stats.totalSleepMs) : '—'}</div>
        </div>
        <div className={styles.statBox}>
          <div className={styles.statLabel}>ממוצע שינה</div>
          <div className={`${styles.statValue} ${styles.blue}`}>{stats.avgSleepMs > 0 ? fmtDuration(stats.avgSleepMs) : '—'}</div>
        </div>
      </div>

      <pre className={styles.reportPre}>{reportText}</pre>

      <div className={styles.actions}>
        <button className={styles.actionBtn} onClick={handleCopy}>
          {copied ? '✓ הועתק!' : '📋 העתק דוח'}
        </button>
        <button className={styles.actionBtn} onClick={() => exportCSV(filtered, babyName)}>
          ⬇ ייצוא CSV
        </button>
      </div>
    </div>
  );
}
