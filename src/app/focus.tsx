import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Row, Toggle } from '@/components/Controls';
import { Option } from '@/components/Option';
import { Pet } from '@/components/Pet';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { useProgress } from '@/lib/useProgress';
import { screenTime } from '@/services/screenTime';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';

const FREE_MINUTES = 15;
const LENGTHS = [
  { minutes: FREE_MINUTES, label: '15 minutes' },
  { minutes: 30, label: '30 minutes' },
  { minutes: 60, label: '1 hour' },
  { minutes: 120, label: '2 hours' },
] as const;
const TICK_MS = 1000;
const SECONDS_PER_MINUTE = 60;
const TWO_DIGITS = 2;

const clock = (ms: number): string => {
  const seconds = Math.max(0, Math.ceil(ms / TICK_MS));
  return `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${String(seconds % SECONDS_PER_MINUTE).padStart(TWO_DIGITS, '0')}`;
};

/** Blocks the picked apps for a set time. There is no early end, and the screen says so first. */
export default function Focus() {
  const until = useApp((s) => s.focusUntil);
  return until ? <Running until={until} /> : <Setup />;
}

function Running({ until }: { until: number }) {
  const { pet } = useProgress();
  const [left, setLeft] = useState(() => until - Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      const now = until - Date.now();
      setLeft(now);
      if (now > 0) return;
      screenTime.reconcile();
      actions.catchUp();
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [until]);
  return (
    <Screen scroll={false} footer={<Button label="Close" kind="secondary" onPress={() => router.back()} />}>
      <View style={styles.center}>
        <Pet level={pet.level} />
        <T variant="hero" color={colors.greenInk} accessibilityLabel={`${Math.ceil(left / TICK_MS / SECONDS_PER_MINUTE)} minutes left`}>
          {clock(left)}
        </T>
        <T variant="heading" center>
          Your apps are resting
        </T>
        <T color={colors.muted} center>
          You can close KickThat. They open again on their own.
        </T>
      </View>
    </Screen>
  );
}

function Setup() {
  const plus = useApp((s) => s.plus);
  const picked = useApp((s) => s.blocker.picked);
  const [minutes, setMinutes] = useState<number>(FREE_MINUTES);
  const [keepApps, setKeepApps] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);
  const label = LENGTHS.find((item) => item.minutes === minutes)?.label ?? '';

  const start = () => {
    const until = screenTime.startFocus(minutes, keepApps);
    if (until) actions.setFocusUntil(until);
    else setFailed(true);
  };

  if (confirming) {
    return (
      <Screen
        footer={
          <>
            <Button label={`Start ${label}`} onPress={start} />
            <Button label="Go back" kind="ghost" onPress={() => setConfirming(false)} />
          </>
        }>
        <T variant="title">{`Ready for ${label}?`}</T>
        <T>{"Once it starts, you can't end it early in KickThat. That's what makes it work when the pull is strong."}</T>
        <T>{`Only the ${picked} ${picked === 1 ? 'thing' : 'things'} you picked will be blocked. Calls, maps and everything else still work.`}</T>
        {keepApps ? <T>{"You also won't be able to delete any app on this iPhone until it ends."}</T> : null}
        {failed ? <T color={colors.streakInk}>{"That didn't start. Check that Screen Time access is on and that you've picked apps."}</T> : null}
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label="Next" disabled={picked === 0} onPress={() => setConfirming(true)} />}>
      <T variant="title">Focus</T>
      <T color={colors.muted}>{picked === 0 ? 'Pick apps on the Block tab first, then come back here.' : 'Block your picked apps now, for a set time.'}</T>
      <Label>How long?</Label>
      <View style={styles.list}>
        {LENGTHS.map((item) => (
          <Option
            key={item.minutes}
            label={item.label}
            detail={item.minutes > FREE_MINUTES && !plus ? 'Plus' : undefined}
            picked={minutes === item.minutes}
            onPress={() => (item.minutes > FREE_MINUTES && !plus ? router.push('/paywall') : setMinutes(item.minutes))}
          />
        ))}
      </View>
      <Card>
        <Row label="Stop apps being deleted">
          <Toggle label="Stop apps being deleted" on={keepApps} onChange={setKeepApps} />
        </Row>
        <T variant="small" color={colors.muted}>
          This covers every app on your iPhone until the session ends.
        </T>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
  list: { gap: space.md },
});
