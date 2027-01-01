import { Platform, StyleSheet, View } from 'react-native';

import { showAlert } from '@/i18n/alert';
import type { SafetyFlag } from '@/data/habits';
import { EMERGENCY_SIGNS, SAFETY_CARDS } from '@/data/support';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';
import { Button } from './Button';
import { Card } from './Card';
import { T } from './T';

const confirmDoctor = (): void => {
  // Alert has no buttons on web, which is only used for previews.
  if (Platform.OS === 'web') return actions.setDoctorOk();
  showAlert('Is a doctor helping you?', 'Only tap yes if a doctor knows how much you drink and has told you how to stop or cut down safely.', [
    { text: 'Not yet', style: 'cancel' },
    { text: 'Yes', onPress: actions.setDoctorOk },
  ]);
};

/** Warning cards raised by quiz answers. The alcohol card stays until a doctor is involved. */
export function SafetyCards({ flags }: { flags: SafetyFlag[] }) {
  const doctorOk = useApp((s) => s.doctorOk);
  return (
    <View style={styles.list}>
      {flags.map((flag) => (
        <Card key={flag} tint="streak">
          <T variant="heading">{SAFETY_CARDS[flag].title}</T>
          <T color={colors.ink}>{SAFETY_CARDS[flag].body}</T>
          {flag === 'alcoholWithdrawal' ? (
            <>
              <T variant="small">{EMERGENCY_SIGNS}</T>
              {doctorOk ? <T color={colors.greenInk}>{"Good. Please follow your doctor's plan first."}</T> : <Button label="I've talked to a doctor" kind="secondary" onPress={confirmDoctor} />}
            </>
          ) : null}
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
