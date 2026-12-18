import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { Step } from '@/components/Step';
import { T } from '@/components/T';
import { goNext, progressAt } from '@/lib/onboarding';
import { askPermission, syncReminders } from '@/services/notifications';
import { getState } from '@/store/app';
import { colors, space } from '@/theme';

export default function Reminders() {
  const allow = async () => {
    if (await askPermission()) await syncReminders(getState().reminders);
    goNext('reminders');
  };

  return (
    <Step
      progress={progressAt('reminders')}
      title="We'll check in at your hardest times"
      subtitle="A promise in the morning, a check-in at night."
      next="Turn on reminders"
      onNext={allow}
      skip={{ label: 'Not now', onPress: () => goNext('reminders') }}>
      <Card>
        <View style={styles.row}>
          <Icon name="bell" color={colors.green} />
          <View style={styles.text}>
            <T variant="option">Good morning</T>
            <T variant="small" color={colors.muted}>
              Make your promise for today.
            </T>
          </View>
        </View>
      </Card>
      <T variant="small" color={colors.muted}>
        Reminders never name your habit on the lock screen.
      </T>
    </Step>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  text: { flex: 1 },
});
