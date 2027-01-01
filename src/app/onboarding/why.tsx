import { StyleSheet, TextInput, View } from 'react-native';

import { tr } from '@/i18n';
import { Option } from '@/components/Option';
import { Step } from '@/components/Step';
import { WHY_IDEAS } from '@/data/habits';
import { goNext, progressAt } from '@/lib/onboarding';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space, type } from '@/theme';

export default function Why() {
  const why = useApp((s) => s.why);
  return (
    <Step
      progress={progressAt('why')}
      title="Why are you doing this?"
      subtitle="We'll show you this when an urge hits."
      next="Continue"
      disabled={!why.trim()}
      onNext={() => goNext('why')}>
      <TextInput
        value={why}
        onChangeText={(text) => actions.setProfile({ why: text })}
        placeholder={tr('In your own words')}
        placeholderTextColor={colors.faint}
        multiline
        style={styles.input}
        accessibilityLabel={tr('Your why')}
      />
      <View style={styles.list}>
        {WHY_IDEAS.map((idea) => (
          <Option key={idea} label={idea} picked={why === tr(idea)} onPress={() => actions.setProfile({ why: tr(idea) })} />
        ))}
      </View>
    </Step>
  );
}

const INPUT_HEIGHT = 96;

const styles = StyleSheet.create({
  list: { gap: space.md },
  input: {
    ...type.body,
    color: colors.ink,
    minHeight: INPUT_HEIGHT,
    borderRadius: radius.md,
    borderWidth: size.border,
    borderColor: colors.line,
    backgroundColor: colors.snow,
    padding: space.lg,
    textAlignVertical: 'top',
  },
});
