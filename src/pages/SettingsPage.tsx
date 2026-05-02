import { useState } from 'react';
import type { AppState } from '../types';
import styles from './SettingsPage.module.scss';

interface Props {
  state: AppState;
  onSetBabyName: (name: string) => void;
  onClearAll: () => void;
}

export function SettingsPage({ state, onSetBabyName, onClearAll }: Props) {
  const [name, setName] = useState(state.babyName);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (!name.trim()) return;
    onSetBabyName(name.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    if (confirm('בטוח? כל הנתונים יימחקו ולא ניתן לשחזר.')) {
      onClearAll();
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.cardTitle}>שם התינוק</div>
        <input
          type="text"
          className={styles.input}
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="הכנס שם"
        />
        <button className={`${styles.btn} ${styles.btnGreen}`} onClick={handleSave}>
          {saved ? '✓ נשמר!' : 'שמור'}
        </button>
      </div>

      <div className={styles.card}>
        <div className={styles.cardTitle}>סטטיסטיקות</div>
        <div className={styles.statsRow}>
          <span className={styles.statsLabel}>סה&quot;כ רשומות</span>
          <span className={styles.statsValue}>{state.events.length}</span>
        </div>
        <div className={styles.statsRow}>
          <span className={styles.statsLabel}>האכלות</span>
          <span className={styles.statsValue}>{state.events.filter(e => e.type === 'feed').length}</span>
        </div>
        <div className={styles.statsRow}>
          <span className={styles.statsLabel}>שינות</span>
          <span className={styles.statsValue}>{state.events.filter(e => e.type === 'sleep').length}</span>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardTitle}>ניקוי נתונים</div>
        <p className={styles.warn}>פעולה זו לא ניתנת לביטול</p>
        <button className={`${styles.btn} ${styles.btnDanger}`} onClick={handleClear}>
          מחק את כל הנתונים
        </button>
      </div>

      <p className={styles.footer}>Baby Tracker · v1.0 · localStorage only</p>
    </div>
  );
}
