import * as LocalAuthentication from 'expo-local-authentication';
import { router } from 'expo-router';
import { Alert } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Row, Toggle } from '@/components/Controls';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { manageSubscription, restorePurchases } from '@/services/purchases';
import { syncReminders } from '@/services/notifications';
import { screenTime } from '@/services/screenTime';
import { actions, getState, useApp, type Reminders } from '@/store/app';
import { colors } from '@/theme';

/** Any date works: only the time is shown. */
const SAMPLE_YEAR = 2000;

const timeLabel = (time: string): string => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return new Date(SAMPLE_YEAR, 0, 1, hours, minutes).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

export default function Me() {
  const name = useApp((s) => s.name);
  const why = useApp((s) => s.why);
  const plus = useApp((s) => s.plus);
  const privacy = useApp((s) => s.privacy);
  const reminders = useApp((s) => s.reminders);
  const habits = useApp((s) => s.habits);

  const setReminder = (change: Partial<Reminders>) => {
    actions.setReminders(change);
    syncReminders(getState().reminders);
  };

  const setFaceId = async (on: boolean) => {
    if (!on) return actions.setPrivacy({ faceId: false });
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Turn on Face ID lock' });
    if (result.success) actions.setPrivacy({ faceId: true });
  };

  const deleteAll = () =>
    Alert.alert('Delete all your data?', 'Your counters, logs and settings will be removed from this phone. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          screenTime.clearAll();
          actions.deleteEverything();
        },
      },
    ]);

  return (
    <Screen tabs>
      <T variant="title">{name || 'Me'}</T>

      <Card>
        <Row label="Habits" value={String(habits.length)} onPress={() => router.push('/habits')} />
        <Row label="Your why" value="Edit" onPress={() => router.push('/why')} />
        <T variant="small" color={colors.muted}>
          {why}
        </T>
      </Card>

      <Label>Reminders</Label>
      <Card>
        <Row label={`Morning pledge · ${timeLabel(reminders.pledgeTime)}`}>
          <Toggle label="Morning pledge reminder" on={reminders.pledge} onChange={(pledge) => setReminder({ pledge })} />
        </Row>
        <Row label={`Evening check-in · ${timeLabel(reminders.checkInTime)}`}>
          <Toggle label="Evening check-in reminder" on={reminders.checkIn} onChange={(checkIn) => setReminder({ checkIn })} />
        </Row>
      </Card>

      <Label>Privacy</Label>
      <Card>
        <Row label="Face ID lock">
          <Toggle label="Face ID lock" on={privacy.faceId} onChange={setFaceId} />
        </Row>
        <Row label="Hide habit in notifications">
          <Toggle label="Hide habit in notifications" on={privacy.hideNames} onChange={(hideNames) => actions.setPrivacy({ hideNames })} />
        </Row>
        <T variant="small" color={colors.muted}>
          Your answers and logs stay on this phone. No ads. No tracking.
        </T>
      </Card>

      <Label>Help</Label>
      <Card>
        <Row label="Crisis lines" value="988" onPress={() => router.push('/crisis')} />
        <T variant="small" color={colors.muted}>
          KickThat is a self-help tool, not medical advice.
        </T>
      </Card>

      <Label>KickThat Plus</Label>
      <Card>
        {plus ? <Row label="Manage or cancel" onPress={manageSubscription} /> : <Row label="Get KickThat Plus" onPress={() => router.push('/paywall')} />}
        <Row label="Restore purchases" onPress={restorePurchases} />
      </Card>

      <Button label="Delete all my data" kind="ghost" onPress={deleteAll} />
    </Screen>
  );
}
