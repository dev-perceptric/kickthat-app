/* Pure rules for stepping down. No imports with the @ alias, so node tests can load this file. */
import type { CutPlan, DayTotals } from './cutback';
import { addDays, type DayKey } from './dates';

const DAYS_PER_WEEK = 7;
/** Days in a week that must be on plan before the next step starts. */
const GOOD_DAYS = 5;
const HALF = 0.5;
/** Logged days needed before an average means much. */
export const BASELINE_DAYS = 3;

/** Stepping down alone can be dangerous with alcohol, and we can't know what "something else" is. */
const ALLOWED = ['nicotine', 'weed', 'scrolling'];
export const canStepDown = (habitId: string): boolean => ALLOWED.includes(habitId);

/** One level a week. `index` is the level in force since `weekStart`. */
export type StepDown = { levels: number[]; index: number; weekStart: DayKey };

const roundTo = (amount: number, step: number): number => Math.round(amount / step) * step;

/** Even steps down, one for each week, then the target. Small amounts can get there sooner. */
export const buildLevels = (normal: number, target: number, weeks: number, step: number): number[] => {
  const steps = Array.from({ length: weeks }, (_, index) => Math.max(target, roundTo(normal - ((normal - target) * (index + 1)) / (weeks + 1), step)));
  const first = steps.indexOf(target);
  return [...(first < 0 ? steps : steps.slice(0, first)), target];
};

const level = (plan: StepDown): number => plan.levels[plan.index] ?? 0;
export const currentLevel = level;

/** The day the last level starts, if every week goes to plan. */
export const finishDay = (plan: StepDown): DayKey => addDays(plan.weekStart, (plan.levels.length - 1 - plan.index) * DAYS_PER_WEEK);

export const nextStepDay = (plan: StepDown): DayKey => addDays(plan.weekStart, DAYS_PER_WEEK);

/** A week moves on with 5 good days. A week with nothing logged repeats, because we can't tell how it went. */
const weekWentWell = (plan: StepDown, totals: DayTotals): boolean => {
  const days = Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(plan.weekStart, index));
  const logged = days.some((day) => totals.has(day));
  return logged && days.filter((day) => (totals.get(day) ?? 0) <= level(plan)).length >= GOOD_DAYS;
};

export type Advanced = {
  plan: StepDown;
  /** Limits that came into force since the last check. */
  limits: CutPlan[];
  /** Set when the last level has started. */
  finished: boolean;
};

const isLast = (plan: StepDown): boolean => plan.index >= plan.levels.length - 1;

/** Moves the plan up to today, one finished week at a time. Hard weeks repeat, and nothing ever goes back up. */
export const advance = (plan: StepDown, totals: DayTotals, today: DayKey): Advanced => {
  let next = plan;
  const limits: CutPlan[] = [];
  while (!isLast(next) && today >= nextStepDay(next)) {
    const moved = weekWentWell(next, totals);
    next = { ...next, index: next.index + (moved ? 1 : 0), weekStart: nextStepDay(next) };
    if (moved) limits.push({ from: next.weekStart, dailyMax: level(next), freeDays: 0 });
  }
  return { plan: next, limits, finished: isLast(next) };
};

/** Adds a smaller step in between and starts its week today. Null when there is no room for one. */
export const easeStep = (plan: StepDown, normal: number, step: number, today: DayKey): StepDown | null => {
  const before = plan.levels[plan.index - 1] ?? normal;
  const between = roundTo((before + level(plan)) * HALF, step);
  if (between <= level(plan) || between >= before) return null;
  return { levels: [...plan.levels.slice(0, plan.index), between, ...plan.levels.slice(plan.index)], index: plan.index, weekStart: today };
};

/** Average on the days that have a log, before today. Null until there are enough of them. */
export const averageUse = (totals: DayTotals, today: DayKey, step: number): number | null => {
  const days = [...totals].filter(([day]) => day < today).map(([, amount]) => amount);
  if (days.length < BASELINE_DAYS) return null;
  return Math.max(step, roundTo(days.reduce((sum, amount) => sum + amount, 0) / days.length, step));
};

/** A tolerance break: a set number of days off, then a choice. */
export type Break = { from: DayKey; days: number };

const MS_PER_DAY = 86_400_000;
const dayGap = (from: DayKey, to: DayKey): number => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / MS_PER_DAY);

/** "Day 9 of 28". Done once the last day is over. */
export const breakDay = (tbreak: Break, today: DayKey): { day: number; done: boolean } => {
  const gone = dayGap(tbreak.from, today);
  return { day: Math.min(tbreak.days, Math.max(1, gone + 1)), done: gone >= tbreak.days };
};
