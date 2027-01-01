import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { tr } from '@/i18n';
import { colors, edge as edges, motion, radius as radii, size } from '@/theme';

const PRESS_MS = 60;

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  /** Face color. */
  color: string;
  /** The solid band under the face. */
  edgeColor: string;
  borderColor?: string;
  radius?: number;
  depth?: number;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
};

/**
 * The Duolingo-style 3D press: a face sits on a solid edge, and moves down onto it under the finger.
 */
export function Raised({
  children,
  color,
  edgeColor,
  borderColor,
  radius = radii.md,
  depth = edges.button,
  haptic = true,
  disabled,
  style,
  faceStyle,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const down = useSharedValue(0);
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: down.value }] }));

  return (
    <Pressable
      {...rest}
      accessibilityLabel={rest.accessibilityLabel && tr(rest.accessibilityLabel)}
      accessibilityHint={rest.accessibilityHint && tr(rest.accessibilityHint)}
      disabled={disabled}
      onPressIn={(event) => {
        if (!disabled) down.set(withTiming(depth, { duration: PRESS_MS }));
        if (haptic && !disabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        down.set(withTiming(0, { duration: motion.fast }));
        onPressOut?.(event);
      }}
      style={[{ paddingBottom: depth }, style]}>
      <View style={[StyleSheet.absoluteFill, { top: depth, borderRadius: radius, backgroundColor: edgeColor }]} />
      <Animated.View
        style={[
          styles.face,
          { backgroundColor: color, borderRadius: radius, borderColor: borderColor ?? color, borderWidth: borderColor ? size.border : 0 },
          faceStyle,
          face,
        ]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({ face: { backgroundColor: colors.white } });
