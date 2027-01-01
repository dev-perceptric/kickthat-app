import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { tr } from '@/i18n';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space, type } from '@/theme';

const INPUT_HEIGHT = 120;

export default function EditWhy() {
  const saved = useApp((s) => s.why);
  const [why, setWhy] = useState(saved);
  return (
    <Screen
      footer={
        <Button
          label="Save"
          disabled={!why.trim()}
          onPress={() => {
            actions.setProfile({ why: why.trim() });
            router.back();
          }}
        />
      }>
      <T variant="title">Your why</T>
      <T color={colors.muted}>We show this when an urge hits.</T>
      <TextInput value={why} onChangeText={setWhy} multiline autoFocus style={styles.input} accessibilityLabel={tr('Your why')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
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
