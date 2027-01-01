import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { GoalEditor, startingGoal } from '@/components/GoalEditor';
import { SafetyCards } from '@/components/SafetyCards';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { HABITS, type HabitId } from '@/data/habits';
import { useNeedsDoctor } from '@/lib/onboarding';
import { canStepDown } from '@/lib/stepdown';
import { actions, useApp, type Tracked } from '@/store/app';
import { colors } from '@/theme';

/** Change a habit's goal or limits later on. */
export default function GoalScreen() {
  const { id, cut } = useLocalSearchParams<{ id: string; cut?: string }>();
  const habit = useApp((s) => s.habits.find((item) => item.id === id));
  return habit ? <Editor habit={habit} startCut={cut === '1'} /> : null;
}

function Editor({ habit, startCut }: { habit: Tracked; startCut: boolean }) {
  const id: HabitId = habit.id;
  const gated = useNeedsDoctor(id);
  const [value, setValue] = useState(() => startingGoal(startCut ? { ...habit, goal: 'cutback' } : habit, false, gated));
  const switching = value.goal !== habit.goal;

  const save = () => {
    actions.setGoal(id, value.goal, value.limits);
    router.back();
  };

  return (
    <Screen footer={gated ? undefined : <Button label="Save" onPress={save} />}>
      <T variant="title">{`Your goal: ${(habit.name || HABITS[id].label).toLowerCase()}`}</T>
      {gated ? <SafetyCards flags={['alcoholWithdrawal']} /> : null}
      <GoalEditor id={id} counted={habit.unit} value={value} onChange={setValue} gated={gated} />
      {switching && !gated ? <T color={colors.muted}>Switching starts a new streak. Your best streak and total days stay.</T> : null}
      {!gated && !switching && value.goal === 'cutback' ? <T color={colors.muted}>{"If you've already logged something today, a new limit starts tomorrow."}</T> : null}
      {(habit.stepDown || habit.tbreak) && !gated ? <T color={colors.muted}>{`Saving here ends your ${habit.stepDown ? 'step-down plan' : 'tolerance break'}.`}</T> : null}
      {canStepDown(id) ? (
        <Card>
          <T variant="heading">Want to go slower?</T>
          <T>Step down a little each week, until zero or an amount you choose.</T>
          <Button label={habit.stepDown ? 'Make a new plan' : 'Plan my steps'} kind="secondary" onPress={() => router.push({ pathname: '/stepdown/[id]', params: { id } })} />
        </Card>
      ) : null}
      {id === 'weed' ? (
        <Card>
          <T variant="heading">Tolerance break</T>
          <T>{"Take 21 or 28 days off, then choose what's next."}</T>
          <Button label={habit.tbreak ? 'See my break' : 'Plan a break'} kind="secondary" onPress={() => router.push('/break')} />
        </Card>
      ) : null}
    </Screen>
  );
}
