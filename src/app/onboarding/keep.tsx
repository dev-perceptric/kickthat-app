import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Option } from '@/components/Option';
import { Step } from '@/components/Step';
import { HABITS, type HabitId } from '@/data/habits';
import { actions, useApp } from '@/store/app';
import { space } from '@/theme';

/** The free version tracks one habit, so people who picked more choose where to start. */
export default function Keep() {
  const habits = useApp((s) => s.habits);
  const [picked, setPicked] = useState<HabitId | undefined>(habits[0]?.id);

  const next = () => {
    if (!picked) return;
    actions.keepOnly(picked);
    actions.finishOnboarding();
  };

  return (
    <Step progress={1} title="Which one first?" subtitle="The free version tracks one habit. Starting with one also makes it easier to stick with." next="Start" disabled={!picked} onNext={next}>
      <View style={styles.list}>
        {habits.map((habit) => (
          <Option key={habit.id} label={habit.name || HABITS[habit.id].label} icon={HABITS[habit.id].icon} picked={picked === habit.id} onPress={() => setPicked(habit.id)} />
        ))}
      </View>
    </Step>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
