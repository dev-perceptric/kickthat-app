/* Pure rules for challenges. No imports with the @ alias, so node tests can load this file. */
import { CHALLENGES, MOVED, type Challenge, type ChallengeId } from '../data/challenges';
import { activeDays } from './activity';
import { addDays, toKey, type DayKey } from './dates';

/** `base` is how many lessons were done at the start. */
export type ActiveChallenge = { id: ChallengeId; from: DayKey; ticks: DayKey[]; base: number };

type Logs = {
  pledgedDays: DayKey[];
  doneDays: DayKey[];
  checkIns: Record<DayKey, unknown>;
  uses: { at: string; habit: string }[];
  slips: { at: string; habit: string }[];
  urges: { at: string; outcome: string; helped?: string }[];
  lessonsDone: number[];
  /** Days in the current run of the habit on Today. */
  currentDays: number;
};

const onOrAfter = (from: DayKey) => (at: string): boolean => toKey(new Date(at)) >= from;

/** Finished days with nothing logged for alcohol, on days they used the app. */
const dryDays = (from: DayKey, logs: Logs, today: DayKey): number => {
  const active = activeDays(logs);
  const wet = new Set([...logs.uses, ...logs.slips].filter((log) => log.habit === 'alcohol').map((log) => toKey(new Date(log.at))));
  let days = 0;
  for (let day = from; day < today; day = addDays(day, 1)) if (active.has(day) && !wet.has(day)) days += 1;
  return days;
};

const countFor = (active: ActiveChallenge, logs: Logs, today: DayKey): number => {
  const since = onOrAfter(active.from);
  switch (active.id) {
    case 'firstWeek':
      return logs.currentDays;
    case 'dryMonth':
      return dryDays(active.from, logs, today);
    case 'move':
      return logs.urges.filter((urge) => urge.outcome === 'won' && urge.helped === MOVED && since(urge.at)).length;
    case 'checkIns':
      return Object.keys(logs.checkIns).filter((day) => day >= active.from).length;
    case 'lessons':
      return logs.lessonsDone.length - active.base;
    default:
      return active.ticks.length;
  }
};

export type ChallengeView = { challenge: Challenge; count: number; done: boolean; tickedToday: boolean };

/** A missed day never ends a challenge. The count waits until the next one. */
export const challengeView = (active: ActiveChallenge, logs: Logs, today: DayKey): ChallengeView | null => {
  const challenge = CHALLENGES.find((item) => item.id === active.id);
  if (!challenge) return null;
  const count = Math.max(0, Math.min(challenge.goal, countFor(active, logs, today)));
  return { challenge, count, done: count >= challenge.goal, tickedToday: active.ticks.includes(today) };
};
