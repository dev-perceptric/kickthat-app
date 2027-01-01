/* Pure counting rules. No imports with the @ alias, so node tests can load this file. */
import type { HabitDef, QuizQuestion, SafetyFlag } from '../data/habits';
import { MILESTONES, PET_LEVELS } from '../data/levels';
import { cutbackSaved, type Normal } from './activity';
import { cutbackStats, dayTotals, type CutPlan, type Use } from './cutback';
import { toKey, type DayKey } from './dates';

const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;
const MINUTES_PER_HOUR = 60;
const PERCENT = 100;

export { MILESTONES };

/** Whole days from start to end. Never negative. */
export const daysBetween = (start: Date, end: Date): number => Math.max(0, Math.floor((end.getTime() - start.getTime()) / MS_PER_DAY));

/** What was saved before the last change of goal, so a new goal doesn't count those days again. */
export type Banked = { days: number; dollars: number; hours: number };
const NOTHING_BANKED: Banked = { days: 0, dollars: 0, hours: 0 };

type RunInput = { startedAt: string; pastRuns: number[]; dollarsPerWeek: number; minutesPerDay: number; banked?: Banked };

export type HabitStats = {
  /** Days in the current run. */
  current: number;
  best: number;
  /** Every clean day, slips or not. */
  total: number;
  dollarsSaved: number;
  hoursBack: number;
};

export const habitStats = (habit: RunInput, now: Date = new Date()): HabitStats => {
  const current = daysBetween(new Date(habit.startedAt), now);
  const past = habit.pastRuns.reduce((sum, run) => sum + run, 0);
  const total = past + current;
  const banked = habit.banked ?? NOTHING_BANKED;
  const days = Math.max(0, total - banked.days);
  return {
    current,
    best: Math.max(current, ...habit.pastRuns),
    total,
    dollarsSaved: banked.dollars + Math.round((days * habit.dollarsPerWeek) / DAYS_PER_WEEK),
    hoursBack: banked.hours + Math.round((days * habit.minutesPerDay) / MINUTES_PER_HOUR),
  };
};

type GoalInput = RunInput & { id: string; goal: 'quit' | 'cutback'; plans: CutPlan[]; unit?: string; normal?: Normal };

/**
 * Stats for either goal. Cutting back only shows money when they told us their normal amount,
 * and only for days they used the app (`active`). Hours back stay out, because we can't know them.
 */
export const statsFor = (habit: GoalInput, uses: Use[], now: Date = new Date(), active: ReadonlySet<DayKey> = new Set()): HabitStats => {
  if (habit.goal === 'quit') return habitStats(habit, now);
  const totals = dayTotals(uses, habit.id, habit.unit);
  const banked = habit.banked ?? NOTHING_BANKED;
  const saved = cutbackSaved(habit.normal, habit.dollarsPerWeek, totals, active, toKey(now));
  return { ...cutbackStats(habit, totals, now), dollarsSaved: banked.dollars + saved, hoursBack: banked.hours };
};

/** Splits cut-back days into past runs that keep both the best streak and the total. */
export const bankRuns = (best: number, total: number): number[] => {
  if (best <= 0) return [];
  const runs = Array.from({ length: Math.floor(total / best) }, () => best);
  return total % best > 0 ? [...runs, total % best] : runs;
};

/** The next milestone above `days`, and how far along the way there you are (0 to 1). */
export const nextMilestone = (days: number): { target: number; left: number; share: number } => {
  const target = MILESTONES.find((mark) => mark > days) ?? (Math.floor(days / MILESTONES[MILESTONES.length - 1]) + 1) * MILESTONES[MILESTONES.length - 1];
  const previous = [...MILESTONES].reverse().find((mark) => mark <= days) ?? 0;
  return { target, left: target - days, share: (days - previous) / (target - previous) };
};

const answerKey = (habitId: string, questionId: string): string => `${habitId}.${questionId}`;
export const quizKey = answerKey;

/** Habit score out of 100 from the quiz answers. Self-assessment only. */
export const habitScore = (habit: Pick<HabitDef, 'id' | 'quiz'>, answers: Record<string, number>): number => {
  const { got, max } = habit.quiz.reduce(
    (acc, question) => {
      const most = Math.max(...question.options.map((option) => option.points));
      const picked = answers[answerKey(habit.id, question.id)];
      const points = picked === undefined ? 0 : (question.options[picked]?.points ?? 0);
      return { got: acc.got + points, max: acc.max + most };
    },
    { got: 0, max: 0 },
  );
  return max === 0 ? 0 : Math.round((got / max) * PERCENT);
};

/** Money and time values picked in the quiz for one habit. */
export const habitCosts = (habit: Pick<HabitDef, 'id' | 'quiz'>, answers: Record<string, number>): { dollarsPerWeek: number; minutesPerDay: number } =>
  habit.quiz.reduce(
    (acc, question) => {
      const picked = answers[answerKey(habit.id, question.id)];
      const option = picked === undefined ? undefined : question.options[picked];
      return {
        dollarsPerWeek: acc.dollarsPerWeek + (option?.dollarsPerWeek ?? 0),
        minutesPerDay: acc.minutesPerDay + (option?.minutesPerDay ?? 0),
      };
    },
    { dollarsPerWeek: 0, minutesPerDay: 0 },
  );

const AUDIT_C = ['auditc1', 'auditc2', 'auditc3'] as const;
/** AUDIT-C of 11 or 12 out of 12 is treated like a withdrawal sign. See docs/research/alcohol.md, 3.2. */
const AUDIT_C_HIGH = 11;

/** Safety flags raised by any answer, or by a very high AUDIT-C score. */
export const safetyFlags = (questions: { habitId: string; question: QuizQuestion }[], answers: Record<string, number>): SafetyFlag[] => {
  const flags = questions.flatMap(({ habitId, question }) => {
    const picked = answers[answerKey(habitId, question.id)];
    const flag = picked === undefined ? undefined : question.options[picked]?.flag;
    return flag ? [flag] : [];
  });
  const auditC = questions.reduce((sum, { habitId, question }) => {
    const picked = answers[answerKey(habitId, question.id)];
    const counts = habitId === 'alcohol' && (AUDIT_C as readonly string[]).includes(question.id) && picked !== undefined;
    return counts ? sum + (question.options[picked]?.points ?? 0) : sum;
  }, 0);
  return [...new Set<SafetyFlag>(auditC >= AUDIT_C_HIGH ? ['alcoholWithdrawal', ...flags] : flags)];
};

export const scoreWord = (score: number): string => {
  const STRONG = 66;
  const MEDIUM = 40;
  if (score >= STRONG) return 'Strong habit';
  if (score >= MEDIUM) return 'Growing habit';
  return 'Early habit';
};

export type PetStage = { level: number; name: string; points: number; nextAt: number };

/** The pet grows from pledges, closed days and urges beaten. Slips never shrink it. */
export const petStage = (points: number): PetStage => {
  const index = PET_LEVELS.reduce((found, level, i) => (points >= level.at ? i : found), 0);
  const next = PET_LEVELS[index + 1];
  return { level: index + 1, name: PET_LEVELS[index]?.name ?? 'Sprout', points, nextAt: next?.at ?? points };
};
