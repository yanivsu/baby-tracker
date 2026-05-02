import { Trash2 } from 'lucide-react';
import type { BabyEvent } from '../types';
import { fmtDateTime, fmtDuration } from '../utils/date';
import styles from './EventItem.module.scss';

interface Props {
  event: BabyEvent;
  onDelete: (id: string) => void;
}

export function EventItem({ event, onDelete }: Props) {
  const handleDelete = () => {
    if (confirm('למחוק רשומה זו?')) onDelete(event.id);
  };

  const isFeed = event.type === 'feed';

  return (
    <div className={`${styles.item} ${isFeed ? styles.feed : styles.sleep}`}>
      <div className={styles.dot} />
      <div className={styles.content}>
        {isFeed ? (
          <>
            <span className={styles.label}>האכלה</span>
            {event.ml && <span className={styles.meta}>{event.ml} מ&quot;ל</span>}
            {event.note && <span className={styles.meta}>{event.note}</span>}
          </>
        ) : (
          <>
            <span className={styles.label}>שינה</span>
            <span className={styles.meta}>{fmtDuration(event.durationMs)}</span>
            <span className={styles.meta}>עד {fmtDateTime(event.endTs)}</span>
          </>
        )}
        <div className={styles.time}>{fmtDateTime(event.ts)}</div>
      </div>
      <button className={styles.deleteBtn} onClick={handleDelete} aria-label="מחק">
        <Trash2 size={14} />
      </button>
    </div>
  );
}
