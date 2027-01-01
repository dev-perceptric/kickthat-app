import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { useApp } from '@/store/app';
import { colors, radius, size } from '@/theme';

/** Pet parts, as shares of the pet's size. */
const BODY_TOP = 0.12;
const BODY_SIDE = 0.06;
const EDGE = 0.07;
const EYE = 0.11;
const EYE_TOP = 0.42;
const EYE_SIDE = 0.27;
const SLEEPY_EYE = 0.035;
const MOUTH_W = 0.2;
const MOUTH_H = 0.09;
const MOUTH_TOP = 0.58;
const CHEEK = 0.11;
const CHEEK_TOP = 0.56;
const CHEEK_SIDE = 0.14;
const LEAF_W = 0.16;
const LEAF_H = 0.24;
const LEAF_LEFT = 0.4;
const LEAF_TILT = '-30deg';
const LEAF_TILT_RIGHT = '30deg';
const SCARF_TOP = 0.7;
const SCARF_H = 0.09;
const SCARF_SIDE = 0.1;
const TAIL_W = 0.11;
const TAIL_H = 0.17;
const TAIL_RIGHT = 0.22;
const HALF = 0.5;
const BOB = 0.03;
const BOB_MS = 1400;
const GROW_PER_LEVEL = 0.06;
const GROWTH_STEPS = 3;
const BASE_SCALE = 0.82;
const BELLY_W = 0.5;
const BELLY_H = 0.3;
const BELLY_TOP = 0.64;
const CHEEK_COLOR = 'rgba(255,120,120,0.35)';
const BELLY_COLOR = 'rgba(255,255,255,0.22)';

type Props = { level?: number; sleepy?: boolean; size?: number };

/** KickThat's companion: a round green buddy that grows with you. A slip makes it sleepy, never sick. */
export function Pet({ level = 1, sleepy, size: petSize = size.pet }: Props) {
  const reduce = useReducedMotion();
  // A finished challenge earns the scarf.
  const scarf = useApp((s) => s.badges.length > 0);
  const bob = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    bob.value = withRepeat(
      withSequence(withTiming(1, { duration: BOB_MS, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: BOB_MS, easing: Easing.inOut(Easing.sin) })),
      -1,
    );
  }, [bob, reduce]);

  const scale = BASE_SCALE + Math.min(level - 1, GROWTH_STEPS) * GROW_PER_LEVEL;
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: -bob.value * petSize * BOB }, { scale }] }));
  const p = (share: number) => share * petSize;
  const eyeHeight = sleepy ? p(SLEEPY_EYE) : p(EYE);

  return (
    <Animated.View style={[{ width: petSize, height: petSize }, move]} accessibilityRole="image" accessibilityLabel={sleepy ? 'Your pet is resting' : 'Your pet is happy'}>
      <View style={[styles.leaf, { width: p(LEAF_W), height: p(LEAF_H), left: p(LEAF_LEFT) - p(LEAF_W), transform: [{ rotate: LEAF_TILT }] }]} />
      <View style={[styles.leaf, { width: p(LEAF_W), height: p(LEAF_H), left: petSize - p(LEAF_LEFT), transform: [{ rotate: LEAF_TILT_RIGHT }] }]} />
      <View style={[styles.body, { top: p(BODY_TOP), left: p(BODY_SIDE), right: p(BODY_SIDE), borderBottomWidth: p(EDGE) }]} />
      <View style={[styles.belly, { width: p(BELLY_W), height: p(BELLY_H), top: p(BELLY_TOP), left: (petSize - p(BELLY_W)) * HALF }]} />
      {[EYE_SIDE, 1 - EYE_SIDE - EYE].map((left) => (
        <View key={left} style={[styles.eye, { width: p(EYE), height: eyeHeight, top: p(EYE_TOP) + (p(EYE) - eyeHeight) * HALF, left: p(left) }]} />
      ))}
      {[CHEEK_SIDE, 1 - CHEEK_SIDE - CHEEK].map((left) => (
        <View key={left} style={[styles.cheek, { width: p(CHEEK), height: p(CHEEK) * HALF, top: p(CHEEK_TOP), left: p(left) }]} />
      ))}
      <View style={[styles.mouth, { width: p(MOUTH_W), height: p(MOUTH_H), top: p(MOUTH_TOP), left: (petSize - p(MOUTH_W)) * HALF }]} />
      {scarf ? (
        <>
          <View style={[styles.scarf, { height: p(TAIL_H), width: p(TAIL_W), top: p(SCARF_TOP), right: p(TAIL_RIGHT) }]} />
          <View style={[styles.scarf, { height: p(SCARF_H), top: p(SCARF_TOP), left: p(SCARF_SIDE), right: p(SCARF_SIDE) }]} />
        </>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  leaf: { position: 'absolute', top: 0, backgroundColor: colors.greenLight, borderTopLeftRadius: radius.pill, borderBottomRightRadius: radius.pill },
  body: { position: 'absolute', bottom: 0, backgroundColor: colors.green, borderColor: colors.greenEdge, borderRadius: radius.pill },
  belly: { position: 'absolute', backgroundColor: BELLY_COLOR, borderRadius: radius.pill },
  scarf: { position: 'absolute', backgroundColor: colors.gold, borderBottomWidth: size.border, borderColor: colors.goldEdge, borderRadius: radius.sm },
  eye: { position: 'absolute', backgroundColor: colors.night, borderRadius: radius.pill },
  cheek: { position: 'absolute', backgroundColor: CHEEK_COLOR, borderRadius: radius.pill },
  mouth: {
    position: 'absolute',
    borderBottomWidth: size.border + 1,
    borderLeftWidth: size.border + 1,
    borderRightWidth: size.border + 1,
    borderColor: colors.night,
    borderBottomLeftRadius: radius.pill,
    borderBottomRightRadius: radius.pill,
  },
});
