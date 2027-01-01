import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

const TICK_MS = 60_000;

let now = Date.now();
const listeners = new Set<() => void>();
let stop: (() => void) | undefined;

const tick = (): void => {
  now = Date.now();
  listeners.forEach((listener) => listener());
};

const start = (): (() => void) => {
  const timer = setInterval(tick, TICK_MS);
  const appState = AppState.addEventListener('change', (next) => next === 'active' && tick());
  return () => {
    clearInterval(timer);
    appState.remove();
  };
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  stop ??= start();
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    stop?.();
    stop = undefined;
  };
};

/** The time, refreshed every minute and each time the app opens, so a new day shows without a restart. */
export const useNow = (): number => useSyncExternalStore(subscribe, () => now, () => now);
