import { Stack } from 'expo-router';

import { stackHeader } from '@/theme';

export default function OnboardingLayout() {
  return <Stack screenOptions={{ ...stackHeader, headerShown: false }} />;
}
