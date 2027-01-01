/* Pure rules for cutting back. No imports with the @ alias, so node tests can load this file. */
import { addDays, toKey, weekOf, type DayKey } from './dates';

const DAYS_PER_WEEK = 7;
const MOST_FREE_DAYS = 6;
const TENTHS = 10;

/** A daily limit and days off, in force from one day until the next plan starts. */
export type CutPlan = { from: DayKey; dailyMax: number; freeDays: number };
/** `unit` is set when a habit can be counted in more than one way. Totals never mix units. */
export type Use = { habit: string; at: string; amount: number; unit?: string };
export type DayTotals = ReadonlyMap<DayKey, number>;

export const roundAmount = (amount: number): number => Math.round(amount * TENTHS) / TENTHS;

export const dayTotals = (uses: Use[], habit: string, unit?: string): DayTotals => {
  const totals = new Map<DayKey, number>();
  for (const use of uses) {
    if (use.habit !== habit || use.unit !== unit) continue;
    const day = toKey(new Date(use.at));
    totals.set(day, roundAmount((totals.get(day) ?? 0) + use.amount));
  }
  return totals;
};

/** The plan in force on a day. Undefined while someone only tracks. */
export const planOn = (plans: CutPlan[], day: DayKey): CutPlan | undefined =>
  plans.reduce<CutPlan | undefined>((found, plan) => (plan.from <= day && (!found || plan.from >= found.from) ? plan : found), undefined);

/** True when a day went over the limit that was in force that day. */
export const isOver = (plans: CutPlan[], totals: DayTotals, day: DayKey): boolean => {
  const plan = planOn(plans, day);
  return plan !== undefined && (totals.get(day) ?? 0) > plan.dailyMax;
};

type CutbackInput = { startedAt: string; pastRuns: number[]; plans: CutPlan[] };

/** Streaks for a cut-back habit. A finished day at or under the limit counts. Today counts once it is over. */
export const cutbackStats = (habit: CutbackInput, totals: DayTotals, now: Date): { current: number; best: number; total: number } => {
  const today = toKey(now);
  let run = 0;
  let best = Math.max(0, ...habit.pastRuns);
  let total = habit.pastRuns.reduce((sum, past) => sum + past, 0);
  for (let day = toKey(new Date(habit.startedAt)); day < today; day = addDays(day, 1)) {
    if (isOver(habit.plans, totals, day)) {
      run = 0;
      continue;
    }
    run += 1;
    total += 1;
    best = Math.max(best, run);
  }
  return { current: isOver(habit.plans, totals, today) ? 0 : run, best, total };
};

export type WeekSummary = { used: number; limit: number | null; freeDays: number; freeGoal: number };

/** This week's use against the plan. Free days count from the start day, and today is left out until it ends. */
export const weekSummary = (plans: CutPlan[], totals: DayTotals, startedAt: string, today: DayKey): WeekSummary => {
  const plan = planOn(plans, today);
  const start = toKey(new Date(startedAt));
  const week = weekOf(today);
  return {
    used: roundAmount(week.reduce((sum, day) => sum + (totals.get(day) ?? 0), 0)),
    limit: plan ? plan.dailyMax * (DAYS_PER_WEEK - plan.freeDays) : null,
    freeDays: week.filter((day) => day >= start && day < today && !totals.get(day)).length,
    freeGoal: plan?.freeDays ?? 0,
  };
};

/** Adds a plan. If something is already logged today, the new limit starts tomorrow, so it never rewrites today. */
export const withPlan = (plans: CutPlan[], limits: Omit<CutPlan, 'from'>, totals: DayTotals, today: DayKey): CutPlan[] => {
  const waits = plans.length > 0 && Boolean(totals.get(today));
  const from = waits ? addDays(today, 1) : today;
  return [...plans.filter((plan) => plan.from < from), { ...limits, from }];
};

/** A gentle next step after a full week inside the limit. It only ever goes down. */
export const nextStep = (plans: CutPlan[], totals: DayTotals, today: DayKey, step: number): Omit<CutPlan, 'from'> | null => {
  const plan = planOn(plans, today);
  if (!plan || plans.some((item) => item.from > today) || plan.from > addDays(today, -DAYS_PER_WEEK)) return null;
  const lastWeek = Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(today, -(index + 1)));
  if (lastWeek.some((day) => isOver(plans, totals, day))) return null;
  if (plan.dailyMax > step) return { dailyMax: plan.dailyMax - step, freeDays: plan.freeDays };
  return plan.freeDays < MOST_FREE_DAYS ? { dailyMax: plan.dailyMax, freeDays: plan.freeDays + 1 } : null;
};
