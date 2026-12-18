import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { HABIT_ORDER, HABITS, type HabitId } from '@/data/habits';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';

/** Free: one habit. Plus: as many as you like. Removing the last habit is not allowed. */
export default function Habits() {
  const habits = useApp((s) => s.habits);
  const plus = useApp((s) => s.plus);
  const picked = new Set(habits.map((habit) => habit.id));

  const toggle = (id: HabitId) => {
    const has = picked.has(id);
    if (has && habits.length === 1) return;
    if (!has && !plus && habits.length >= 1) {
      router.push('/paywall');
      return;
    }
    actions.toggleHabit(id);
  };

  return (
    <Screen>
      <T color={colors.muted}>Removing a habit deletes its counter.</T>
      <View style={styles.list}>
        {HABIT_ORDER.map((id) => (
          <Option key={id} label={HABITS[id].label} icon={HABITS[id].icon} picked={picked.has(id)} multi onPress={() => toggle(id)} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
