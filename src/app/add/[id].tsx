import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';

import { GoalEditor, startingGoal, type GoalChoice } from '@/components/GoalEditor';
import { QuizFlow } from '@/components/QuizFlow';
import { SafetyCards } from '@/components/SafetyCards';
import { Step } from '@/components/Step';
import { HABITS, type HabitId, type SafetyFlag } from '@/data/habits';
import { localUnit } from '@/i18n/units';
import { quizQuestions } from '@/lib/onboarding';
import { needsDoctor } from '@/lib/safety';
import { habitCosts, safetyFlags } from '@/lib/progress';
import { actions, getState, useApp } from '@/store/app';

const QUIZ_ENDS = 0.7;
const SAFETY_AT = 0.8;
const GOAL_AT = 0.9;

/** Adds a habit after setup. It asks the same questions as setup, so nobody skips the safety check. */
export default function AddHabit() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = params.id in HABITS ? (params.id as HabitId) : undefined;
  return id ? <Flow id={id} /> : null;
}

function Flow({ id }: { id: HabitId }) {
  const questions = useMemo(() => quizQuestions([id]).filter((item) => item.habitId === id), [id]);
  const gated = useApp((s) => needsDoctor(id, s));
  const [phase, setPhase] = useState<'quiz' | 'safety' | 'goal'>('quiz');
  const [flags, setFlags] = useState<SafetyFlag[]>([]);
  const [choice, setChoice] = useState<GoalChoice | null>(null);
  const value = choice ?? startingGoal({ id, goal: 'quit', plans: [], unit: localUnit(id) }, true, gated);

  const add = () => {
    const state = getState();
    if (!state.habits.some((habit) => habit.id === id)) actions.toggleHabit(id, localUnit(id));
    actions.setHabitCosts(id, habitCosts(HABITS[id], state.answers));
    if (HABITS[id].unit) {
      if (gated) actions.setGoal(id, 'cutback');
      else actions.setGoal(id, value.goal, value.limits);
    }
    router.back();
  };

  const afterSafety = () => (HABITS[id].unit ? setPhase('goal') : add());

  const afterQuiz = () => {
    const found = safetyFlags(questions, getState().answers);
    setFlags(found);
    if (found.length > 0) setPhase('safety');
    else afterSafety();
  };

  if (phase === 'quiz') return <QuizFlow questions={questions} from={0} to={QUIZ_ENDS} onDone={afterQuiz} onExit={() => router.back()} />;
  if (phase === 'safety') {
    return (
      <Step
        progress={SAFETY_AT}
        title="Before you start"
        next="I understand"
        onNext={afterSafety}
        onBack={() => setPhase('quiz')}
        skip={{ label: 'Find help near me', onPress: () => router.push('/crisis') }}>
        <SafetyCards flags={flags} />
      </Step>
    );
  }
  return (
    <Step progress={GOAL_AT} title={`Your goal: ${HABITS[id].label.toLowerCase()}`} next="Add habit" onNext={add} onBack={() => setPhase(flags.length > 0 ? 'safety' : 'quiz')}>
      <GoalEditor id={id} counted={localUnit(id)} value={value} onChange={setChoice} gated={gated} />
    </Step>
  );
}
