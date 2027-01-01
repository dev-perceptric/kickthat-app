import { router } from 'expo-router';
import { Alert, Platform, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { ChallengeProgress } from '@/components/TodayExtra';
import { CHALLENGES, type Challenge } from '@/data/challenges';
import { useNeedsDoctor } from '@/lib/onboarding';
import { useProgress } from '@/lib/useProgress';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';

const stop = () => {
  if (Platform.OS === 'web') return actions.stopChallenge();
  Alert.alert('Stop this challenge?', 'Its count goes back to zero. Your streaks and logs stay as they are.', [
    { text: 'Keep going', style: 'cancel' },
    { text: 'Stop it', onPress: actions.stopChallenge },
  ]);
};

/** Short goals with an end. One at a time, and a missed day never ends one. */
export default function Challenges() {
  const plus = useApp((s) => s.plus);
  const active = useApp((s) => s.challenge);
  const badges = useApp((s) => s.badges);
  const gated = useNeedsDoctor('alcohol');
  const { focus, byId } = useProgress();

  const open = CHALLENGES.filter((item) => {
    if (item.id === active?.id) return false;
    // A dry month is a cold stop, so it's only for people tracking alcohol who don't need a doctor first.
    if (item.id === 'dryMonth') return byId('alcohol') !== undefined && !gated;
    if (item.id === 'firstWeek') return (focus?.current ?? 0) < item.goal;
    return true;
  });
  const start = (item: Challenge) => (item.free || plus ? actions.startChallenge(item.id) : router.push('/paywall'));

  return (
    <Screen>
      <T variant="title">Challenges</T>
      <T color={colors.muted}>Short goals, one at a time. If you miss a day, the count waits for you.</T>

      {active ? (
        <>
          <Label>Now</Label>
          <ChallengeProgress />
          <Button label="Stop this challenge" kind="ghost" onPress={stop} />
        </>
      ) : null}

      {badges.length > 0 ? (
        <>
          <Label>Your badges</Label>
          <View style={styles.badges}>
            {badges.map((badge) => {
              const item = CHALLENGES.find((challenge) => challenge.id === badge.id);
              return item ? (
                <View key={`${badge.id}-${badge.day}`} style={styles.badge}>
                  <Icon name={item.icon} color={colors.streakInk} />
                  <T variant="small">{item.title}</T>
                </View>
              ) : null;
            })}
          </View>
        </>
      ) : null}

      <Label>{active ? 'Next up' : 'Pick one'}</Label>
      {open.map((item) => (
        <Card key={item.id}>
          <View style={styles.row}>
            <Icon name={item.icon} color={colors.green} />
            <T variant="heading" style={styles.flex}>
              {item.title}
            </T>
            {item.free || plus ? null : <Icon name="lock" color={colors.faint} />}
          </View>
          <T>{item.detail}</T>
          {active ? null : <Button label="Start" kind="secondary" accessibilityHint={item.title} onPress={() => start(item)} />}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg },
  badge: { alignItems: 'center', gap: space.xs },
});
