import { router } from 'expo-router';
import { useMemo } from 'react';

import { QuizFlow } from '@/components/QuizFlow';
import { HABITS } from '@/data/habits';
import { goNext, progressAt, quizQuestions } from '@/lib/onboarding';
import { habitCosts } from '@/lib/progress';
import { actions, getState, useApp } from '@/store/app';

/** One question per screen, across every picked habit, then a mood question. */
export default function Quiz() {
  const habits = useApp((s) => s.habits);
  const questions = useMemo(() => quizQuestions(habits.map((habit) => habit.id)), [habits]);

  const done = () => {
    getState().habits.forEach((habit) => actions.setHabitCosts(habit.id, habitCosts(HABITS[habit.id], getState().answers)));
    goNext('quiz');
  };

  return <QuizFlow questions={questions} from={progressAt('quiz')} to={progressAt('triggers')} onDone={done} onExit={() => router.back()} />;
}
