import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { onlineReady } from '@/services/online';
import { useApp } from '@/store/app';
import { colors } from '@/theme';
import { Button } from './Button';
import { Pet } from './Pet';
import { Screen } from './Screen';
import { T } from './T';
import { BuddyAlert } from './BuddyAlert';

/** What someone sees when they're here to support a buddy and have no habit of their own. */
export function NoHabit() {
  const name = useApp((s) => s.name);
  const buddies = useApp((s) => s.online.buddies);
  const has = buddies.length > 0;
  return (
    <Screen tabs>
      <BuddyAlert />
      <View style={styles.center}>
        <Pet />
      </View>
      <T variant="title" center>
        {name ? `Hi, ${name}` : 'Hi there'}
      </T>
      <T color={colors.muted} center>
        {has ? "You're someone's buddy. We'll let you know when they need you." : 'Enter the code you were sent, and you can start cheering them on.'}
      </T>
      {onlineReady ? <Button label={has ? 'See your buddy' : 'Enter a code'} onPress={() => router.push(has ? '/people' : '/people/join')} /> : null}
      <Button label="Start a goal of my own" kind="ghost" onPress={() => router.push('/habits')} />
    </Screen>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center' } });
