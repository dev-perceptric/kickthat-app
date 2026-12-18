import { StyleSheet, View } from 'react-native';

import { Option } from '@/components/Option';
import { Step } from '@/components/Step';
import { SOURCES } from '@/data/habits';
import { goNext, progressAt } from '@/lib/onboarding';
import { actions, useApp } from '@/store/app';
import { space } from '@/theme';

export default function Source() {
  const source = useApp((s) => s.source);
  return (
    <Step
      progress={progressAt('source')}
      title="Where did you hear about us?"
      next="Continue"
      disabled={!source}
      onNext={() => goNext('source')}
      skip={{ label: 'Skip', onPress: () => goNext('source') }}>
      <View style={styles.list}>
        {SOURCES.map((item) => (
          <Option key={item} label={item} picked={source === item} onPress={() => actions.setProfile({ source: item })} />
        ))}
      </View>
    </Step>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
