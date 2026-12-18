import * as LocalAuthentication from 'expo-local-authentication';
import * as Notifications from 'expo-notifications';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState as RNAppState, Platform, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Pet } from '@/components/Pet';
import { T } from '@/components/T';
import { screenTime } from '@/services/screenTime';
import { getState, useApp } from '@/store/app';
import { colors, fontFiles, space, stackHeader } from '@/theme';

SplashScreen.preventAutoHideAsync();

const SHEET = 0.9;
const FULL = 1;

/** Re-applies blocking and opens the pause screen when the block screen asked for it. */
const onActive = (): void => {
  screenTime.reconcile();
  if (getState().onboarded && screenTime.takePassRequest()) router.push('/pause');
};

/** Face ID gate, when turned on in Me. */
function useUnlocked(): [boolean, () => void] {
  const faceId = useApp((s) => s.privacy.faceId);
  const [unlocked, setUnlocked] = useState(!faceId || Platform.OS === 'web');
  const unlock = () => {
    LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock KickThat' }).then((result) => result.success && setUnlocked(true));
  };
  useEffect(() => {
    // Ask once on open; the button asks again.
    if (faceId && Platform.OS !== 'web') {
      LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock KickThat' }).then((result) => result.success && setUnlocked(true));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [unlocked || !faceId, unlock];
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontFiles);
  const onboarded = useApp((s) => s.onboarded);
  const [unlocked, unlock] = useUnlocked();

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    onActive();
    const appState = RNAppState.addEventListener('change', (next) => next === 'active' && onActive());
    const taps = Notifications.addNotificationResponseReceivedListener((response) => {
      const url = response.notification.request.content.data?.url;
      if (url === 'kickthat://pause') router.push('/pause');
    });
    return () => {
      appState.remove();
      taps.remove();
    };
  }, []);

  if (!fontsLoaded && !fontError) return null;

  if (!unlocked) {
    return (
      <View style={styles.locked}>
        <Pet />
        <T variant="title" center>
          KickThat is locked
        </T>
        <Button label="Unlock" icon="faceId" onPress={unlock} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ ...stackHeader, headerShown: false }}>
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="urge" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="slip" options={{ presentation: 'modal' }} />
          <Stack.Screen name="pause" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
          <Stack.Screen name="celebrate" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
          <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
          <Stack.Screen name="lesson/[day]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="checkin" options={{ presentation: 'formSheet', sheetAllowedDetents: [SHEET, FULL], sheetGrabberVisible: true }} />
          <Stack.Screen name="why" options={{ presentation: 'formSheet', sheetAllowedDetents: [SHEET, FULL], sheetGrabberVisible: true }} />
          <Stack.Screen name="habits" options={{ headerShown: true, title: 'Habits' }} />
          <Stack.Screen name="crisis" options={{ presentation: 'modal' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  locked: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl, padding: space.xl, backgroundColor: colors.white },
});
