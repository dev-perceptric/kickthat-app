import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { HABITS } from '@/data/habits';
import { addDays, fromKey, todayKey } from '@/lib/dates';
import { buy, LINKS, openLink, PLANS, restorePurchases, TRIAL_DAYS, type PlanId } from '@/services/purchases';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Button } from './Button';
import { Card } from './Card';
import { Option } from './Option';
import { Screen } from './Screen';
import { T } from './T';

const PLAN_DAYS = 90;

const STEPS = [
  { title: 'Today', text: 'Your full plan, blocker and lessons unlock.', color: colors.green },
  { title: `Day ${TRIAL_DAYS - 1}`, text: "We remind you before you're charged.", color: colors.streak },
  { title: `Day ${TRIAL_DAYS}`, text: 'Your year starts. Cancel anytime before.', color: colors.blue },
] as const;

const GETS = ['Every habit, not just one', 'The 30-day plan and daily lessons', 'Full blocker: block hours, hard block, adult filter'] as const;

type Props = { onDone: () => void; freeLabel?: string };

/** KickThat Plus. Honest terms: no fake timers, a reminder before the trial ends, a cancel link in the app. */
export function PaywallView({ onDone, freeLabel = 'Not now' }: Props) {
  const name = useApp((s) => s.name);
  const habits = useApp((s) => s.habits);
  const [plan, setPlan] = useState<PlanId>('yearly');
  const goal = fromKey(addDays(todayKey(), PLAN_DAYS)).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  const first = habits[0];
  const habitWord = first ? (first.name || HABITS[first.id].label).toLowerCase() : 'your habit';
  const chosen = PLANS[plan];

  const purchase = async () => {
    if (await buy(plan)) onDone();
  };

  return (
    <Screen
      footer={
        <>
          <Button label={chosen.trial ? `Start my ${TRIAL_DAYS} free days` : 'Continue'} onPress={purchase} />
          <T variant="tiny" color={colors.muted} center>
            {chosen.trial ? `${TRIAL_DAYS} days free, then ${chosen.price}. ` : `${chosen.price}. `}
            Cancel anytime in Settings.
          </T>
          <Button label={freeLabel} kind="ghost" onPress={onDone} />
        </>
      }>
      <T variant="label" color={colors.greenInk}>
        KickThat Plus
      </T>
      <T variant="title">{name.trim() ? `${name.trim()}, your plan to kick ${habitWord} by ${goal}` : `Your plan to kick ${habitWord} by ${goal}`}</T>
      <View style={styles.list}>
        {GETS.map((get) => (
          <T key={get}>{`✓  ${get}`}</T>
        ))}
      </View>
      {plan === 'yearly' ? (
        <Card>
          {STEPS.map((step) => (
            <View key={step.title} style={styles.step}>
              <View style={[styles.dot, { backgroundColor: step.color }]} />
              <View style={styles.stepText}>
                <T variant="option">{step.title}</T>
                <T variant="small" color={colors.muted}>
                  {step.text}
                </T>
              </View>
            </View>
          ))}
        </Card>
      ) : null}
      <View style={styles.list}>
        {(Object.keys(PLANS) as PlanId[]).map((id) => (
          <Option key={id} label={`${PLANS[id].title} · ${PLANS[id].price}`} detail={PLANS[id].detail} picked={plan === id} onPress={() => setPlan(id)} />
        ))}
      </View>
      <View style={styles.links}>
        <Button label="Restore" kind="ghost" onPress={restorePurchases} />
        <Button label="Terms" kind="ghost" onPress={() => openLink(LINKS.terms)} />
        <Button label="Privacy" kind="ghost" onPress={() => openLink(LINKS.privacy)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  step: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start', paddingVertical: space.xs },
  dot: { width: size.check, height: size.check, borderRadius: radius.pill },
  stepText: { flex: 1 },
  links: { flexDirection: 'row', justifyContent: 'center' },
});
