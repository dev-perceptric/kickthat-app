import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

const EVERY_MS = 15_000;

/** Loads when the screen opens, then every few seconds while it stays open. Pass a stable function. */
export const useLive = (load: () => void): void => {
  useFocusEffect(
    useCallback(() => {
      load();
      const timer = setInterval(load, EVERY_MS);
      return () => clearInterval(timer);
    }, [load]),
  );
};
