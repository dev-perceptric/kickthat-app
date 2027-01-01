import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Breath } from '@/components/Breath';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { useProgress } from '@/lib/useProgress';
import { screenTime } from '@/services/screenTime';
import { useApp } from '@/store/app';
import { colors, radius, size, space, type } from '@/theme';

const TICK_MS = 1000;

/**
 * The pause before a blocked app: breathe (longer with each pass today), say what you want, then choose.
 * Opened from the block screen's notification, or from the Block tab as a preview.
 */
export default function Pause() {
  const preview = useLocalSearchParams<{ preview?: string }>().preview === '1';
  const passMinutes = useApp((s) => s.blocker.passMinutes);
  const { focus, winsToday } = useProgress();
  const [left, setLeft] = useState(() => screenTime.waitSeconds(screenTime.stats().passesToday));
  const [intent, setIntent] = useState('');

  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft(left - 1), TICK_MS);
    return () => clearTimeout(timer);
  }, [left]);

  const notNow = () => {
    if (!preview) screenTime.countBackedOut();
    router.back();
  };

  const open = () => {
    if (!preview) screenTime.grantPass(passMinutes);
    router.back();
  };

  return (
    <Screen
      footer={
        <View style={styles.buttons}>
          <Button label="Not now" onPress={notNow} style={styles.flex} />
          <Button label={left > 0 ? `Wait ${left}s` : `Open ${passMinutes} min`} kind="secondary" disabled={left > 0 || !intent.trim()} onPress={open} style={styles.flex} />
        </View>
      }>
      <T variant="title" center>
        Take a breath first
      </T>
      {focus ? (
        <T color={colors.muted} center>
          {`${focus.current} ${focus.dayWord} · ${winsToday} urges beaten today`}
        </T>
      ) : null}
      <Breath running={left > 0} />
      <T variant="heading">What do you want to do there?</T>
      <TextInput
        value={intent}
        onChangeText={setIntent}
        placeholder="Reply to a friend"
        placeholderTextColor={colors.faint}
        style={styles.input}
        accessibilityLabel="What you want to do in the app"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  buttons: { flexDirection: 'row', gap: space.md },
  flex: { flex: 1 },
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
