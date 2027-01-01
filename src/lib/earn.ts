/* Pure rules for Earn your scroll. No imports with the @ alias, so node tests can load this file. */
import type { DayKey } from './dates';

/** Never add urges, slips or days free here: paying for those gives people a reason to log things that didn't happen. */
export type EarnKind = 'lesson' | 'pledge' | 'checkIn' | 'journal' | 'steps' | 'focus';

export const EARN_MINUTES: Record<Exclude<EarnKind, 'steps'>, number> = { lesson: 10, pledge: 5, checkIn: 5, journal: 5, focus: 10 };
export const DAILY_CAP = 60;
export const STEPS_PER_CHUNK = 1000;
const MINUTES_PER_CHUNK = 5;
export const MOST_STEP_MINUTES = 20;

/** Minutes earned and spent on one day. A new day starts at zero. */
export type EarnDay = { day: DayKey; got: Partial<Record<EarnKind, number>>; spent: number };

export const earnToday = (saved: EarnDay, today: DayKey): EarnDay => (saved.day === today ? saved : { day: today, got: {}, spent: 0 });

/** Each kind counts once a day. */
export const addEarned = (saved: EarnDay, today: DayKey, kind: EarnKind, minutes: number): EarnDay => {
  const now = earnToday(saved, today);
  return { ...now, got: { ...now.got, [kind]: Math.max(now.got[kind] ?? 0, minutes) } };
};

export const stepMinutes = (steps: number): number => Math.min(MOST_STEP_MINUTES, Math.floor(steps / STEPS_PER_CHUNK) * MINUTES_PER_CHUNK);

export const earnedTotal = (saved: EarnDay, today: DayKey): number =>
  Math.min(DAILY_CAP, Object.values(earnToday(saved, today).got).reduce((sum, minutes) => sum + minutes, 0));

export const balance = (saved: EarnDay, today: DayKey): number => Math.max(0, earnedTotal(saved, today) - earnToday(saved, today).spent);

/** Null when there aren't enough minutes. */
export const spend = (saved: EarnDay, today: DayKey, minutes: number): EarnDay | null => {
  if (balance(saved, today) < minutes) return null;
  const now = earnToday(saved, today);
  return { ...now, spent: now.spent + minutes };
};
