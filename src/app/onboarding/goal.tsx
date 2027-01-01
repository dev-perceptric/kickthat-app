import { router } from 'expo-router';
import { useState } from 'react';

import { GoalEditor, startingGoal, type GoalChoice } from '@/components/GoalEditor';
import { Step } from '@/components/Step';
import { HABITS, type HabitId } from '@/data/habits';
import { goNext, progressAt, withGoals } from '@/lib/onboarding';
import { needsDoctor } from '@/lib/safety';
import { actions, getState } from '@/store/app';

/** Quit or cut back, one screen for each habit that offers both. */
export default function GoalStep() {
  const [ids] = useState(() => withGoals(getState().habits.map((habit) => habit.id)));
  const [choices, setChoices] = useState<Partial<Record<HabitId, GoalChoice>>>({});
  const [index, setIndex] = useState(0);
  const id = ids[index];
  const habit = getState().habits.find((item) => item.id === id);
  if (!id || !habit) return null;

  const gated = needsDoctor(id, getState());
  const value = choices[id] ?? startingGoal(habit, true, gated);

  const next = () => {
    if (gated) actions.setGoal(id, 'cutback');
    else actions.setGoal(id, value.goal, value.limits);
    if (index < ids.length - 1) setIndex(index + 1);
    else goNext('goal');
  };

  return (
    <Step
      progress={progressAt('goal')}
      title={`Your goal: ${(habit.name || HABITS[id].label).toLowerCase()}`}
      subtitle={gated ? undefined : 'Both are good choices. Pick the one that fits you now.'}
      next="Continue"
      onNext={next}
      onBack={() => (index > 0 ? setIndex(index - 1) : router.back())}>
      <GoalEditor id={id} counted={habit.unit} value={value} onChange={(choice) => setChoices({ ...choices, [id]: choice })} gated={gated} />
    </Step>
  );
}
