import { useLocalSearchParams } from 'expo-router';

import { CodeForm } from '@/components/CodeForm';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { TurnOn } from '@/components/TurnOn';
import { useApp } from '@/store/app';
import { colors } from '@/theme';

export default function Join() {
  const { code = '' } = useLocalSearchParams<{ code?: string }>();
  const on = useApp((s) => s.online.on);
  return (
    <Screen>
      <T variant="title">{on ? 'Enter your code' : 'First, a name'}</T>
      <T color={colors.muted}>{on ? 'Use the code your buddy or group sent you.' : 'You can enter your code right after this.'}</T>
      {on ? <CodeForm start={code} /> : <TurnOn />}
    </Screen>
  );
}
