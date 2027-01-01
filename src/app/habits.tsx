import { router } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';

import { showAlert } from '@/i18n/alert';
import { Card, Label } from '@/components/Card';
import { Row } from '@/components/Controls';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { HABIT_ORDER, HABITS, type HabitId } from '@/data/habits';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';

const remove = (id: HabitId): void => {
  // Alert has no buttons on web, which is only used for previews.
  if (Platform.OS === 'web') return actions.toggleHabit(id);
  showAlert(`Remove ${HABITS[id].label.toLowerCase()}?`, 'Its counter and streaks will be deleted.', [
    { text: 'Keep it', style: 'cancel' },
    { text: 'Remove', style: 'destructive', onPress: () => actions.toggleHabit(id) },
  ]);
};

/** Free: one habit. Plus: as many as you like. Removing the last habit is not allowed. */
export default function Habits() {
  const habits = useApp((s) => s.habits);
  const plus = useApp((s) => s.plus);
  const picked = new Set(habits.map((habit) => habit.id));
  const goals = habits.filter((habit) => HABITS[habit.id].unit);

  const toggle = (id: HabitId) => {
    const has = picked.has(id);
    if (has && habits.length === 1) return;
    if (has) remove(id);
    else if (plus || habits.length === 0) router.push({ pathname: '/add/[id]', params: { id } });
    else router.push('/paywall');
  };

  return (
    <Screen>
      {goals.length > 0 ? (
        <>
          <Label>Your goals</Label>
          <Card>
            {goals.map((habit) => (
              <Row
                key={habit.id}
                label={habit.name || HABITS[habit.id].label}
                value={habit.goal === 'quit' ? 'Quit' : 'Cut back'}
                onPress={() => router.push({ pathname: '/goal/[id]', params: { id: habit.id } })}
              />
            ))}
          </Card>
        </>
      ) : null}
      <Label>Habits</Label>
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
