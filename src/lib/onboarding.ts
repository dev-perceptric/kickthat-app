import { router, type Href } from 'expo-router';

import { HABITS, MOOD_QUESTION, type HabitId, type QuizQuestion } from '@/data/habits';
import { safetyFlags } from '@/lib/progress';
import { getState } from '@/store/app';

const ORDER = ['index', 'habits', 'you', 'source', 'quiz', 'triggers', 'results', 'safety', 'why', 'reminders', 'blocker', 'pledge', 'paywall'] as const;

export type StepName = (typeof ORDER)[number];

/** Habits that use the blocker in onboarding. */
const BLOCKER_HABITS: ReadonlySet<HabitId> = new Set(['porn', 'scrolling']);

/** Every quiz question for the picked habits, in order, then the mood question. */
export const quizQuestions = (habits: HabitId[]): { habitId: string; question: QuizQuestion }[] => [
  ...habits.flatMap((id) => HABITS[id].quiz.map((question) => ({ habitId: id, question }))),
  { habitId: 'all', question: MOOD_QUESTION },
];

export const currentFlags = () => {
  const s = getState();
  return safetyFlags(
    quizQuestions(s.habits.map((h) => h.id)),
    s.answers,
  );
};

const skip = (step: StepName): boolean => {
  const s = getState();
  if (step === 'safety') return currentFlags().length === 0;
  if (step === 'blocker') return !s.habits.some((habit) => BLOCKER_HABITS.has(habit.id));
  return false;
};

/** Share of onboarding done at this step, for the bar at the top. */
export const progressAt = (step: StepName): number => ORDER.indexOf(step) / (ORDER.length - 1);

/** Goes to the next step that applies to this person. */
export const goNext = (from: StepName): void => {
  const rest = ORDER.slice(ORDER.indexOf(from) + 1);
  const next = rest.find((step) => !skip(step));
  if (next) router.push(`/onboarding/${next}` as Href);
};
