import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { tr } from '@/i18n';
import { Button } from '@/components/Button';
import { Label } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { MOODS } from '@/data/support';
import { todayKey } from '@/lib/dates';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space, type } from '@/theme';

const MAX_CRAVING = 10;
const CRAVING_STEPS = Array.from({ length: MAX_CRAVING + 1 }, (_, step) => step);
const NO_MOOD = -1;

/** Evening check-in: mood, cravings, on track or not, one line. */
export default function CheckIn() {
  const saved = useApp((s) => s.checkIns[todayKey()]);
  const quitting = useApp((s) => s.habits.some((habit) => habit.goal === 'quit'));
  const [mood, setMood] = useState(saved?.mood ?? NO_MOOD);
  const [craving, setCraving] = useState(saved?.craving ?? 0);
  const [note, setNote] = useState(saved?.note ?? '');

  const save = (next?: '/slip' | '/log') => {
    actions.saveCheckIn({ mood, craving, note: note.trim() });
    if (next) router.replace(next);
    else router.back();
  };

  return (
    <Screen
      footer={
        <>
          <Button label="I stayed on track" disabled={mood === NO_MOOD} onPress={() => save()} />
          {quitting ? (
            <Button label="I slipped today" kind="ghost" disabled={mood === NO_MOOD} onPress={() => save('/slip')} />
          ) : (
            <Button label="Log something first" kind="ghost" disabled={mood === NO_MOOD} onPress={() => save('/log')} />
          )}
        </>
      }>
      <T variant="title">How did today go?</T>

      <Label>Mood</Label>
      <View style={styles.row}>
        {MOODS.map((label, index) => (
          <Pressable
            key={label}
            accessibilityRole="radio"
            accessibilityState={{ checked: mood === index }}
            onPress={() => setMood(index)}
            style={[styles.mood, mood === index && styles.on]}>
            <T variant="small" color={mood === index ? colors.greenInk : colors.ink}>
              {label}
            </T>
          </Pressable>
        ))}
      </View>

      <Label>{`Cravings today: ${craving} of ${MAX_CRAVING}`}</Label>
      <View style={styles.row}>
        {CRAVING_STEPS.map((step) => (
          <Pressable
            key={step}
            accessibilityRole="radio"
            accessibilityLabel={tr(`Cravings ${step}`)}
            accessibilityState={{ checked: craving === step }}
            onPress={() => setCraving(step)}
            style={[styles.dot, step <= craving && styles.dotOn]}
          />
        ))}
      </View>

      <Label>One line about today</Label>
      <TextInput value={note} onChangeText={setNote} placeholder={tr('Optional')} placeholderTextColor={colors.faint} style={styles.input} accessibilityLabel={tr('Note')} />
    </Screen>
  );
}

const DOT = 22;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'space-between' },
  mood: { paddingHorizontal: space.md, height: size.chip, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.line, justifyContent: 'center' },
  on: { borderColor: colors.greenLight, backgroundColor: colors.greenSoft },
  dot: { width: DOT, height: DOT, borderRadius: radius.pill, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.streak },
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
