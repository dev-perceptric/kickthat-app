import * as LocalAuthentication from 'expo-local-authentication';
import * as Notifications from 'expo-notifications';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState as RNAppState, Platform, StyleSheet, View } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';

import { tr, useLanguage } from '@/i18n';
import { Button } from '@/components/Button';
import { Pet } from '@/components/Pet';
import { T } from '@/components/T';
import { useOnlineSync } from '@/lib/useOnlineSync';
import { useSiri } from '@/lib/useSiri';
import { useWatch } from '@/lib/useWatch';
import { useCatchUp } from '@/lib/useCatchUp';
import { useWidgetSync } from '@/lib/useWidgetSync';
import { startPurchases } from '@/services/purchases';
import { usePush } from '@/services/push';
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

/** Covers the app when Face ID lock is on: at launch, and again each time the app goes to the background. */
function useLock(): { covered: boolean; locked: boolean; unlock: () => void } {
  const faceId = useApp((s) => s.privacy.faceId) && Platform.OS !== 'web';
  const [locked, setLocked] = useState(faceId);
  const [away, setAway] = useState(false);
  const asking = useRef(false);
  const wasInBackground = useRef(false);

  const unlock = useCallback(() => {
    if (asking.current) return;
    asking.current = true;
    LocalAuthentication.authenticateAsync({ promptMessage: tr('Unlock KickThat') })
      .then((result) => result.success && setLocked(false), () => undefined)
      .finally(() => {
        asking.current = false;
      });
  }, []);

  useEffect(() => {
    if (!faceId) return;
    if (RNAppState.currentState === 'active' && locked) unlock();
    const appState = RNAppState.addEventListener('change', (next) => {
      setAway(next !== 'active');
      if (next === 'background') {
        wasInBackground.current = true;
        setLocked(true);
      }
      // The Face ID prompt itself makes the app inactive and active again, so only ask after a real return.
      if (next === 'active' && wasInBackground.current) {
        wasInBackground.current = false;
        unlock();
      }
    });
    return () => appState.remove();
  }, [faceId, locked, unlock]);

  return { covered: faceId && (locked || away), locked, unlock };
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontFiles);
  const onboarded = useApp((s) => s.onboarded);
  const language = useLanguage();
  const { covered, locked, unlock } = useLock();
  useWidgetSync();
  useCatchUp();
  useOnlineSync();
  useWatch();
  usePush(fontsLoaded || fontError !== null);
  useSiri(fontsLoaded || fontError !== null);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    startPurchases();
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

  // The cover sits above every screen and sheet, so people come back to where they were.
  const cover = covered ? (
    <View style={styles.locked}>
      <Pet />
      <T variant="title" center>
        KickThat is locked
      </T>
      {locked ? <Button label="Unlock" icon="faceId" onPress={unlock} /> : null}
    </View>
  ) : null;

  return (
    <>
      <StatusBar style="dark" />
      {/* A new key draws every screen again, so nothing keeps the old language. */}
      <Stack key={language} screenOptions={{ ...stackHeader, headerShown: false }}>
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
          <Stack.Screen name="lesson/[id]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="checkin" options={{ presentation: 'formSheet', sheetAllowedDetents: [SHEET, FULL], sheetGrabberVisible: true }} />
          <Stack.Screen name="why" options={{ presentation: 'formSheet', sheetAllowedDetents: [SHEET, FULL], sheetGrabberVisible: true }} />
          <Stack.Screen name="habits" options={{ headerShown: true, title: tr('Habits') }} />
          <Stack.Screen name="goal/[id]" options={{ headerShown: true, title: '' }} />
          <Stack.Screen name="add/[id]" />
          <Stack.Screen name="log" options={{ presentation: 'modal' }} />
          {['insights', 'challenges', 'savings', 'share', 'break', 'focus', 'earn', 'stepdown/[id]', 'journal/index', 'journal/[id]', 'people/index', 'people/join', 'people/buddy/[id]', 'people/group/new', 'people/group/[id]', 'people/group/about/[id]', 'backup/index', 'backup/restore', 'listen/index', 'listen/[id]', 'pet', 'faith', 'language', 'tet', 'coach'].map((name) => (
            <Stack.Screen key={name} name={name} options={{ headerShown: true, title: '' }} />
          ))}
          <Stack.Screen name="crisis" options={{ presentation: 'modal' }} />
        </Stack.Protected>
      </Stack>
      {Platform.OS === 'ios' ? cover && <FullWindowOverlay>{cover}</FullWindowOverlay> : cover}
    </>
  );
}

const styles = StyleSheet.create({
  locked: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: space.xl, padding: space.xl, backgroundColor: colors.white },
});
