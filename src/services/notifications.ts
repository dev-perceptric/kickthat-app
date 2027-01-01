import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { tr } from '@/i18n';
import type { TRIGGERS } from '@/data/habits';
import { DEFAULT_NOTE_TIME, NOTE_TIMES, NOTES } from '@/data/notes';
import { hourCounts, momentsFrom, riskyWindow } from '@/lib/insights';
import { getState } from '@/store/app';

const PLEDGE_ID = 'kickthat.pledge';
const CHECK_IN_ID = 'kickthat.checkin';
const TRIAL_ID = 'kickthat.trial';
const noteId = (index: number): string => `kickthat.note.${index}`;
const MS_PER_DAY = 86_400_000;

/** Lock-screen words never name the habit. */
const COPY = {
  pledge: { title: 'Good morning', body: 'Make your promise for today.' },
  checkIn: { title: 'How did today go?', body: 'Close the day and check in.' },
  trial: { title: 'Your free trial ends tomorrow', body: 'To avoid being charged, cancel today in Settings. Want to stay? There is nothing to do.' },
} as const;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export const hasPermission = async (): Promise<boolean> => Platform.OS !== 'web' && (await Notifications.getPermissionsAsync()).granted;

export const askPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return false;
  if (await hasPermission()) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
};

const parseTime = (time: string): { hour: number; minute: number } => {
  const [hour, minute] = time.split(':').map(Number);
  return { hour: hour ?? 0, minute: minute ?? 0 };
};

const daily = (identifier: string, time: string, content: { title: string; body: string }) =>
  Notifications.scheduleNotificationAsync({
    identifier,
    content: { title: tr(content.title), body: tr(content.body) },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, ...parseTime(time) },
  });

const cancel = (identifier: string): Promise<void> => Notifications.cancelScheduledNotificationAsync(identifier).catch(() => undefined);

/** The start of their hardest hours once there is enough to go on, or a guess from the triggers they picked. */
const noteTime = (triggers: string[]): string => {
  const { urges, slips } = getState();
  const risky = riskyWindow(hourCounts(momentsFrom(urges, slips)));
  if (risky) return `${risky.start}:00`;
  const picked = (Object.keys(NOTE_TIMES) as (typeof TRIGGERS)[number][]).find((trigger) => triggers.includes(trigger));
  return (picked && NOTE_TIMES[picked]) ?? DEFAULT_NOTE_TIME;
};

const sync = async (): Promise<void> => {
  const { reminders, triggers, plus } = getState();
  await Promise.all([PLEDGE_ID, CHECK_IN_ID, ...NOTES.map((_, index) => noteId(index))].map(cancel));
  if (reminders.pledge) await daily(PLEDGE_ID, reminders.pledgeTime, COPY.pledge);
  if (reminders.checkIn) await daily(CHECK_IN_ID, reminders.checkInTime, COPY.checkIn);
  if (!plus || !reminders.notes) return;
  const time = parseTime(noteTime(triggers));
  await Promise.all(
    NOTES.map((body, index) =>
      Notifications.scheduleNotificationAsync({
        identifier: noteId(index),
        content: { title: tr('A note for you'), body: tr(body) },
        // Weekdays run from 1 (Sunday) to 7.
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: index + 1, ...time },
      }),
    ),
  );
};

let queue: Promise<void> = Promise.resolve();

/** Clears and re-adds every repeating reminder to match settings. Calls run one at a time, so quick taps can't overlap. */
export const syncReminders = (): Promise<void> => {
  queue = queue.then(async () => {
    if (await hasPermission()) await sync();
  }).catch(() => undefined);
  return queue;
};

/** Reminds someone a day before their trial turns into a paid plan. Returns false when notifications are off. */
export const scheduleTrialReminder = async (endsAt: Date): Promise<boolean> => {
  const remindAt = new Date(endsAt.getTime() - MS_PER_DAY);
  if (remindAt.getTime() <= Date.now() || !(await askPermission())) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: TRIAL_ID,
    content: { title: tr(COPY.trial.title), body: tr(COPY.trial.body) },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: remindAt },
  });
  return true;
};

export const cancelTrialReminder = async (): Promise<void> => {
  if (Platform.OS !== 'web') await cancel(TRIAL_ID);
};

/** Used when someone deletes their data. The trial reminder stays, because their subscription does too. */
export const clearReminders = (): void => {
  if (Platform.OS === 'web') return;
  queue = queue.then(async () => {
    await Promise.all([PLEDGE_ID, CHECK_IN_ID, ...NOTES.map((_, index) => noteId(index))].map(cancel));
  }).catch(() => undefined);
};
