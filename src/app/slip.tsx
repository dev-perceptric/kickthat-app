import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { tr } from '@/i18n';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { HABITS, TRIGGERS, type HabitId } from '@/data/habits';
import { FEELINGS } from '@/data/support';
import { useProgress } from '@/lib/useProgress';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space, type } from '@/theme';

const INPUT_HEIGHT = 80;

/** Log a slip with no shame words. Only the current streak resets. */
export default function Slip() {
  const params = useLocalSearchParams<{ habit?: string }>();
  const tracked = useApp((s) => s.habits);
  // Cut-back habits use the log instead.
  const habits = tracked.filter((item) => item.goal === 'quit');
  const faith = useApp((s) => s.faith);
  const progress = useProgress();
  const fallback = habits.find((item) => item.id === progress.focus?.id)?.id ?? habits[0]?.id;
  const [habit, setHabit] = useState<HabitId | undefined>(habits.some((h) => h.id === params.habit) ? (params.habit as HabitId) : fallback);
  const [trigger, setTrigger] = useState('');
  const [feeling, setFeeling] = useState('');
  const [change, setChange] = useState('');
  const [restart, setRestart] = useState(false);
  const onBreak = tracked.find((item) => item.id === habit)?.tbreak;
  const current = habit ? progress.byId(habit) : undefined;

  const save = () => {
    if (!habit) return;
    actions.logSlip({ habit, trigger, feeling, change: change.trim() }, restart);
    router.back();
  };

  return (
    <Screen footer={<Button label="Save and keep going" disabled={!habit || !trigger} onPress={save} />}>
      <T variant="title">{"That's okay. Let's learn from it."}</T>
      {current ? (
        <Card tint="green">
          <T color={colors.greenInk}>
            {`Your ${current.total} ${current.total === 1 ? 'day' : 'days'} still count. Total days and your best streak stay. Only the current streak starts again.`}
          </T>
        </Card>
      ) : null}

      <Button label="Listen first" icon="heart" kind="secondary" onPress={() => router.push({ pathname: '/listen/[id]', params: { id: 'after' } })} />
      {faith ? <Button label="Pray first" kind="ghost" onPress={() => router.push({ pathname: '/faith', params: { moment: 'slip' } })} /> : null}

      {habits.length > 1 ? (
        <>
          <Label>Which habit?</Label>
          <View style={styles.list}>
            {habits.map((item) => (
              <Option key={item.id} label={item.name || HABITS[item.id].label} picked={habit === item.id} onPress={() => setHabit(item.id)} />
            ))}
          </View>
        </>
      ) : null}

      <Label>What set it off?</Label>
      <View style={styles.chips}>
        {TRIGGERS.map((item) => (
          <View key={item} style={styles.chip}>
            <Option label={item} picked={trigger === item} onPress={() => setTrigger(item)} />
          </View>
        ))}
      </View>

      <Label>How do you feel?</Label>
      <View style={styles.chips}>
        {FEELINGS.map((item) => (
          <View key={item} style={styles.chip}>
            <Option label={item} picked={feeling === item} onPress={() => setFeeling(item)} />
          </View>
        ))}
      </View>

      {onBreak ? (
        <>
          <Label>Your tolerance break</Label>
          <View style={styles.list}>
            <Option label="Carry on from today" detail="One slip doesn't undo the break." picked={!restart} onPress={() => setRestart(false)} />
            <Option label="Start the break again" detail={`Back to day 1 of ${onBreak.days}.`} picked={restart} onPress={() => setRestart(true)} />
          </View>
        </>
      ) : null}

      <Label>Next time, I will…</Label>
      <TextInput
        value={change}
        onChangeText={setChange}
        placeholder={tr("If I'm bored after work, then I'll go for a walk")}
        placeholderTextColor={colors.faint}
        multiline
        style={styles.input}
        accessibilityLabel={tr('Your plan for next time')}
      />
    </Screen>
  );
}

const HALF_WIDTH = '47%';

const styles = StyleSheet.create({
  list: { gap: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { width: HALF_WIDTH, flexGrow: 1 },
  input: {
    ...type.body,
    color: colors.ink,
    minHeight: INPUT_HEIGHT,
    borderRadius: radius.md,
    borderWidth: size.border,
    borderColor: colors.line,
    backgroundColor: colors.snow,
    padding: space.lg,
    textAlignVertical: 'top',
  },
});
