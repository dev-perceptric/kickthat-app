import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { Step } from '@/components/Step';
import { T } from '@/components/T';
import { goNext, progressAt } from '@/lib/onboarding';
import { screenTime } from '@/services/screenTime';
import { actions } from '@/store/app';
import { colors, space } from '@/theme';

const POINTS = [
  { icon: 'hand', text: 'A pause screen shows before the apps you pick. Breathe first, then decide.' },
  { icon: 'shield', text: "Apple's adult-site filter for Safari and other browsers." },
  { icon: 'lock', text: 'Apple never shows us which apps you use or what you see.' },
] as const;

export default function BlockerIntro() {
  const allow = async () => {
    const authorized = await screenTime.requestAccess();
    actions.setBlocker({ authorized });
    goNext('blocker');
  };

  return (
    <Step
      progress={progressAt('blocker')}
      title="Put a pause before the scroll"
      subtitle="KickThat uses Apple's Screen Time. Next, Apple will ask for your OK."
      next="Allow Screen Time"
      onNext={allow}
      skip={{ label: 'Set up later', onPress: () => goNext('blocker') }}>
      <Card>
        {POINTS.map((point) => (
          <View key={point.icon} style={styles.row}>
            <Icon name={point.icon} color={colors.green} />
            <T style={styles.text}>{point.text}</T>
          </View>
        ))}
      </Card>
    </Step>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.xs },
  text: { flex: 1 },
});
