import { StyleSheet, View } from 'react-native';

import { unitOf, type HabitId, type NicotineUnit, type Unit } from '@/data/habits';
import { planOn, type CutPlan } from '@/lib/cutback';
import { todayKey } from '@/lib/dates';
import type { Goal, Tracked } from '@/store/app';
import { colors, space } from '@/theme';
import { Card } from './Card';
import { Option } from './Option';
import { Stepper } from './Stepper';
import { T } from './T';

const MOST_FREE_DAYS = 6;

export type GoalChoice = { goal: Goal; limits: Omit<CutPlan, 'from'> };

/** Where the editor starts: the saved goal, or the habit's usual one. */
export const startingGoal = (habit: Pick<Tracked, 'id' | 'goal' | 'plans' | 'unit'>, isNew: boolean, gated: boolean): GoalChoice => {
  const unit = unitOf(habit);
  const plan = habit.plans[habit.plans.length - 1] ?? planOn(habit.plans, todayKey());
  const usual = gated || (isNew && habit.id === 'scrolling') ? 'cutback' : habit.goal;
  return { goal: usual, limits: { dailyMax: plan?.dailyMax ?? unit?.start ?? 1, freeDays: plan?.freeDays ?? 0 } };
};

export const countWord = (unit: Unit, amount: number): string => `${amount} ${amount === 1 ? unit.one : unit.many}`;

type Props = { id: HabitId; counted?: NicotineUnit; value: GoalChoice; onChange: (value: GoalChoice) => void; gated: boolean };

/** Quit or cut back, with a daily limit and days off. While a doctor is needed first, it only offers tracking. */
export function GoalEditor({ id, counted, value, onChange, gated }: Props) {
  const unit = unitOf({ id, unit: counted });
  if (!unit) return null;

  if (gated) {
    return (
      <Card tint="streak">
        <T variant="heading">Track for now</T>
        <T>
          {"Please talk to a doctor before you stop or cut down, because changing quickly can be dangerous if your body is used to alcohol. Until then, you can log what you drink here and show it to them. We won't set a limit."}
        </T>
      </Card>
    );
  }

  const { goal, limits } = value;
  const setLimits = (change: Partial<typeof limits>) => onChange({ goal, limits: { ...limits, ...change } });
  return (
    <View style={styles.list}>
      <Option label="Quit" detail="Stop fully, and count the days." picked={goal === 'quit'} onPress={() => onChange({ goal: 'quit', limits })} />
      <Option label="Cut back" detail="Set a daily limit, and log as you go." picked={goal === 'cutback'} onPress={() => onChange({ goal: 'cutback', limits })} />
      {goal === 'cutback' ? (
        <Card>
          <Stepper
            label="Most in a day"
            value={countWord(unit, limits.dailyMax)}
            onLess={limits.dailyMax > unit.step ? () => setLimits({ dailyMax: limits.dailyMax - unit.step }) : undefined}
            onMore={limits.dailyMax < unit.most ? () => setLimits({ dailyMax: limits.dailyMax + unit.step }) : undefined}
          />
          <Stepper
            label="Days off a week"
            value={String(limits.freeDays)}
            onLess={limits.freeDays > 0 ? () => setLimits({ freeDays: limits.freeDays - 1 }) : undefined}
            onMore={limits.freeDays < MOST_FREE_DAYS ? () => setLimits({ freeDays: limits.freeDays + 1 }) : undefined}
          />
          <T variant="small" color={colors.muted}>
            Try a limit a little below what you do now, so it feels doable. You can change it anytime.
          </T>
        </Card>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
