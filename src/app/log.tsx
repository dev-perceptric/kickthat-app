import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { tr } from '@/i18n';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { countWord } from '@/components/GoalEditor';
import { Icon } from '@/components/Icon';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { unitOf } from '@/data/habits';
import { roundAmount } from '@/lib/cutback';
import { addDays, dayBefore, shortDay, toKey } from '@/lib/dates';
import { useProgress, type HabitView } from '@/lib/useProgress';
import { actions, useApp } from '@/store/app';
import { colors, size, space } from '@/theme';

const RECENT_DAYS = 7;

const momentFor = (yesterday: boolean): Date => (yesterday ? dayBefore(new Date()) : new Date());

/** Log a use of a cut-back habit, for today or yesterday, and fix mistakes. */
export default function LogUse() {
  const params = useLocalSearchParams<{ habit?: string }>();
  const progress = useProgress();
  const list = progress.habits.filter((habit) => habit.goal === 'cutback');
  const habit = list.find((item) => item.id === params.habit) ?? list[0];
  return habit ? <Log habit={habit} today={progress.today} /> : null;
}

function Log({ habit, today }: { habit: HabitView; today: string }) {
  const uses = useApp((s) => s.uses);
  const [yesterday, setYesterday] = useState(false);
  const unit = unitOf(habit);
  if (!unit) return null;

  const oldest = addDays(today, -RECENT_DAYS);
  const recent = uses.filter((use) => use.habit === habit.id && use.unit === habit.unit && toKey(new Date(use.at)) > oldest);
  const add = (amount: number) => actions.logUse(habit.id, amount, momentFor(yesterday));

  return (
    <Screen footer={<Button label="Done" onPress={() => router.back()} />}>
      <T variant="title">{`Log: ${habit.label.toLowerCase()}`}</T>
      <Card tint="green">
        <T variant="heading" color={colors.greenInk}>{`Today: ${countWord(unit, habit.usedToday)}`}</T>
        <T color={colors.greenInk}>{habit.week.limit === null ? `This week: ${countWord(unit, habit.week.used)}` : `This week: ${habit.week.used} of ${countWord(unit, habit.week.limit)}`}</T>
      </Card>

      <View style={styles.row}>
        <View style={styles.flex}>
          <Option label="Today" picked={!yesterday} onPress={() => setYesterday(false)} />
        </View>
        <View style={styles.flex}>
          <Option label="Yesterday" picked={yesterday} onPress={() => setYesterday(true)} />
        </View>
      </View>

      <Label>Tap to add</Label>
      <View style={styles.list}>
        {unit.quick.map((item) => (
          <Button key={item.label} label={item.label} icon="plus" kind="secondary" onPress={() => add(item.amount)} />
        ))}
      </View>
      {habit.id === 'alcohol' ? (
        <T variant="small" color={colors.muted}>
          {habit.unit === 'tenGrams' ? 'One unit is 10 grams of alcohol, about three quarters of a can of beer.' : 'Counted in US standard drinks, with 14 grams of alcohol each.'}
        </T>
      ) : null}

      {recent.length > 0 ? (
        <>
          <Label>Last 7 days</Label>
          <Card>
            {recent.map((use) => (
              <View key={use.id} style={styles.entry}>
                <T style={styles.flex}>{shortDay(toKey(new Date(use.at)), today)}</T>
                <T>{countWord(unit, roundAmount(use.amount))}</T>
                <Pressable accessibilityRole="button" accessibilityLabel={tr('Remove this entry')} hitSlop={space.md} onPress={() => actions.removeUse(use.id)}>
                  <Icon name="trash" color={colors.faint} size={size.iconSmall} />
                </Pressable>
              </View>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md },
  flex: { flex: 1 },
  list: { gap: space.md },
  entry: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
});
