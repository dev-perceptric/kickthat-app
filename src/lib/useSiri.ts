import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { screenTime } from '@/services/screenTime';
import { useApp } from '@/store/app';

const BREATHE: Href = { pathname: '/listen/[id]', params: { id: 'breathe' } };

/** Opens the screen that Siri, Shortcuts or Control Center asked for. Runs once, at the root. */
export const useSiri = (ready: boolean): void => {
  const onboarded = useApp((s) => s.onboarded);
  const hasHabit = useApp((s) => s.habits.length > 0);

  useEffect(() => {
    if (!ready || !onboarded) return;
    const routes: Record<string, Href> = {
      // Someone who came to support a buddy has no habit for the Urge screen, so they get the calm voice.
      urge: hasHabit ? '/urge' : BREATHE,
      breathe: BREATHE,
      focus: '/focus',
    };
    const go = () => {
      const route = routes[screenTime.takeRoute()];
      if (route) router.navigate(route);
    };
    go();
    const stop = screenTime.onRoute(go);
    const appState = AppState.addEventListener('change', (next) => next === 'active' && go());
    return () => {
      stop();
      appState.remove();
    };
  }, [ready, onboarded, hasHabit]);
};
