import { router } from 'expo-router';

import { RestoreForm } from '@/components/RestoreForm';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { colors } from '@/theme';

export default function Restore() {
  return (
    <Screen>
      <T variant="title">Restore a backup</T>
      <T color={colors.muted}>Enter the recovery code you saved.</T>
      <RestoreForm replaces onDone={() => router.dismissTo('/')} />
    </Screen>
  );
}
