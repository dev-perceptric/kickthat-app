import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { countWord } from '@/components/GoalEditor';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { Stepper } from '@/components/Stepper';
import { T } from '@/components/T';
import { HABITS, NICOTINE_UNITS, unitOf, type NicotineUnit, type Unit } from '@/data/habits';
import { dayTotals } from '@/lib/cutback';
import { addDays, fromKey, todayKey, type DayKey } from '@/lib/dates';
import { averageUse, buildLevels, canStepDown } from '@/lib/stepdown';
import { actions, useApp, type Tracked } from '@/store/app';
import { colors, space } from '@/theme';

const DAYS_PER_WEEK = 7;
const GENTLE = 8;
const STEADY = 6;
const QUICK = 4;
const FEWEST_STEPS = 3;
const SPEEDS = [
  { label: 'Gentle', weeks: GENTLE },
  { label: 'Steady', weeks: STEADY },
  { label: 'Quick', weeks: QUICK },
] as const;
const NICOTINE_CHOICES = Object.keys(NICOTINE_UNITS) as NicotineUnit[];

/** A starting point for the picker that leaves room for a few steps. */
const usualAmount = (unit: Unit | undefined): number => (unit ? Math.max(unit.start, unit.step * FEWEST_STEPS) : FEWEST_STEPS);

const longDay = (day: DayKey): string => fromKey(day).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
const capital = (word: string): string => `${word.charAt(0).toUpperCase()}${word.slice(1)}`;

/** Plans a step-down: what, how much, where to end, and how fast. Never offered for alcohol. */
export default function StepDownScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const habit = useApp((s) => s.habits.find((item) => item.id === id));
  return habit && canStepDown(habit.id) ? <Setup habit={habit} /> : null;
}

function Setup({ habit }: { habit: Tracked }) {
  const plus = useApp((s) => s.plus);
  const uses = useApp((s) => s.uses);
  const { baseline } = habit;
  const [counted, setCounted] = useState<NicotineUnit | undefined>(habit.id === 'nicotine' ? (habit.unit ?? 'cigarette') : undefined);
  const unit = unitOf({ id: habit.id, unit: counted });
  const step = unit?.step ?? 1;
  const average = baseline ? averageUse(dayTotals(uses, habit.id, habit.unit), baseline.from, todayKey(), step) : null;
  const [normal, setNormal] = useState(average ?? usualAmount(unit));
  const [unsure, setUnsure] = useState(false);
  const [target, setTarget] = useState(baseline?.target ?? 0);
  const [weeks, setWeeks] = useState<number>(baseline?.weeks ?? STEADY);
  if (!unit) return null;

  const end = Math.min(target, normal - step);
  // Without a normal amount yet, any end amount can be picked. It's fitted to their average later.
  const shownEnd = unsure ? target : end;
  const levels = buildLevels(normal, end, weeks, step);
  const start = todayKey();
  const finish = longDay(addDays(start, (levels.length - 1) * DAYS_PER_WEEK));

  const pickUnit = (next: NicotineUnit) => {
    setCounted(next);
    setNormal(usualAmount(NICOTINE_UNITS[next]));
    setTarget(0);
  };

  const begin = () => {
    if (!plus) return router.push('/paywall');
    if (unsure) actions.startBaseline(habit.id, counted, target, weeks);
    else actions.startStepDown(habit.id, { unit: counted, normal, target: end, weeks });
    router.dismissTo('/');
  };

  return (
    <Screen footer={<Button label={unsure ? 'Start with 3 days of logging' : 'Start this plan'} onPress={begin} />}>
      <T variant="title">Step down, week by week</T>
      <T color={colors.muted}>A little less each week, so your body and your routine have time to adjust.</T>

      {habit.id === 'nicotine' ? (
        <>
          <Label>What do you use?</Label>
          <View style={styles.list}>
            {NICOTINE_CHOICES.map((item) => (
              <Option key={item} label={capital(NICOTINE_UNITS[item].many)} picked={counted === item} onPress={() => pickUnit(item)} />
            ))}
          </View>
        </>
      ) : null}

      <Label>{average === null ? 'How much on a normal day?' : 'Your normal day, from your logs'}</Label>
      <Card>
        {unsure ? (
          <T>{"That's fine. Log as you go for 3 days and change nothing yet. Then we'll work out your normal amount and show you the plan."}</T>
        ) : (
          <Stepper
            label="Normal day"
            value={countWord(unit, normal)}
            onLess={normal > step ? () => setNormal(normal - step) : undefined}
            onMore={normal < unit.most ? () => setNormal(normal + step) : undefined}
          />
        )}
        {average === null ? <Button label={unsure ? 'I know my amount' : "I'm not sure"} kind="ghost" onPress={() => setUnsure(!unsure)} /> : null}
      </Card>

      <Label>Where do you want to end?</Label>
      <Card>
        <Stepper
          label="Each day"
          value={shownEnd === 0 ? 'Zero' : countWord(unit, shownEnd)}
          onLess={shownEnd > 0 ? () => setTarget(Math.max(0, shownEnd - step)) : undefined}
          onMore={(unsure ? target < unit.most : end < normal - step) ? () => setTarget(shownEnd + step) : undefined}
        />
      </Card>

      <Label>How fast?</Label>
      <View style={styles.list}>
        {SPEEDS.map((speed) => (
          <Option key={speed.label} label={speed.label} detail={`${speed.weeks} weeks`} picked={weeks === speed.weeks} onPress={() => setWeeks(speed.weeks)} />
        ))}
      </View>

      {unsure ? null : (
        <>
          <Label>Your plan</Label>
          <Card>
            {levels.map((level, index) => (
              <View key={`${level}-${index}`} style={styles.row}>
                <T color={colors.muted} style={styles.flex}>
                  {longDay(addDays(start, index * DAYS_PER_WEEK))}
                </T>
                <T variant="option">{level === 0 ? 'Zero' : `${countWord(unit, level)} a day`}</T>
              </View>
            ))}
          </Card>
          <Card tint="green">
            <T variant="heading" color={colors.greenInk}>
              {end === 0 ? `Your quit date: ${finish}` : `You get there on ${finish}`}
            </T>
            <T color={colors.greenInk}>{"The next step starts after a week with 5 days on plan. A hard week repeats, and the date moves. Nothing resets."}</T>
          </Card>
        </>
      )}
      <Facts habit={habit} counted={counted} />
    </Screen>
  );
}

function Facts({ habit, counted }: { habit: Tracked; counted: NicotineUnit | undefined }) {
  if (habit.id === 'scrolling') return null;
  if (habit.id === 'weed') {
    return (
      <Card tint="blue">
        <T color={colors.blueInk}>Cutting down slowly may make withdrawal easier. The research on this is still thin, so go by how you feel, and talk to a doctor if it gets rough.</T>
      </Card>
    );
  }
  return (
    <Card tint="blue">
      <T variant="heading" color={colors.blueInk}>
        {counted === 'cigarette' ? 'Patches, gum and lozenges can help' : 'Talk to someone who knows'}
      </T>
      <T color={colors.blueInk}>
        {counted === 'cigarette'
          ? 'They give you nicotine without the smoke, which takes the edge off cravings. Ask a doctor or pharmacist which one fits you, and how much to use.'
          : `A doctor or pharmacist can help you plan this.${counted === 'puff' ? ' No medicine is FDA-approved for quitting vaping yet, so their advice matters.' : ''}`}
      </T>
      <T variant="small" color={colors.blueInk}>{`This plan tracks ${HABITS.nicotine.label.toLowerCase()}. It isn't medical advice.`}</T>
    </Card>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.xs },
  flex: { flex: 1 },
});
