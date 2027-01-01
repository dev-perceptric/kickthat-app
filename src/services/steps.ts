import { Pedometer } from 'expo-sensors';
import { Platform } from 'react-native';

import { actions, getState } from '@/store/app';

const readSteps = async (): Promise<number> => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return (await Pedometer.getStepCountAsync(start, new Date())).steps;
};

/** Adds minutes for today's steps. Only runs for people who turned walking on. */
export const syncSteps = async (): Promise<void> => {
  // Android can't read past steps, and the web has no step counter.
  if (Platform.OS !== 'ios' || !getState().walk) return;
  try {
    actions.earnSteps(await readSteps());
  } catch {
    // Motion access can be turned off in Settings at any time. Steps then stay as they were.
  }
};

/** Asks for motion access. Returns false when it isn't available or wasn't allowed. */
export const startWalking = async (): Promise<boolean> => {
  if (Platform.OS !== 'ios' || !(await Pedometer.isAvailableAsync())) return false;
  const { granted } = await Pedometer.requestPermissionsAsync();
  actions.setWalk(granted);
  if (granted) await syncSteps();
  return granted;
};
