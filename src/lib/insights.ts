/* Pure rules for Insights. No imports with the @ alias, so node tests can load this file. */
import { planOn, roundAmount, type CutPlan, type DayTotals } from './cutback';
import { addDays, toKey, weekOf, type DayKey } from './dates';

const HOURS = 24;
const DAYS_PER_WEEK = 7;
const MS_PER_MINUTE = 60_000;
/** A slip logged this soon after an urge is the same moment, so it counts once. */
const SAME_MOMENT_MINUTES = 30;
/** Hours in the risky window. */
const WINDOW_HOURS = 3;
/** Urges or slips needed before hours and triggers show. */
export const MIN_MOMENTS = 5;
/** Check-ins needed before the mood chart shows. */
export const MIN_CHECK_INS = 7;

type Urge = { at: string; habit: string; outcome: 'won' | 'slip'; trigger?: string; helped?: string };
type Slip = { at: string; habit: string; trigger: string };
export type Moment = { at: string; habit: string; trigger?: string };
export type Count = { label: string; count: number };

/** Every hard moment once: urges, plus slips that were not already part of an urge. */
export const momentsFrom = (urges: Urge[], slips: Slip[]): Moment[] => {
  const near = (urge: Urge): boolean =>
    slips.some((slip) => {
      const gap = new Date(slip.at).getTime() - new Date(urge.at).getTime();
      return slip.habit === urge.habit && gap >= 0 && gap <= SAME_MOMENT_MINUTES * MS_PER_MINUTE;
    });
  const alone = urges.filter((urge) => urge.outcome === 'won' || !near(urge));
  return [...alone.map(({ at, habit, trigger }) => ({ at, habit, trigger })), ...slips.map(({ at, habit, trigger }) => ({ at, habit, trigger }))];
};

/** Hard moments in each hour of the day, from midnight. */
export const hourCounts = (moments: Moment[]): number[] => {
  const counts = Array.from({ length: HOURS }, () => 0);
  moments.forEach((moment) => {
    const hour = new Date(moment.at).getHours();
    counts[hour] = (counts[hour] ?? 0) + 1;
  });
  return counts;
};

export type RiskyWindow = { start: number; end: number; count: number; total: number };

/** The three hours with the most hard moments. Can cross midnight. Null until there is enough to go on. */
export const riskyWindow = (counts: number[]): RiskyWindow | null => {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total < MIN_MOMENTS) return null;
  const inWindow = (start: number): number => Array.from({ length: WINDOW_HOURS }, (_, step) => counts[(start + step) % HOURS] ?? 0).reduce((sum, count) => sum + count, 0);
  const start = counts.reduce((best, _, hour) => (inWindow(hour) > inWindow(best) ? hour : best), 0);
  return { start, end: (start + WINDOW_HOURS) % HOURS, count: inWindow(start), total };
};

/** Most common first. Ties stay in the order they were first seen. */
const tally = (labels: (string | undefined)[]): Count[] => {
  const counts = new Map<string, number>();
  labels.forEach((label) => label && counts.set(label, (counts.get(label) ?? 0) + 1));
  return [...counts].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
};

export const topTriggers = (moments: Moment[], most: number): Count[] => tally(moments.map((moment) => moment.trigger)).slice(0, most);

export const topHelpers = (urges: Urge[], most: number): Count[] => tally(urges.filter((urge) => urge.outcome === 'won').map((urge) => urge.helped)).slice(0, most);

export type MoodDay = { day: DayKey; mood: number | null; craving: number | null };

/** The last days of check-ins, oldest first, with gaps left empty. */
export const moodDays = (checkIns: Record<DayKey, { mood: number; craving: number }>, today: DayKey, days: number): MoodDay[] =>
  Array.from({ length: days }, (_, index) => {
    const day = addDays(today, index - days + 1);
    const entry = checkIns[day];
    return { day, mood: entry?.mood ?? null, craving: entry?.craving ?? null };
  });

export type WeekUse = { monday: DayKey; used: number; limit: number | null };

/** Use for each week since someone started, newest last. */
export const weeklyUse = (totals: DayTotals, plans: CutPlan[], startedAt: string, today: DayKey, weeks: number): WeekUse[] => {
  const first = weekOf(toKey(new Date(startedAt)))[0] ?? today;
  const thisMonday = weekOf(today)[0] ?? today;
  return Array.from({ length: weeks }, (_, index) => addDays(thisMonday, (index - weeks + 1) * DAYS_PER_WEEK))
    .filter((monday) => monday >= first)
    .map((monday) => {
      const days = weekOf(monday);
      const plan = planOn(plans, days[days.length - 1] ?? monday);
      return {
        monday,
        used: roundAmount(days.reduce((sum, day) => sum + (totals.get(day) ?? 0), 0)),
        limit: plan ? plan.dailyMax * (DAYS_PER_WEEK - plan.freeDays) : null,
      };
    });
};

const NOON = 12;

export const hourLabel = (hour: number): string => `${hour % NOON === 0 ? NOON : hour % NOON} ${hour < NOON ? 'AM' : 'PM'}`;
