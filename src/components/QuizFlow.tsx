import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { HABITS, type HabitId, type QuizQuestion } from '@/data/habits';
import { quizKey } from '@/lib/progress';
import { actions, useApp } from '@/store/app';
import { space } from '@/theme';
import { Label } from './Card';
import { Option } from './Option';
import { Step } from './Step';

type Props = {
  questions: { habitId: string; question: QuizQuestion }[];
  /** Where the top bar starts and ends, from 0 to 1. */
  from: number;
  to: number;
  onDone: () => void;
  onExit: () => void;
};

/** One question per screen. Answers are saved as people go. */
export function QuizFlow({ questions, from, to, onDone, onExit }: Props) {
  const answers = useApp((s) => s.answers);
  const [index, setIndex] = useState(0);
  const current = questions[index];
  if (!current) return null;

  const key = quizKey(current.habitId, current.question.id);
  const picked = answers[key];
  const habitLabel = current.habitId === 'all' ? 'About you' : HABITS[current.habitId as HabitId].label;

  return (
    <Step
      progress={from + ((to - from) * index) / questions.length}
      title={current.question.text}
      subtitle={current.question.note}
      next="Continue"
      disabled={picked === undefined}
      onNext={() => (index < questions.length - 1 ? setIndex(index + 1) : onDone())}
      onBack={() => (index > 0 ? setIndex(index - 1) : onExit())}>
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
