import { StyleSheet, View } from 'react-native';

import { colors, radius, size, space } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Raised } from './Raised';
import { T } from './T';

type Props = {
  label: string;
  picked: boolean;
  onPress: () => void;
  icon?: IconName;
  /** Shows a check box, for lists where you can pick many. */
  multi?: boolean;
  detail?: string;
};

/** A choice row with the 3D edge. Picked rows turn soft green. */
export function Option({ label, picked, onPress, icon, multi, detail }: Props) {
  const text = picked ? colors.greenInk : colors.ink;
  return (
    <Raised
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: picked }}
      accessibilityLabel={label}
      onPress={onPress}
      color={picked ? colors.greenSoft : colors.white}
      edgeColor={picked ? colors.greenLight : colors.line}
      borderColor={picked ? colors.greenLight : colors.line}
      faceStyle={styles.face}>
      {icon ? <Icon name={icon} color={picked ? colors.green : colors.muted} /> : null}
      <View style={styles.text}>
        <T variant="option" color={text}>
          {label}
        </T>
        {detail ? (
          <T variant="small" color={colors.muted}>
            {detail}
          </T>
        ) : null}
      </View>
      {multi ? (
        <View style={[styles.box, picked && styles.boxOn]}>{picked ? <Icon name="check" size={size.iconSmall} color={colors.white} weight="bold" /> : null}</View>
      ) : null}
    </Raised>
  );
}

const styles = StyleSheet.create({
  face: {
    minHeight: size.option,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  text: { flex: 1, gap: space.xxs },
  box: {
    width: size.check,
    height: size.check,
    borderRadius: radius.sm,
    borderWidth: size.border,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.green, borderColor: colors.green },
});
