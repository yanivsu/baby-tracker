export type EventType = 'feed' | 'sleep';

export interface FeedEvent {
  id: string;
  type: 'feed';
  ts: number;
  ml: number | null;
  note: string | null;
}

export interface SleepEvent {
  id: string;
  type: 'sleep';
  ts: number;
  endTs: number;
  durationMs: number;
}

export type BabyEvent = FeedEvent | SleepEvent;

export interface AppState {
  events: BabyEvent[];
  activeSleepStart: number | null;
  babyName: string;
}

export type TabId = 'home' | 'history' | 'report' | 'settings';
