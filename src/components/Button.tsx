import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, size, space } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Raised } from './Raised';
import { T } from './T';

type Kind = 'primary' | 'secondary' | 'ghost' | 'reward' | 'urge' | 'soft';

const KINDS: Record<Kind, { bg: string; edge: string; text: string; border?: string }> = {
  primary: { bg: colors.green, edge: colors.greenEdge, text: colors.white },
  secondary: { bg: colors.white, edge: colors.line, text: colors.blueInk, border: colors.line },
  ghost: { bg: 'transparent', edge: 'transparent', text: colors.blueInk },
  reward: { bg: colors.gold, edge: colors.goldEdge, text: colors.white },
  urge: { bg: colors.urge, edge: colors.urgeEdge, text: colors.white },
  soft: { bg: colors.greenSoft, edge: colors.greenLight, text: colors.greenInk },
};

const DISABLED = { bg: colors.line, edge: colors.line, text: colors.faint };

type Props = {
  label: string;
  onPress: () => void;
  kind?: Kind;
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function Button({ label, onPress, kind = 'primary', icon, disabled, style, accessibilityHint }: Props) {
  const look = disabled ? DISABLED : KINDS[kind];
  const flat = kind === 'ghost';
  return (
    <Raised
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      color={look.bg}
      edgeColor={look.edge}
      borderColor={disabled ? undefined : KINDS[kind].border}
      depth={flat ? 0 : undefined}
      haptic={!flat}
      style={style}
      faceStyle={styles.face}>
      {icon ? <Icon name={icon} color={look.text} size={size.iconSmall} weight="bold" /> : null}
      <T variant="button" color={look.text} center>
        {label}
      </T>
    </Raised>
  );
}

const styles = StyleSheet.create({
  face: {
    minHeight: size.button,
    borderRadius: radius.md,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
});
