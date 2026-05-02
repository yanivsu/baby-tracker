import type { AppState } from '../types';

const KEY = 'baby_tracker_v1';

const defaultState: AppState = {
  events: [],
  activeSleepStart: null,
  babyName: 'התינוק',
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState;
    return { ...defaultState, ...JSON.parse(raw) };
  } catch {
    return defaultState;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    console.error('Failed to save state');
  }
}

export function clearState(): void {
  localStorage.removeItem(KEY);
}
