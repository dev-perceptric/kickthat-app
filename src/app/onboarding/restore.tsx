import { RestoreForm } from '@/components/RestoreForm';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Button } from '@/components/Button';
import { colors } from '@/theme';
import { router } from 'expo-router';

/** For a new phone. The app opens by itself once the backup is in. */
export default function RestoreFirst() {
  return (
    <Screen footer={<Button label="Back" kind="ghost" onPress={() => router.back()} />}>
      <T variant="title">Welcome back</T>
      <T color={colors.muted}>Enter the recovery code you saved, and your days and journal come with you.</T>
      <RestoreForm replaces={false} onDone={() => undefined} />
    </Screen>
  );
}
