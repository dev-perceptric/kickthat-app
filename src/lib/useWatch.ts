import { useEffect } from 'react';
import { AppState } from 'react-native';

import { screenTime } from '@/services/screenTime';
import { actions, saveState, useApp } from '@/store/app';

/** Saves urges beaten on the Watch. Runs once, at the root. */
export const useWatch = (): void => {
  // Without a habit there is nothing to count them for, so they wait.
  const hasHabit = useApp((s) => s.onboarded && s.focus !== null);

  useEffect(() => {
    if (!hasHabit) return;
    const collect = () => {
      const wins = screenTime.takeWatchWins();
      if (wins.length === 0) return;
      actions.logWatchWins(wins);
      // The native side has let go of them, so don't wait for the usual delayed save.
      saveState();
    };
    collect();
    const stop = screenTime.onWatch(collect);
    const appState = AppState.addEventListener('change', (next) => next === 'active' && collect());
    return () => {
      stop();
      appState.remove();
    };
  }, [hasHabit]);
};
