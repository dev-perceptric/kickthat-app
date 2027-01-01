import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Pet } from '@/components/Pet';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { goNext } from '@/lib/onboarding';
import { onlineReady } from '@/services/online';
import { colors, space } from '@/theme';

export default function Welcome() {
  return (
    <Screen scroll={false} footer={
        <>
          <Button label="Get started" onPress={() => goNext('index')} />
          {onlineReady ? (
            <>
              <Button label="Join with a code" kind="ghost" onPress={() => router.push('/onboarding/support')} />
              <Button label="Restore a backup" kind="ghost" onPress={() => router.push('/onboarding/restore')} />
            </>
          ) : null}
        </>
      }>
      <View style={styles.center}>
        <Pet />
        <T variant="big" color={colors.green} center>
          KickThat
        </T>
        <T variant="title" center>
          Kick it. One day at a time.
        </T>
        <T color={colors.muted} center>
          Quit porn, weed, drinking, vaping or doomscrolling. Private, kind and built to stick.
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
});
