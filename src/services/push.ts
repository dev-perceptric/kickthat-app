import Constants from 'expo-constants';
import Storage from 'expo-sqlite/kv-store';
import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { getState, useApp } from '@/store/app';
import { hasPermission } from './notifications';
import { accountId, call } from './online';
import { refreshPeople } from './people';

/** What the server knows: the account and the push address. Kept on the phone, so turning alerts off works after a restart too. */
const SENT_KEY = 'kickthat.push';
type Sent = { account: string | null; token: string };
const readSent = (): Sent | null => JSON.parse(Storage.getItemSync(SENT_KEY) ?? 'null') as Sent | null;

/** Tells the server where to send alerts, or to stop. Does nothing without permission. */
export const syncPush = async (): Promise<void> => {
  const { on, alerts } = getState().online;
  if (!on) {
    Storage.removeItemSync(SENT_KEY);
    return;
  }
  try {
    if (!alerts) {
      const sent = readSent();
      if (sent) await call('forget_push_token', { token: sent.token });
      Storage.removeItemSync(SENT_KEY);
      return;
    }
    if (!(await hasPermission())) return;
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: Constants.expoConfig?.extra?.eas?.projectId });
    const sent = readSent();
    if (sent?.token === token && sent.account === (await accountId())) return;
    await call('save_push_token', { token });
    Storage.setItemSync(SENT_KEY, JSON.stringify({ account: await accountId(), token }));
  } catch (error) {
    // Simulators have no push address, and a phone can be offline. It tries again the next time the app opens.
    console.warn('Alerts are not set up yet', error);
  }
};

/** The screen an alert opens. */
const routeOf = (data: Record<string, unknown> | undefined): Href | null => {
  if (typeof data?.id !== 'string') return null;
  if (data.kind === 'buddy') return { pathname: '/people/buddy/[id]', params: { id: data.id } };
  return data.kind === 'group' ? { pathname: '/people/group/[id]', params: { id: data.id } } : null;
};

/** Keeps alerts set up, and opens the right screen when one is tapped. Runs once, at the root. `ready` means the screens are there. */
export const usePush = (ready: boolean): void => {
  const on = useApp((s) => s.online.on);
  const alerts = useApp((s) => s.online.alerts);
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    syncPush();
    const appState = AppState.addEventListener('change', (next) => next === 'active' && syncPush());
    const received = Notifications.addNotificationReceivedListener((notification) => {
      if (routeOf(notification.request.content.data)) refreshPeople();
    });
    return () => {
      appState.remove();
      received.remove();
    };
  }, [on, alerts]);

  useEffect(() => {
    const route = routeOf(response?.notification.request.content.data);
    if (!route || !on || !ready) return;
    Notifications.clearLastNotificationResponse();
    router.navigate(route);
  }, [response, on, ready]);
};
