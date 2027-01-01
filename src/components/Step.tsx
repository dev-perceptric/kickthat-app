import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { tr } from '@/i18n';
import { colors, size, space } from '@/theme';
import { Button } from './Button';
import { ProgressBar } from './Controls';
import { Icon } from './Icon';
import { Screen } from './Screen';
import { T } from './T';

type Props = {
  /** Share of onboarding done, 0 to 1. */
  progress: number;
  title: string;
  subtitle?: string;
  children?: ReactNode;
  next: string;
  onNext: () => void;
  disabled?: boolean;
  /** A second, quieter button under the main one. */
  skip?: { label: string; onPress: () => void };
  back?: boolean;
  /** Replaces the back arrow's default of going to the last screen. */
  onBack?: () => void;
};

/** One onboarding screen: back arrow and progress bar on top, the main button stuck to the bottom. */
export function Step({ progress, title, subtitle, children, next, onNext, disabled, skip, back = true, onBack }: Props) {
  return (
    <Screen
      header={
        <View style={styles.top}>
          {back ? (
            <Pressable accessibilityRole="button" accessibilityLabel={tr('Back')} hitSlop={space.md} onPress={onBack ?? (() => router.back())}>
              <Icon name="chevronLeft" color={colors.faint} size={size.icon} weight="bold" />
            </Pressable>
          ) : null}
          <View style={styles.bar}>
            <ProgressBar share={progress} />
          </View>
        </View>
      }
      footer={
        <>
          <Button label={next} onPress={onNext} disabled={disabled} />
          {skip ? <Button label={skip.label} onPress={skip.onPress} kind="ghost" /> : null}
        </>
      }>
      <View style={styles.heading}>
        <T variant="title">{title}</T>
        {subtitle ? <T color={colors.muted}>{subtitle}</T> : null}
      </View>
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.sm },
  bar: { flex: 1 },
  heading: { gap: space.sm },
});
