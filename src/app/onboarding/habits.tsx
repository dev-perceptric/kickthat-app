import { StyleSheet, TextInput, View } from 'react-native';

import { tr } from '@/i18n';
import { Option } from '@/components/Option';
import { Step } from '@/components/Step';
import { HABIT_ORDER, HABITS } from '@/data/habits';
import { localUnit } from '@/i18n/units';
import { goNext, progressAt } from '@/lib/onboarding';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space, type } from '@/theme';

export default function PickHabits() {
  const habits = useApp((s) => s.habits);
  const picked = new Set(habits.map((habit) => habit.id));
  const custom = habits.find((habit) => habit.id === 'custom');

  return (
    <Step
      progress={progressAt('habits')}
      title="What do you want to kick?"
      subtitle="Pick as many as you like."
      next="Continue"
      disabled={habits.length === 0}
      onNext={() => goNext('habits')}>
      <View style={styles.list}>
        {HABIT_ORDER.map((id) => (
          <Option key={id} label={HABITS[id].label} icon={HABITS[id].icon} picked={picked.has(id)} multi onPress={() => actions.toggleHabit(id, localUnit(id))} />
        ))}
        {custom ? (
          <TextInput
            value={custom.name ?? ''}
            onChangeText={(name) => actions.setHabitName('custom', name)}
            placeholder={tr('Name it, like sugar or gaming')}
            placeholderTextColor={colors.faint}
            style={styles.input}
            accessibilityLabel={tr('Name of your habit')}
          />
        ) : null}
      </View>
    </Step>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  input: {
    ...type.body,
    color: colors.ink,
    minHeight: size.input,
    borderRadius: radius.md,
    borderWidth: size.border,
    borderColor: colors.line,
    backgroundColor: colors.snow,
    paddingHorizontal: space.lg,
  },
});
