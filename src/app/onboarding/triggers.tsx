import { StyleSheet, View } from 'react-native';

import { Option } from '@/components/Option';
import { Step } from '@/components/Step';
import { TRIGGERS } from '@/data/habits';
import { goNext, progressAt } from '@/lib/onboarding';
import { actions, useApp } from '@/store/app';
import { space } from '@/theme';

export default function Triggers() {
  const triggers = useApp((s) => s.triggers);
  return (
    <Step
      progress={progressAt('triggers')}
      title="When do urges usually hit?"
      subtitle="Pick your top ones. We'll check in at those times."
      next="Continue"
      disabled={triggers.length === 0}
      onNext={() => goNext('triggers')}>
      <View style={styles.list}>
        {TRIGGERS.map((trigger) => (
          <Option key={trigger} label={trigger} picked={triggers.includes(trigger)} multi onPress={() => actions.toggleTrigger(trigger)} />
        ))}
      </View>
    </Step>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
