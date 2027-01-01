import type { TRIGGERS } from '@/data/habits';

/** Short coaching notes, one for each day of the week. They show on the lock screen, so they never name a habit. */
export const NOTES = [
  'A hard moment passes, even when it feels like it will stay. Try one slow breath now.',
  'Getting up and changing rooms can help, because a new place breaks the pattern.',
  'Think back to why you started. Your reason is saved in the app if you want to read it.',
  'Hungry, tired or stressed? Looking after that first often makes the rest easier.',
  'You only need to handle the next 10 minutes. The rest can wait.',
  'A text to a friend can lift your mood, and you can talk about anything.',
  'One rough moment never erases your good days. They all still count.',
] as const;

/** When each trigger tends to hit, as "HH:MM". The first picked trigger on this list sets the time. */
export const NOTE_TIMES: Partial<Record<(typeof TRIGGERS)[number], string>> = {
  'Late night': '22:15',
  'In bed': '22:15',
  'After work': '17:15',
  'With friends': '18:15',
  Lonely: '20:15',
  Bored: '19:15',
  Stressed: '14:15',
};

export const DEFAULT_NOTE_TIME = '16:15';
