import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { GoalEditor, startingGoal } from '@/components/GoalEditor';
import { SafetyCards } from '@/components/SafetyCards';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { HABITS, type HabitId } from '@/data/habits';
import { useNeedsDoctor } from '@/lib/onboarding';
import { actions, useApp, type Tracked } from '@/store/app';
import { colors } from '@/theme';

/** Change a habit's goal or limits later on. */
export default function GoalScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const habit = useApp((s) => s.habits.find((item) => item.id === id));
  return habit ? <Editor habit={habit} /> : null;
}

function Editor({ habit }: { habit: Tracked }) {
  const id: HabitId = habit.id;
  const gated = useNeedsDoctor(id);
  const [value, setValue] = useState(() => startingGoal(habit, false, gated));
  const switching = value.goal !== habit.goal;

  const save = () => {
    actions.setGoal(id, value.goal, value.limits);
    router.back();
  };

  return (
    <Screen footer={gated ? undefined : <Button label="Save" onPress={save} />}>
      <T variant="title">{`Your goal: ${(habit.name || HABITS[id].label).toLowerCase()}`}</T>
      {gated ? <SafetyCards flags={['alcoholWithdrawal']} /> : null}
      <GoalEditor id={id} value={value} onChange={setValue} gated={gated} />
      {switching && !gated ? <T color={colors.muted}>Switching starts a new streak. Your best streak and total days stay.</T> : null}
      {!gated && !switching && value.goal === 'cutback' ? <T color={colors.muted}>{"If you've already logged something today, a new limit starts tomorrow."}</T> : null}
    </Screen>
  );
}
