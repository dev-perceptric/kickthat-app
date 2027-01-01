import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';

import { tr } from '@/i18n';
import { colors, motion, radius, size, space } from '@/theme';
import { T } from './T';

const HALF = 0.5;
const PERCENT = 100;

/** An on/off switch in the app's green. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(on ? size.toggleWidth - size.knob - (size.toggleHeight - size.knob) : 0, motion.press) }],
  }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={tr(label)}
      accessibilityState={{ checked: on }}
      hitSlop={space.sm}
      onPress={() => {
        Haptics.selectionAsync();
        onChange(!on);
      }}
      style={[styles.track, { backgroundColor: on ? colors.green : colors.line }]}>
      <Animated.View style={[styles.knob, knob]} />
    </Pressable>
  );
}

/** A thick rounded progress bar with a light shine on the fill. */
export function ProgressBar({ share, color = colors.green }: { share: number; color?: string }) {
  const clamped = Math.max(0, Math.min(1, share));
  const fill = useAnimatedStyle(() => ({ width: withTiming(`${clamped * PERCENT}%`, { duration: motion.base }) }));
  return (
    <View style={styles.bar} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: PERCENT, now: Math.round(clamped * PERCENT) }}>
      <Animated.View style={[styles.fill, { backgroundColor: color }, fill]}>
        <View style={styles.shine} />
      </Animated.View>
    </View>
  );
}

/** A labeled row for settings lists. */
export function Row({ label, value, children, onPress }: { label: string; value?: string; children?: ReactNode; onPress?: () => void }) {
  const body = (
    <View style={styles.row}>
      <T variant="option" style={styles.rowLabel}>
        {label}
      </T>
      {value ? <T color={colors.muted}>{value}</T> : null}
      {children}
    </View>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {body}
    </Pressable>
  ) : (
    body
  );
}

const styles = StyleSheet.create({
  track: {
    width: size.toggleWidth,
    height: size.toggleHeight,
    borderRadius: radius.pill,
    padding: (size.toggleHeight - size.knob) * HALF,
  },
  knob: { width: size.knob, height: size.knob, borderRadius: radius.pill, backgroundColor: colors.white },
  bar: { height: size.progress, borderRadius: radius.pill, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, minWidth: size.progress },
  shine: {
    position: 'absolute',
    top: space.xs,
    left: space.sm,
    right: space.sm,
    height: space.xs,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: size.option, paddingVertical: space.sm },
  rowLabel: { flex: 1 },
});
