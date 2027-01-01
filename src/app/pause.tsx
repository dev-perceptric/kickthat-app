import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { locale, tr } from '@/i18n';
import { Breath } from '@/components/Breath';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { todayKey } from '@/lib/dates';
import { balance } from '@/lib/earn';
import { useProgress } from '@/lib/useProgress';
import { screenTime } from '@/services/screenTime';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space, type } from '@/theme';

const TICK_MS = 1000;
const SHORT_BREATH = 10;
const SPENDS = [5, 15] as const;
const EXTRA_MINUTES = 5;

/**
 * The pause before a blocked app: breathe (longer with each pass today), say what you want, then choose.
 * Opened from the block screen's notification, or from the Block tab as a preview.
 */
export default function Pause() {
  const preview = useLocalSearchParams<{ preview?: string }>().preview === '1';
  const passMinutes = useApp((s) => s.blocker.passMinutes);
  const mode = useApp((s) => s.blocker.mode);
  const earn = useApp((s) => s.earn);
  const focusUntil = useApp((s) => s.focusUntil);
  const { focus, winsToday } = useProgress();
  const [stats] = useState(screenTime.stats);
  const limitHit = stats.limitHit === 1;
  const earning = mode === 'earn' && !limitHit;
  const minutes = limitHit ? EXTRA_MINUTES : passMinutes;
  const [left, setLeft] = useState(() => (earning ? SHORT_BREATH : screenTime.waitSeconds(stats.passesToday)));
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
    if (!preview) screenTime.grantPass(minutes);
    router.back();
  };

  const use = (amount: number) => {
    if (!preview) {
      if (!actions.spendMinutes(amount)) return;
      screenTime.grantPass(amount);
    }
    router.back();
  };

  const blocked = focusUntil !== null ? 'Your focus session is still running' : "That's all for today";
  if (!preview && (focusUntil !== null || (limitHit && (mode === 'hard' || stats.extraUsed === 1)))) {
    return (
      <Screen footer={<Button label="Okay" onPress={() => router.back()} />}>
        <T variant="title">{blocked}</T>
        <T color={colors.muted}>{focusUntil !== null ? `Your apps open again at ${new Date(focusUntil).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' })}.` : 'You reached your daily limit. Your apps open again at midnight.'}</T>
      </Screen>
    );
  }

  if (earning) {
    const today = balance(earn, todayKey());
    return (
      <Screen
        footer={
          <>
            {SPENDS.map((amount) => (
              <Button key={amount} label={left > 0 ? `Wait ${left}s` : `Use ${amount} min`} kind="secondary" disabled={left > 0 || today < amount} onPress={() => use(amount)} />
            ))}
            <Button label="Not now" onPress={notNow} />
          </>
        }>
        <T variant="title" center>
          Take a breath first
        </T>
        <Breath running={left > 0} />
        <T variant="heading" center>{`You have ${today} ${today === 1 ? 'minute' : 'minutes'} left today`}</T>
        <Button label="Earn more minutes" kind="ghost" onPress={() => router.replace('/earn')} />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <View style={styles.buttons}>
          <Button label="Not now" onPress={notNow} style={styles.flex} />
          <Button label={left > 0 ? `Wait ${left}s` : `Open ${minutes} min`} kind="secondary" disabled={left > 0 || !intent.trim()} onPress={open} style={styles.flex} />
        </View>
      }>
      <T variant="title" center>
        {limitHit ? 'You reached your daily limit' : 'Take a breath first'}
      </T>
      {limitHit ? <T center>You can take 5 more minutes once today.</T> : null}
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
        placeholder={tr('Reply to a friend')}
        placeholderTextColor={colors.faint}
        style={styles.input}
        accessibilityLabel={tr('What you want to do in the app')}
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
