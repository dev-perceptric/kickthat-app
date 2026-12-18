import type { HabitId } from '@/data/habits';
import { TIMELINES, type TimelineStep } from '@/data/support';
import { quizKey } from '@/lib/progress';

/** Answer index for "Cigarettes" in the nicotine product question. */
const CIGARETTES = 1;
/** Answer index for "A mix". */
const MIX = 3;

/** The recovery timeline for a habit. Steps about smoke are hidden for people who only vape or use pouches. */
export const timelineFor = (id: HabitId, answers: Record<string, number>): TimelineStep[] => {
  const steps = TIMELINES[id] ?? [];
  if (id !== 'nicotine') return steps;
  const product = answers[quizKey('nicotine', 'product')];
  const smokes = product === CIGARETTES || product === MIX || product === undefined;
  return smokes ? steps : steps.filter((step) => !step.smokeOnly);
};
