import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Reminders } from '@/store/app';

const PLEDGE_ID = 'kickthat.pledge';
const CHECK_IN_ID = 'kickthat.checkin';

/** Lock-screen words never name the habit. */
const COPY = {
  pledge: { title: 'Good morning', body: 'Make your promise for today.' },
  checkIn: { title: 'How did today go?', body: 'Close the day and keep your streak.' },
} as const;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export const askPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
};

const parseTime = (time: string): { hour: number; minute: number } => {
  const [hour, minute] = time.split(':').map(Number);
  return { hour: hour ?? 0, minute: minute ?? 0 };
};

const daily = (identifier: string, time: string, content: { title: string; body: string }) =>
  Notifications.scheduleNotificationAsync({
    identifier,
    content,
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, ...parseTime(time) },
  });

/** Clears and re-adds the daily reminders to match settings. */
export const syncReminders = async (reminders: Reminders): Promise<void> => {
  if (Platform.OS === 'web') return;
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return;
  await Notifications.cancelScheduledNotificationAsync(PLEDGE_ID).catch(() => undefined);
  await Notifications.cancelScheduledNotificationAsync(CHECK_IN_ID).catch(() => undefined);
  if (reminders.pledge) await daily(PLEDGE_ID, reminders.pledgeTime, COPY.pledge);
  if (reminders.checkIn) await daily(CHECK_IN_ID, reminders.checkInTime, COPY.checkIn);
};
