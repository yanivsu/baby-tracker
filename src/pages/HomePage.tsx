import { useState, useEffect } from 'react';
import { Moon, Sun, Milk } from 'lucide-react';
import type { AppState } from '../types';
import { StatCard } from '../components/StatCard';
import { EventItem } from '../components/EventItem';
import { startOfToday, fmtDuration, nowLocalInputValue, timeAgo } from '../utils/date';
import styles from './HomePage.module.scss';

interface Props {
  state: AppState;
  onLogFeed: (ts: number, ml: number | null, note: string | null) => void;
  onStartSleep: (ts: number) => void;
  onEndSleep: (endTs: number) => void;
  onCancelSleep: () => void;
  onDeleteEvent: (id: string) => void;
}

export function HomePage({ state, onLogFeed, onStartSleep, onEndSleep, onCancelSleep, onDeleteEvent }: Props) {
  const [feedTime, setFeedTime] = useState(nowLocalInputValue);
  const [feedMl, setFeedMl] = useState('');
  const [feedNote, setFeedNote] = useState('');
  const [sleepStart, setSleepStart] = useState(nowLocalInputValue);
  const [sleepEnd, setSleepEnd] = useState(nowLocalInputValue);
  const [elapsedSleep, setElapsedSleep] = useState('');

  useEffect(() => {
    if (!state.activeSleepStart) return;
    const tick = () => setElapsedSleep(fmtDuration(Date.now() - state.activeSleepStart!));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [state.activeSleepStart]);

  const today = startOfToday();
  const feedsToday = state.events.filter(e => e.type === 'feed' && e.ts >= today);
  const sleepsToday = state.events.filter(e => e.type === 'sleep' && e.ts >= today);
  const mlToday = feedsToday.reduce((s, e) => s + ((e.type === 'feed' ? e.ml : 0) ?? 0), 0);
  const sleepMs = sleepsToday.reduce((s, e) => s + (e.type === 'sleep' ? e.durationMs : 0), 0);

  const lastFeed = state.events.find(e => e.type === 'feed');
  const recentEvents = state.events.slice(0, 8);

  const handleLogFeed = () => {
    if (!feedTime) return;
    const ts = new Date(feedTime).getTime();
    onLogFeed(ts, feedMl ? parseInt(feedMl, 10) : null, feedNote.trim() || null);
    setFeedMl('');
    setFeedNote('');
    setFeedTime(nowLocalInputValue());
  };

  const handleStartSleep = () => {
    onStartSleep(new Date(sleepStart).getTime());
    setSleepEnd(nowLocalInputValue());
  };

  const handleEndSleep = () => {
    const endTs = new Date(sleepEnd).getTime();
    if (endTs <= state.activeSleepStart!) {
      alert('שעת הסיום חייבת להיות אחרי ההתחלה');
      return;
    }
    onEndSleep(endTs);
  };

  return (
    <div className={styles.page}>
      {lastFeed && (
        <div className={styles.lastFeedBanner}>
          <Milk size={14} />
          האכלה אחרונה {timeAgo(lastFeed.ts)}
        </div>
      )}

      {state.activeSleepStart && (
        <div className={styles.sleepingBanner}>
          <span className={styles.sleepDot} />
          <span>{state.babyName} ישן כרגע · {elapsedSleep}</span>
          <button onClick={onCancelSleep} className={styles.cancelBtn}>ביטול</button>
        </div>
      )}

      <div className={styles.statsGrid}>
        <StatCard label="האכלות היום" value={feedsToday.length} accent="green" />
        <StatCard label={`מ"ל היום`} value={mlToday || '—'} accent="green" />
        <StatCard label="שינה היום" value={sleepMs > 0 ? fmtDuration(sleepMs) : '—'} accent="blue" />
        <StatCard
          label="שינה אחרונה"
          value={state.events.find(e => e.type === 'sleep')
            ? fmtDuration((state.events.find(e => e.type === 'sleep') as Extract<typeof state.events[0], { type: 'sleep' }>).durationMs)
            : '—'}
          accent="amber"
        />
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}><Milk size={15} /> רישום האכלה</h2>
        <div className={styles.formRow}>
          <label>שעה</label>
          <input type="datetime-local" value={feedTime} onChange={e => setFeedTime(e.target.value)} />
        </div>
        <div className={styles.formRow}>
          <label>כמות (מ&quot;ל)</label>
          <input type="number" placeholder="120" min={0} max={500} value={feedMl} onChange={e => setFeedMl(e.target.value)} />
        </div>
        <div className={styles.formRow}>
          <label>הערה</label>
          <input type="text" placeholder="שד ימין, פורמולה..." value={feedNote} onChange={e => setFeedNote(e.target.value)} />
        </div>
        <button className={`${styles.btn} ${styles.btnGreen}`} onClick={handleLogFeed}>
          + רשום האכלה
        </button>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}><Moon size={15} /> רישום שינה</h2>
        {!state.activeSleepStart ? (
          <>
            <div className={styles.formRow}>
              <label>שעת התחלה</label>
              <input type="datetime-local" value={sleepStart} onChange={e => setSleepStart(e.target.value)} />
            </div>
            <button className={`${styles.btn} ${styles.btnBlue}`} onClick={handleStartSleep}>
              😴 הלך לישון
            </button>
          </>
        ) : (
          <>
            <div className={styles.formRow}>
              <label>שעת סיום</label>
              <input type="datetime-local" value={sleepEnd} onChange={e => setSleepEnd(e.target.value)} />
            </div>
            <button className={`${styles.btn} ${styles.btnAmber}`} onClick={handleEndSleep}>
              <Sun size={15} /> התעורר
            </button>
          </>
        )}
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>פעילות אחרונה</h2>
        {recentEvents.length === 0 ? (
          <p className={styles.empty}>עדיין אין רשומות</p>
        ) : (
          recentEvents.map(ev => <EventItem key={ev.id} event={ev} onDelete={onDeleteEvent} />)
        )}
      </div>
    </div>
  );
}
