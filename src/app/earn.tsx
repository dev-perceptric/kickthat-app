import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { todayKey } from '@/lib/dates';
import { balance, DAILY_CAP, EARN_MINUTES, earnToday, MOST_STEP_MINUTES, type EarnKind } from '@/lib/earn';
import { startWalking } from '@/services/steps';
import { useApp } from '@/store/app';
import { colors, space } from '@/theme';

const WAYS: { kind: Exclude<EarnKind, 'steps'>; label: string; href: Href }[] = [
  { kind: 'lesson', label: 'Finish a lesson', href: '/progress' },
  { kind: 'focus', label: 'Finish a focus session', href: '/focus' },
  { kind: 'pledge', label: 'Make your morning pledge', href: '/' },
  { kind: 'checkIn', label: 'Check in for the day', href: '/checkin' },
  { kind: 'journal', label: 'Write in your journal', href: '/journal' },
];

/** How many minutes are left today, and how to earn more. */
export default function Earn() {
  const saved = useApp((s) => s.earn);
  const walk = useApp((s) => s.walk);
  const [denied, setDenied] = useState(false);
  const today = todayKey();
  const { got } = earnToday(saved, today);

  const askToWalk = async () => setDenied(!(await startWalking()));

  return (
    <Screen>
      <T variant="title">Earn your scroll</T>
      <Card tint="green">
        <T variant="big" color={colors.greenInk}>{`${balance(saved, today)} min`}</T>
        <T color={colors.greenInk}>{`left for today. You can earn up to ${DAILY_CAP} a day, and it clears at midnight.`}</T>
      </Card>

      <Label>Ways to earn</Label>
      <Card>
        {WAYS.map((way) => {
          const done = got[way.kind] !== undefined;
          return (
            <Pressable key={way.kind} accessibilityRole="button" accessibilityState={{ disabled: done }} disabled={done} onPress={() => router.navigate(way.href)} style={styles.row}>
              <Icon name={done ? 'check' : 'chevronRight'} color={done ? colors.green : colors.faint} />
              <T style={styles.flex}>{way.label}</T>
              <T variant="option" color={done ? colors.greenInk : colors.muted}>{`${EARN_MINUTES[way.kind]} min`}</T>
            </Pressable>
          );
        })}
        <View style={styles.row}>
          <Icon name="walk" color={got.steps ? colors.green : colors.faint} />
          <T style={styles.flex}>Every 1,000 steps</T>
          <T variant="option" color={got.steps ? colors.greenInk : colors.muted}>{got.steps ? `${got.steps} of ${MOST_STEP_MINUTES} min` : '5 min'}</T>
        </View>
        {walk || Platform.OS !== 'ios' ? null : <Button label="Count my steps" icon="walk" kind="secondary" onPress={askToWalk} />}
        {denied ? (
          <>
            <T variant="small">To count steps, turn on Motion and Fitness for KickThat in Settings.</T>
            <Button label="Open Settings" kind="ghost" onPress={() => Linking.openSettings()} />
          </>
        ) : null}
      </Card>
      <T variant="small" color={colors.muted}>
        {"Urges, slips and days free never earn minutes, so you can always log them honestly. Minutes can't open the adult site filter."}
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  flex: { flex: 1 },
});
