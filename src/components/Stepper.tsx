import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { tr } from '@/i18n';
import { colors, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { T } from './T';

type Props = { label: string; value: string; onLess?: () => void; onMore?: () => void };

/** A label with minus and plus buttons. Leave a handler out to turn that side off. */
export function Stepper({ label, value, onLess, onMore }: Props) {
  return (
    <View style={styles.row}>
      <T variant="option" style={styles.label}>
        {label}
      </T>
      <StepButton name={`${label}, less`} icon="minus" onPress={onLess} />
      <T variant="option" center style={styles.value} accessibilityLiveRegion="polite">
        {value}
      </T>
      <StepButton name={`${label}, more`} icon="plus" onPress={onMore} />
    </View>
  );
}

function StepButton({ name, icon, onPress }: { name: string; icon: 'minus' | 'plus'; onPress?: () => void }) {
  const press = () => {
    Haptics.selectionAsync();
    onPress?.();
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tr(name)}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      hitSlop={space.xs}
      onPress={press}
      style={styles.button}>
      <Icon name={icon} color={onPress ? colors.green : colors.line} size={size.iconSmall} weight="bold" />
    </Pressable>
  );
}

const VALUE_WIDTH = 84;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: size.option },
  label: { flex: 1 },
  value: { minWidth: VALUE_WIDTH },
  button: {
    width: size.chip,
    height: size.chip,
    borderRadius: radius.pill,
    borderWidth: size.border,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
