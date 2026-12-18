import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { colors, radius, size } from '@/theme';
import { T } from './T';

const SECOND = 1000;
const IN_SECONDS = 4;
const HOLD_SECONDS = 4;
const OUT_SECONDS = 6;

/** In 4, hold 4, out 6. */
const PHASES = [
  { word: 'Breathe in', ms: IN_SECONDS * SECOND },
  { word: 'Hold', ms: HOLD_SECONDS * SECOND },
  { word: 'Breathe out', ms: OUT_SECONDS * SECOND },
] as const;
const SMALL = 0.62;
const RING = 1.12;

/** A circle that grows and shrinks with the breath, with the word for each part. */
export function Breath({ running }: { running: boolean }) {
  const reduce = useReducedMotion();
  const scale = useSharedValue(SMALL);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!running) return;
    const [inhale, hold, exhale] = PHASES;
    if (!reduce) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1, { duration: inhale.ms, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: hold.ms }),
          withTiming(SMALL, { duration: exhale.ms, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
      );
    }
    let index = 0;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      setPhase(index);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
      timer = setTimeout(() => {
        index = (index + 1) % PHASES.length;
        next();
      }, PHASES[index]?.ms);
    };
    next();
    return () => clearTimeout(timer);
  }, [running, reduce, scale]);

  const circle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={styles.wrap}>
      <View style={[styles.ring, { transform: [{ scale: RING }] }]} />
      <Animated.View style={[styles.circle, circle]} />
      <T variant="heading" color={colors.white} style={styles.word} accessibilityLiveRegion="polite">
        {PHASES[phase]?.word}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: size.breath, height: size.breath, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  ring: { position: 'absolute', width: size.breath, height: size.breath, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.greenSoft },
  circle: { position: 'absolute', width: size.breath, height: size.breath, borderRadius: radius.pill, backgroundColor: colors.green },
  word: { position: 'absolute' },
});
