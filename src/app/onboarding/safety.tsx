import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/Card';
import { Step } from '@/components/Step';
import { T } from '@/components/T';
import { SAFETY_CARDS } from '@/data/support';
import { currentFlags, goNext, progressAt } from '@/lib/onboarding';
import { colors, space } from '@/theme';

/** Shown only when an answer raised a red flag. */
export default function Safety() {
  const flags = currentFlags();
  return (
    <Step
      progress={progressAt('safety')}
      title="Before you start"
      next="I understand"
      onNext={() => goNext('safety')}
      skip={{ label: 'See crisis lines', onPress: () => router.push('/onboarding/crisis') }}>
      <View style={styles.list}>
        {flags.map((flag) => (
          <Card key={flag} tint="streak">
            <T variant="heading">{SAFETY_CARDS[flag].title}</T>
            <T color={colors.ink}>{SAFETY_CARDS[flag].body}</T>
          </Card>
        ))}
      </View>
    </Step>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
