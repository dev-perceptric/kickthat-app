import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { useLanguage } from '@/i18n';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { devotionFor, findMoment, verseOf } from '@/data/faith';
import { dayOfYear } from '@/lib/dates';
import { useProgress } from '@/lib/useProgress';
import { colors, space } from '@/theme';

/** Today's verse, or the one for a hard moment when `moment` is urge, slip or night. */
export default function Faith() {
  const { moment } = useLocalSearchParams<{ moment?: string }>();
  const { today } = useProgress();
  const devotion = findMoment(moment) ?? devotionFor(dayOfYear(today));
  const verse = verseOf(devotion.ref, useLanguage());

  return (
    <Screen footer={<Button label="Amen" onPress={() => router.back()} />}>
      <T variant="title">{devotion.title}</T>
      <Card tint="gold">
        <T variant="heading" raw>{verse.text}</T>
        <Label color={colors.streakInk}>{verse.place}</Label>
      </Card>
      <T>{devotion.thought}</T>
      <View style={{ gap: space.sm }}>
        <Label>A prayer</Label>
        <T>{devotion.prayer}</T>
      </View>
      <T variant="tiny" color={colors.muted}>
        World English Bible, public domain. Prayer goes well with a doctor, a counselor and good friends.
      </T>
    </Screen>
  );
}
