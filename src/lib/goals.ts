/* Pure rules for changing a goal. No runtime imports with the @ alias, so node tests can load this file. */
import type { AppState, Goal, Tracked } from '@/store/app';
import { activeDays } from './activity';
import { bankRuns, statsFor } from './progress';

/** Banks the days and savings so far, clears plans, and starts a new run. */
export const switchGoal = (s: AppState, habit: Tracked, goal: Goal, now: Date): Tracked => {
  const fresh: Tracked = { ...habit, goal, plans: [], startedAt: now.toISOString(), normal: undefined, stepDown: undefined, baseline: undefined, tbreak: undefined };
  // During setup nothing has happened yet, so there is nothing to bank.
  if (!s.onboarded) return fresh;
  const stats = statsFor(habit, s.uses, now, activeDays(s));
  return {
    ...fresh,
    pastRuns: habit.goal === 'quit' ? [...habit.pastRuns, stats.current] : bankRuns(stats.best, stats.total),
    banked: { days: stats.total, dollars: stats.dollarsSaved, hours: stats.hoursBack },
  };
};
