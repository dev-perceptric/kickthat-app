import { StyleSheet, TextInput, View } from 'react-native';

import { tr } from '@/i18n';
import { Label } from '@/components/Card';
import { Option } from '@/components/Option';
import { Step } from '@/components/Step';
import { AGE_RANGES } from '@/data/habits';
import { goNext, progressAt } from '@/lib/onboarding';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space, type } from '@/theme';

export default function AboutYou() {
  const name = useApp((s) => s.name);
  const age = useApp((s) => s.age);

  return (
    <Step progress={progressAt('you')} title="What should we call you?" next="Continue" disabled={!name.trim() || !age} onNext={() => goNext('you')}>
      <TextInput
        value={name}
        onChangeText={(text) => actions.setProfile({ name: text })}
        placeholder={tr('First name or nickname')}
        placeholderTextColor={colors.faint}
        autoCapitalize="words"
        autoComplete="given-name"
        style={styles.input}
        accessibilityLabel={tr('Your name')}
      />
      <Label>Your age</Label>
      <View style={styles.list}>
        {AGE_RANGES.map((range) => (
          <Option key={range} label={range} picked={age === range} onPress={() => actions.setProfile({ age: range })} />
        ))}
      </View>
    </Step>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  input: {
    ...type.body,
    color: colors.ink,
    minHeight: size.input,
    borderRadius: radius.md,
    borderWidth: size.border,
    borderColor: colors.line,
    backgroundColor: colors.snow,
    paddingHorizontal: space.lg,
  },
});
