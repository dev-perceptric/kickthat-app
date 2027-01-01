import { useState } from 'react';

import { Card } from '@/components/Card';
import { Hold } from '@/components/Hold';
import { Step } from '@/components/Step';
import { T } from '@/components/T';
import { HABITS } from '@/data/habits';
import { goNext, progressAt } from '@/lib/onboarding';
import { useApp, type Goal } from '@/store/app';
import { colors } from '@/theme';

const listWords = (items: string[]): string => {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
};

export default function Pledge() {
  const name = useApp((s) => s.name);
  const habits = useApp((s) => s.habits);
  const [signed, setSigned] = useState(false);
  const names = (goal: Goal) => listWords(habits.filter((habit) => habit.goal === goal).map((habit) => (habit.name || HABITS[habit.id].label).toLowerCase()));
  const quitting = names('quit');
  const cutting = names('cutback');
  const what = [quitting && `kicking ${quitting}`, cutting && `being honest about ${cutting}`].filter(Boolean).join(' and ');

  return (
    <Step progress={progressAt('pledge')} title="Make it official" next="Continue" disabled={!signed} onNext={() => goNext('pledge')}>
      <Card tint="green">
        <T variant="heading" color={colors.greenInk}>
          {`I, ${name.trim() || 'me'}, commit to ${what}, one day at a time. When I slip, I'll learn and keep going.`}
        </T>
      </Card>
      <Hold label="Press and hold to sign" doneLabel="Signed" done={signed} onDone={() => setSigned(true)} />
    </Step>
  );
}
