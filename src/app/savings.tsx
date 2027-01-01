import { router } from 'expo-router';
import { useState } from 'react';

import { useLanguage } from '@/i18n';
import { dollarsFrom, money, typedFrom } from '@/i18n/money';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { ProgressBar } from '@/components/Controls';
import { countWord } from '@/components/GoalEditor';
import { Input } from '@/components/Input';
import { Screen } from '@/components/Screen';
import { Stepper } from '@/components/Stepper';
import { T } from '@/components/T';
import { unitOf } from '@/data/habits';
import { useNeedsDoctor } from '@/lib/onboarding';
import { useProgress, type HabitView } from '@/lib/useProgress';
import { actions, useApp } from '@/store/app';
import { colors } from '@/theme';

/** Something to save for, filled by money not spent on the habit. */
export default function SavingsScreen() {
  const savings = useApp((s) => s.savings);
  const { saved, habits } = useProgress();
  const vietnamese = useLanguage() === 'vi';
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(savings?.name ?? '');
  const [price, setPrice] = useState(savings ? typedFrom(savings.price) : '');
  const amount = dollarsFrom(price);
  // Cut-back habits only count once we know what a normal day was.
  const cutting = habits.filter((habit) => habit.goal === 'cutback' && habit.dollarsPerWeek > 0);
  const spendsNothing = habits.every((habit) => habit.dollarsPerWeek === 0) && saved === 0;

  const save = () => {
    actions.setSavings({ name: name.trim(), price: amount, base: savings?.base ?? 0 });
    setEditing(false);
  };
  const next = () => {
    if (savings) actions.setSavings({ name: '', price: 0, base: savings.base + savings.price });
    setName('');
    setPrice('');
    setEditing(true);
  };

  if (!savings || savings.price === 0 || editing) {
    return (
      <Screen footer={<Button label="Save goal" disabled={!name.trim() || !(amount > 0)} onPress={save} />}>
        <T variant="title">What are you saving for?</T>
        <T color={colors.muted}>{"The money you don't spend on your habit fills the bar, so you can see it add up."}</T>
        <Label>Name it</Label>
        <Input value={name} onChangeText={setName} placeholder="Trip to Da Nang" accessibilityLabel="What you are saving for" />
        <Label>{vietnamese ? 'Price in dong' : 'Price in dollars'}</Label>
        <Input value={price} onChangeText={setPrice} placeholder={vietnamese ? '10000000' : '400'} keyboardType="decimal-pad" accessibilityLabel={vietnamese ? 'Price in dong' : 'Price in dollars'} />
      </Screen>
    );
  }

  const got = Math.min(savings.price, Math.max(0, saved - savings.base));
  const reached = got >= savings.price;
  return (
    <Screen>
      <T variant="title" raw>{savings.name}</T>
      <Card tint={reached ? 'gold' : 'white'}>
        <T variant="big" color={colors.greenInk}>{`About ${money(got)}`}</T>
        <T color={colors.muted}>{`of ${money(savings.price)}`}</T>
        <ProgressBar share={got / savings.price} color={reached ? colors.gold : colors.green} />
        <T variant="small" color={colors.muted}>{"This is an estimate from what you told us you usually spend. It counts money you didn't spend, so it isn't a bank balance."}</T>
      </Card>
      {reached ? (
        <>
          <T variant="heading">You got there. Enjoy it.</T>
          <Button label="Share it" icon="share" onPress={() => router.push({ pathname: '/share', params: { big: money(savings.price), line: 'saved. Goal reached.' } })} />
          <Button label="Set the next goal" kind="secondary" onPress={next} />
        </>
      ) : (
        <Button label="Change goal" kind="secondary" onPress={() => setEditing(true)} />
      )}
      {spendsNothing ? (
        <Card tint="blue">
          <T color={colors.blueInk}>{"You told us your habit doesn't cost money, so this bar won't move for now."}</T>
        </Card>
      ) : null}
      {cutting.map((habit) => (
        <NormalCard key={habit.id} habit={habit} />
      ))}
    </Screen>
  );
}

/** Asks what a normal day was, so a cut-back habit can count too. */
function NormalCard({ habit }: { habit: HabitView }) {
  const unit = unitOf(habit);
  const gated = useNeedsDoctor(habit.id);
  const [amount, setAmount] = useState(habit.normal?.amount ?? unit?.start ?? 1);
  // Someone waiting for a doctor shouldn't see a reward for drinking less.
  if (!unit || gated) return null;
  const same = habit.normal?.amount === amount;
  return (
    <Card>
      <T variant="heading">{`${habit.label}: your normal day before`}</T>
      <T variant="small" color={colors.muted}>We compare this with what you log. Only days when you use the app count.</T>
      <Stepper
        label="Normal day"
        value={countWord(unit, amount)}
        onLess={amount > unit.step ? () => setAmount(amount - unit.step) : undefined}
        onMore={amount < unit.most ? () => setAmount(amount + unit.step) : undefined}
      />
      <Button label={same ? 'Saved' : 'Use this'} kind={same ? 'soft' : 'secondary'} disabled={same} onPress={() => actions.setNormal(habit.id, amount)} />
    </Card>
  );
}
