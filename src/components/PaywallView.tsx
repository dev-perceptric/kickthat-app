import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { locale, tr } from '@/i18n';
import { HABITS } from '@/data/habits';
import { addDays, fromKey, todayKey } from '@/lib/dates';
import { buy, LINKS, openLink, restorePurchases, TRIAL_DAYS, usePlans, type PlanId } from '@/services/purchases';
import { useApp, type Tracked } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Button } from './Button';
import { Card } from './Card';
import { Option } from './Option';
import { Screen } from './Screen';
import { T } from './T';

const PLAN_DAYS = 90;

const STEPS = [
  { title: 'Today', text: 'Your full plan, blocker and lessons unlock.', color: colors.green },
  { title: `Day ${TRIAL_DAYS - 1}`, text: "We'll remind you if notifications are on.", color: colors.streak },
  { title: `Day ${TRIAL_DAYS}`, text: 'Your year starts. Cancel anytime before.', color: colors.blue },
] as const;

const GETS = ['Every habit, not just one', 'The 30-day plan and daily lessons', 'Full blocker: block hours, daily limits, longer focus and a filter lock', 'Insights, step-down plans, challenges and an unlimited journal', 'A daily coaching note at your hardest time'] as const;

/** People who only track are waiting for a doctor's advice, so the title makes no promise about quitting or cutting back. */
const planTitle = (habit: Tracked | undefined, word: string, date: string): string => {
  if (habit?.goal !== 'cutback') return `your plan to kick ${word} by ${date}`;
  return habit.plans.length > 0 ? `your plan to cut back on ${word}` : 'your plan, one day at a time';
};

const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

type Props = { onDone: () => void; freeLabel?: string };

/** KickThat Plus. Honest terms: no fake timers, a reminder before the trial ends, a cancel link in the app. */
export function PaywallView({ onDone, freeLabel = 'Not now' }: Props) {
  const name = useApp((s) => s.name);
  const habits = useApp((s) => s.habits);
  const [plan, setPlan] = useState<PlanId>('yearly');
  const goal = fromKey(addDays(todayKey(), PLAN_DAYS)).toLocaleDateString(locale(), { month: 'long', day: 'numeric' });
  const first = habits[0];
  const habitWord = first ? (first.name || HABITS[first.id].label).toLowerCase() : 'your habit';
  const plans = usePlans();
  const chosen = plans[plan];
  const [busy, setBusy] = useState(false);
  const title = planTitle(first, habitWord, goal);

  const purchase = async () => {
    setBusy(true);
    const bought = await buy(plan);
    setBusy(false);
    if (bought) onDone();
  };

  const restore = async () => {
    if (await restorePurchases()) onDone();
  };

  return (
    <Screen
      footer={
        <>
          <Button label={chosen.trial ? `Start my ${TRIAL_DAYS} free days` : 'Continue'} disabled={busy} onPress={purchase} />
          <T variant="tiny" color={colors.muted} center>
            {chosen.trial ? `${TRIAL_DAYS} days free, then ${chosen.price}. ` : `${chosen.price}. `}
            Renews until you cancel. Cancel anytime in Settings.
          </T>
          <Button label={freeLabel} kind="ghost" onPress={onDone} />
        </>
      }>
      <T variant="label" color={colors.greenInk}>
        KickThat Plus
      </T>
      <T variant="title" raw>{name.trim() ? `${name.trim()}, ${tr(title)}` : capital(tr(title))}</T>
      <View style={styles.list}>
        {GETS.map((get) => (
          <T key={get} raw>{`✓  ${tr(get)}`}</T>
        ))}
      </View>
      {chosen.trial ? (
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
        {(Object.keys(plans) as PlanId[]).map((id) => (
          <Option key={id} label={`${plans[id].title} · ${plans[id].price}`} detail={plans[id].trial ? `${TRIAL_DAYS} days free. ${plans[id].detail}` : plans[id].detail} picked={plan === id} onPress={() => setPlan(id)} />
        ))}
      </View>
      <View style={styles.links}>
        <Button label="Restore" kind="ghost" onPress={restore} />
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
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
});
