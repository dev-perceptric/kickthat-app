import { router, type Href } from 'expo-router';

import { AGE_RANGES, HABITS, MOOD_QUESTION, type HabitId, type QuizQuestion } from '@/data/habits';
import { safetyFlags } from '@/lib/progress';
import { actions, getState, useApp, type AppState } from '@/store/app';

const ORDER = ['index', 'habits', 'you', 'source', 'quiz', 'triggers', 'results', 'safety', 'goal', 'why', 'reminders', 'blocker', 'pledge', 'paywall'] as const;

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

/** True when an alcohol answer raised the withdrawal warning, even if a doctor is helping now. */
export const alcoholFlag = (answers: AppState['answers']): boolean => safetyFlags(quizQuestions(['alcohol']), answers).includes('alcoholWithdrawal');

/** True when stopping alcohol suddenly could be dangerous and no doctor is involved yet. No quit plan or limit is offered then. */
export const needsDoctor = (id: HabitId, s: Pick<AppState, 'answers' | 'doctorOk'>): boolean => id === 'alcohol' && !s.doctorOk && alcoholFlag(s.answers);

export const useNeedsDoctor = (id: HabitId | undefined): boolean => useApp((s) => id !== undefined && needsDoctor(id, s));

/** Habits with more than one goal to pick from. */
export const withGoals = (habits: HabitId[]): HabitId[] => habits.filter((id) => HABITS[id].unit);

const UNDER_18 = AGE_RANGES[0];
export const isUnder18 = (age: string): boolean => age === UNDER_18;

const skip = (step: StepName): boolean => {
  const s = getState();
  if (step === 'safety') return currentFlags().length === 0;
  if (step === 'goal') return withGoals(s.habits.map((habit) => habit.id)).length === 0;
  // People under 18 are never asked to pay during setup.
  if (step === 'paywall') return isUnder18(s.age);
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
  else finish();
};

/** Opens the app. The free version has one habit, so people with more pick which one to keep first. */
export const finish = (): void => {
  const { habits, plus } = getState();
  if (!plus && habits.length > 1) router.push('/onboarding/keep' as Href);
  else actions.finishOnboarding();
};
