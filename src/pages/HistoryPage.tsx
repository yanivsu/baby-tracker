import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import type { BabyEvent } from '../types';
import { EventItem } from '../components/EventItem';
import styles from './HistoryPage.module.scss';

interface Props {
  events: BabyEvent[];
  onDeleteEvent: (id: string) => void;
}

type Filter = 'all' | 'feed' | 'sleep';

export function HistoryPage({ events, onDeleteEvent }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [dateFilter, setDateFilter] = useState('');

  const filtered = useMemo(() => {
    return events.filter(ev => {
      if (filter !== 'all' && ev.type !== filter) return false;
      if (dateFilter) {
        const evDate = format(ev.ts, 'yyyy-MM-dd');
        if (evDate !== dateFilter) return false;
      }
      return true;
    });
  }, [events, filter, dateFilter]);

  const grouped = useMemo(() => {
    const groups: Record<string, BabyEvent[]> = {};
    for (const ev of filtered) {
      const key = format(ev.ts, 'yyyy-MM-dd');
      if (!groups[key]) groups[key] = [];
      groups[key].push(ev);
    }
    return Object.entries(groups).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [filtered]);

  function dayLabel(dateStr: string): string {
    const d = new Date(dateStr);
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
    if (dateStr === today) return 'היום';
    if (dateStr === yesterday) return 'אתמול';
    return format(d, 'dd/MM/yyyy');
  }

  return (
    <div className={styles.page}>
      <div className={styles.filters}>
        {(['all', 'feed', 'sleep'] as Filter[]).map(f => (
          <button
            key={f}
            className={`${styles.filterBtn} ${filter === f ? styles.active : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'הכל' : f === 'feed' ? '🍼 האכלות' : '😴 שינה'}
          </button>
        ))}
      </div>
      <input
        type="date"
        className={styles.dateFilter}
        value={dateFilter}
        onChange={e => setDateFilter(e.target.value)}
      />

      {grouped.length === 0 ? (
        <p className={styles.empty}>אין רשומות</p>
      ) : (
        grouped.map(([date, evs]) => (
          <div key={date} className={styles.group}>
            <div className={styles.groupHeader}>{dayLabel(date)} · {evs.length} רשומות</div>
            {evs.map(ev => <EventItem key={ev.id} event={ev} onDelete={onDeleteEvent} />)}
          </div>
        ))
      )}
    </div>
  );
}
