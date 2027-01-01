import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { tr, useLanguage } from '@/i18n';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { minutesOf, SESSIONS } from '@/data/sessions';
import { useApp } from '@/store/app';
import { colors, size, space } from '@/theme';

/** Every guided session. They live in the app, so they play offline too. */
export default function Listen() {
  const plus = useApp((s) => s.plus);
  const vietnamese = useLanguage() === 'vi';
  return (
    <Screen>
      <T variant="title">Listen</T>
      <T color={colors.muted}>A calm voice for the hard parts of the day. These work without the internet.</T>
      {vietnamese ? <T color={colors.muted}>The voice speaks English. The words on screen are in Vietnamese.</T> : null}
      {SESSIONS.map((session) => {
        const locked = session.plus && !plus;
        return (
          <Pressable
            key={session.id}
            accessibilityRole="button"
            accessibilityLabel={tr(`${session.title}, ${minutesOf(session.id)} minutes${locked ? ', part of Plus' : ''}`)}
            onPress={() => router.push(locked ? '/paywall' : { pathname: '/listen/[id]', params: { id: session.id } })}>
            <Card>
              <View style={styles.row}>
                <Icon name={session.icon} color={colors.green} size={size.iconLarge} />
                <View style={styles.flex}>
                  <T variant="heading">{session.title}</T>
                  <T variant="small" color={colors.muted}>
                    {`${minutesOf(session.id)} min · ${session.detail}`}
                  </T>
                </View>
                <Icon name={locked ? 'lock' : 'chevronRight'} color={colors.faint} size={size.iconSmall} />
              </View>
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1, gap: space.xs },
});
