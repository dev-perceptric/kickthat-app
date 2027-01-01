import { router, useLocalSearchParams } from 'expo-router';

import { RestoreForm, type RestoreKind } from '@/components/RestoreForm';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { colors } from '@/theme';

const TITLE: Record<RestoreKind, string> = { all: 'Restore a backup', journal: 'Bring back your journal', code: 'Enter your code' };

export default function Restore() {
  const { kind = 'all' } = useLocalSearchParams<{ kind?: RestoreKind }>();
  return (
    <Screen>
      <T variant="title">{TITLE[kind]}</T>
      <T color={colors.muted}>Enter the recovery code you saved.</T>
      <RestoreForm kind={kind} replaces onDone={() => (kind === 'all' ? router.dismissTo('/') : router.back())} />
    </Screen>
  );
}
