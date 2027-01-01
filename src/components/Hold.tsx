import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { tr } from '@/i18n';
import { colors, motion, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { T } from './T';

const TICK_MS = 200;
const PERCENT = 100;

type Props = { label: string; doneLabel: string; done: boolean; onDone: () => void; duration?: number };

/** Press and hold to commit. The seal fills while held, with a tap on the phone as it fills. */
export function Hold({ label, doneLabel, done, onDone, duration = motion.hold }: Props) {
  const fill = useSharedValue(done ? 1 : 0);
  const ticker = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const [holding, setHolding] = useState(false);

  const finish = () => {
    clearInterval(ticker.current);
    setHolding(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onDone();
  };

  const start = () => {
    if (done) return;
    setHolding(true);
    ticker.current = setInterval(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), TICK_MS);
    fill.set(
      withTiming(1, { duration: (1 - fill.value) * duration, easing: Easing.linear }, (finished) => {
        if (finished) runOnJS(finish)();
      }),
    );
  };

  const stop = () => {
    if (done) return;
    clearInterval(ticker.current);
    setHolding(false);
    cancelAnimation(fill);
    fill.set(withTiming(0, { duration: motion.base }));
  };

  const level = useAnimatedStyle(() => ({ height: `${fill.value * PERCENT}%` }));

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={tr(done ? doneLabel : label)}
        accessibilityHint={tr('Press and hold')}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={() => !done && finish()}
        onPressIn={start}
        onPressOut={stop}
        style={[styles.seal, done && styles.sealDone]}>
        <Animated.View style={[styles.level, level]} />
        <Icon name={done ? 'check' : 'hand'} size={size.iconLarge} color={done || holding ? colors.white : colors.green} weight="bold" />
      </Pressable>
      <T variant="label" color={done ? colors.greenInk : colors.muted} center>
        {done ? doneLabel : label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: space.md },
  seal: {
    width: size.seal,
    height: size.seal,
    borderRadius: radius.pill,
    borderWidth: size.border * 2,
    borderColor: colors.green,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sealDone: { backgroundColor: colors.green },
  level: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.green },
});
