import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Label } from '@/components/Card';
import { Option } from '@/components/Option';
import { Step } from '@/components/Step';
import { HABITS, type HabitId } from '@/data/habits';
import { goNext, progressAt, quizQuestions } from '@/lib/onboarding';
import { habitCosts, quizKey } from '@/lib/progress';
import { actions, getState, useApp } from '@/store/app';
import { space } from '@/theme';

/** One question per screen, across every picked habit, then a mood question. */
export default function Quiz() {
  const habits = useApp((s) => s.habits);
  const answers = useApp((s) => s.answers);
  const questions = useMemo(() => quizQuestions(habits.map((habit) => habit.id)), [habits]);
  const [index, setIndex] = useState(0);
  const current = questions[index];
  if (!current) return null;

  const key = quizKey(current.habitId, current.question.id);
  const picked = answers[key];
  const start = progressAt('quiz');
  const end = progressAt('triggers');
  const habitLabel = current.habitId === 'all' ? 'About you' : HABITS[current.habitId as HabitId].label;

  const next = () => {
    if (index < questions.length - 1) {
      setIndex(index + 1);
      return;
    }
    getState().habits.forEach((habit) => actions.setHabitCosts(habit.id, habitCosts(HABITS[habit.id], getState().answers)));
    goNext('quiz');
  };

  return (
    <Step
      progress={start + ((end - start) * index) / questions.length}
      title={current.question.text}
      subtitle={current.question.note}
      next="Continue"
      disabled={picked === undefined}
      onNext={next}
      onBack={() => (index > 0 ? setIndex(index - 1) : router.back())}>
      <Label>{`${habitLabel} · ${index + 1} of ${questions.length}`}</Label>
      <View style={styles.list}>
        {current.question.options.map((option, optionIndex) => (
          <Option key={option.label} label={option.label} picked={picked === optionIndex} onPress={() => actions.answer(key, optionIndex)} />
        ))}
      </View>
    </Step>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
