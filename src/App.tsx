import { useState } from 'react';
import { Home, Clock, BarChart2, Settings } from 'lucide-react';
import { useStore } from './hooks/useStore';
import { HomePage } from './pages/HomePage';
import { HistoryPage } from './pages/HistoryPage';
import { ReportPage } from './pages/ReportPage';
import { SettingsPage } from './pages/SettingsPage';
import type { TabId } from './types';
import styles from './App.module.scss';

export function App() {
  const [tab, setTab] = useState<TabId>('home');
  const store = useStore();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.icon}>🍼</span>
        <h1>{store.state.babyName} Tracker</h1>
      </header>

      <main className={styles.main}>
        {tab === 'home' && (
          <HomePage
            state={store.state}
            onLogFeed={store.logFeed}
            onStartSleep={store.startSleep}
            onEndSleep={store.endSleep}
            onCancelSleep={store.cancelSleep}
            onDeleteEvent={store.deleteEvent}
          />
        )}
        {tab === 'history' && (
          <HistoryPage events={store.state.events} onDeleteEvent={store.deleteEvent} />
        )}
        {tab === 'report' && (
          <ReportPage events={store.state.events} babyName={store.state.babyName} />
        )}
        {tab === 'settings' && (
          <SettingsPage
            state={store.state}
            onSetBabyName={store.setBabyName}
            onClearAll={store.clearAll}
          />
        )}
      </main>

      <nav className={styles.nav}>
        {(
          [
            { id: 'home', Icon: Home, label: 'בית' },
            { id: 'history', Icon: Clock, label: 'היסטוריה' },
            { id: 'report', Icon: BarChart2, label: 'דוח' },
            { id: 'settings', Icon: Settings, label: 'הגדרות' },
          ] as const
        ).map(({ id, Icon, label }) => (
          <button
            key={id}
            className={`${styles.navBtn} ${tab === id ? styles.active : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
