import { useState, useCallback } from 'react';
import type { AppState, FeedEvent, SleepEvent } from '../types';
import { loadState, saveState, clearState } from '../utils/storage';

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useStore() {
  const [state, setState] = useState<AppState>(loadState);

  const update = useCallback((updater: (prev: AppState) => AppState) => {
    setState(prev => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }, []);

  const logFeed = useCallback(
    (ts: number, ml: number | null, note: string | null) => {
      const event: FeedEvent = { id: uid(), type: 'feed', ts, ml, note };
      update(s => ({ ...s, events: [event, ...s.events] }));
    },
    [update],
  );

  const startSleep = useCallback(
    (ts: number) => {
      update(s => ({ ...s, activeSleepStart: ts }));
    },
    [update],
  );

  const endSleep = useCallback(
    (endTs: number) => {
      update(s => {
        if (!s.activeSleepStart) return s;
        const event: SleepEvent = {
          id: uid(),
          type: 'sleep',
          ts: s.activeSleepStart,
          endTs,
          durationMs: endTs - s.activeSleepStart,
        };
        return { ...s, activeSleepStart: null, events: [event, ...s.events] };
      });
    },
    [update],
  );

  const cancelSleep = useCallback(() => {
    update(s => ({ ...s, activeSleepStart: null }));
  }, [update]);

  const deleteEvent = useCallback(
    (id: string) => {
      update(s => ({ ...s, events: s.events.filter(e => e.id !== id) }));
    },
    [update],
  );

  const setBabyName = useCallback(
    (name: string) => {
      update(s => ({ ...s, babyName: name }));
    },
    [update],
  );

  const clearAll = useCallback(() => {
    clearState();
    setState(loadState());
  }, []);

  return {
    state,
    logFeed,
    startSleep,
    endSleep,
    cancelSleep,
    deleteEvent,
    setBabyName,
    clearAll,
  } as const;
}
