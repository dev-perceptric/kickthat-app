import { useEffect } from 'react';
import { AppState } from 'react-native';

import { sharedStatus } from '@/lib/share';
import { useProgress } from '@/lib/useProgress';
import { saveBackup } from '@/services/backup';
import { onJournalChange } from '@/services/journal';
import { refreshPeople, sendStatus } from '@/services/people';
import { subscribe, useApp } from '@/store/app';

const STATUS_DELAY_MS = 3000;
const BACKUP_DELAY_MS = 20_000;

/** Sends buddies the shared day count when it changes. */
const useStatus = (): void => {
  const online = useApp((s) => s.online);
  const doneDays = useApp((s) => s.doneDays);
  const { focus } = useProgress();
  const body = online.on ? JSON.stringify(sharedStatus({ online, focus, doneDays })) : null;

  useEffect(() => {
    if (!body) return;
    const send = () => sendStatus(JSON.parse(body)).catch(() => undefined);
    const timer = setTimeout(send, STATUS_DELAY_MS);
    // Sends again when the app opens, so a change made offline still gets there.
    const appState = AppState.addEventListener('change', (next) => {
      if (next !== 'active') return;
      send();
      refreshPeople();
    });
    return () => {
      clearTimeout(timer);
      appState.remove();
    };
  }, [body]);

  useEffect(() => {
    if (online.on) refreshPeople();
  }, [online.on]);
};

/** Saves the locked backup a little after each change, and when the app is left. */
const useBackup = (): void => {
  const on = useApp((s) => s.backup.on);
  useEffect(() => {
    if (!on) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(() => saveBackup(), BACKUP_DELAY_MS);
    };
    later();
    const stops = [subscribe(later), onJournalChange(later)];
    const appState = AppState.addEventListener('change', (next) => next !== 'inactive' && saveBackup());
    return () => {
      clearTimeout(timer);
      stops.forEach((stop) => stop());
      appState.remove();
    };
  }, [on]);
};

export const useOnlineSync = (): void => {
  useStatus();
  useBackup();
};
