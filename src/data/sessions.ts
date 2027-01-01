import type { IconName } from '@/components/Icon';
import cues from './audioCues.json';
import scripts from './audioScripts.json';

export type SessionId = keyof typeof scripts;
export type Session = {
  id: SessionId;
  title: string;
  detail: string;
  icon: IconName;
  file: number;
  /** The ones for hard moments are free forever, like the Urge button. */
  plus: boolean;
};

/** Recorded by `scripts/make-audio.py`. Titles show on the lock screen, so none of them names a habit. */
export const SESSIONS: Session[] = [
  { id: 'wave', title: 'Ride the wave', detail: 'For when an urge is here right now.', icon: 'bolt', file: require('../../assets/audio/wave.m4a'), plus: false },
  { id: 'breathe', title: 'Slow breathing', detail: 'In for four, hold for four, out for six.', icon: 'leaf', file: require('../../assets/audio/breathe.m4a'), plus: false },
  { id: 'after', title: 'After a hard moment', detail: 'A kind voice for after a slip.', icon: 'heart', file: require('../../assets/audio/after.m4a'), plus: false },
  { id: 'morning', title: 'Start your day', detail: 'Picture today, and plan for the hard part.', icon: 'sun', file: require('../../assets/audio/morning.m4a'), plus: true },
  { id: 'sleep', title: 'Drift off', detail: 'Let your body get heavy. It fades out by itself.', icon: 'moon', file: require('../../assets/audio/sleep.m4a'), plus: true },
];

const SECONDS_PER_MINUTE = 60;

/** When each line starts, in seconds. The last number is the full length. */
const timesOf = (id: SessionId): number[] => cues[id];
export const minutesOf = (id: SessionId): number => Math.round((timesOf(id).at(-1) ?? 0) / SECONDS_PER_MINUTE);

/** The words being said, or the last ones said during a pause. */
export const lineAt = (id: SessionId, seconds: number): string => {
  const index = timesOf(id).slice(0, -1).findLastIndex((start) => start <= seconds);
  return String(scripts[id][index]?.[0] ?? '');
};
