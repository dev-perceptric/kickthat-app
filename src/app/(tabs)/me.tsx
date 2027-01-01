import * as LocalAuthentication from 'expo-local-authentication';
import { router } from 'expo-router';
import { Linking } from 'react-native';

import { locale, tr, useLanguage } from '@/i18n';
import { showAlert } from '@/i18n/alert';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Row, Toggle } from '@/components/Controls';
import { Screen } from '@/components/Screen';
import { Stepper } from '@/components/Stepper';
import { T } from '@/components/T';
import { manageSubscription, restorePurchases } from '@/services/purchases';
import { forgetCode, turnOffBackup } from '@/services/backup';
import { coachReady } from '@/services/coach';
import { accountId, forgetAccount, OnlineError, onlineReady } from '@/services/online';
import { turnOff } from '@/services/people';
import { deleteJournal } from '@/services/journal';
import { askPermission, clearReminders, syncReminders } from '@/services/notifications';
import { screenTime, toMinutes } from '@/services/screenTime';
import { actions, useApp, type Reminders } from '@/store/app';
import { colors } from '@/theme';

/** Any date works: only the time is shown. */
const SAMPLE_YEAR = 2000;

const timeLabel = (time: string): string => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return new Date(SAMPLE_YEAR, 0, 1, hours, minutes).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });
};

const MINUTES_PER_HOUR = 60;
const TIME_STEP = 30;
const MINUTES_PER_DAY = 1440;
const TWO_DIGITS = 2;

const shiftTime = (time: string, minutes: number): string => {
  const total = (toMinutes(time) + minutes + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return [Math.floor(total / MINUTES_PER_HOUR), total % MINUTES_PER_HOUR].map((part) => String(part).padStart(TWO_DIGITS, '0')).join(':');
};

function TimeStepper({ time, onChange }: { time: string; onChange: (time: string) => void }) {
  return <Stepper label="Time" value={timeLabel(time)} onLess={() => onChange(shiftTime(time, -TIME_STEP))} onMore={() => onChange(shiftTime(time, TIME_STEP))} />;
}

export default function Me() {
  const name = useApp((s) => s.name);
  const why = useApp((s) => s.why);
  const plus = useApp((s) => s.plus);
  const coachOn = useApp((s) => s.coach.on);
  const vietnamese = useLanguage() === 'vi';
  const faith = useApp((s) => s.faith);
  const privacy = useApp((s) => s.privacy);
  const reminders = useApp((s) => s.reminders);
  const habits = useApp((s) => s.habits);
  const focusUntil = useApp((s) => s.focusUntil);
  const online = useApp((s) => s.online.on);
  const backup = useApp((s) => s.backup);

  const setReminder = async (change: Partial<Reminders>) => {
    actions.setReminders(change);
    const turnedOn = Object.values(change).includes(true);
    if (turnedOn && !(await askPermission())) {
      showAlert('Notifications are off', 'To get reminders, turn on notifications for KickThat in Settings.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ]);
    }
    syncReminders();
  };

  const setFaceId = async (on: boolean) => {
    if (!on) return actions.setPrivacy({ faceId: false });
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: tr('Turn on Face ID lock') });
    if (result.success) actions.setPrivacy({ faceId: true });
  };

  const deleteOnline = async () => {
    if (backup.on) await turnOffBackup();
    // Backup alone has an account too, and an old one can be left over after a move.
    if (!online && !(await accountId())) return;
    await turnOff().catch((error: unknown) => {
      // The account already belongs to another phone, so there is nothing of this phone's left to delete.
      if (!(error instanceof OnlineError) || error.reason !== 'moved') throw error;
    });
  };

  const deleteHere = () => {
    clearReminders();
    screenTime.clearAll();
    actions.deleteEverything();
    forgetCode().catch(() => undefined);
    forgetAccount().catch(() => undefined);
    deleteJournal().catch(() => showAlert('Your journal is still here', 'Everything else is gone, but we could not delete the journal. Please try again, or delete the app.'));
  };

  const deleteAll = () =>
    showAlert('Delete all your data?', `Your counters, logs, journal and settings will be removed from this phone.${online || backup.on ? ' Your buddies, groups and backup will be deleted from our server too.' : ''} This cannot be undone. It does not cancel a subscription.${focusUntil ? ' Your focus session still runs to its end, and then your picked apps are forgotten too.' : ''}`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteOnline();
            deleteHere();
          } catch {
            // The phone holds the only way to reach the server copy, so don't delete it without asking first.
            showAlert("We couldn't reach the server", 'Everything on this phone is still here. Check your connection and try again, so your online copy goes too.', [
              { text: 'OK', style: 'cancel' },
              { text: 'Delete this phone only', style: 'destructive', onPress: deleteHere },
            ]);
          }
        },
      },
    ]);

  return (
    <Screen tabs>
      <T variant="title" raw>{name || tr('Me')}</T>

      <Card>
        <Row label="Habits" value={String(habits.length)} onPress={() => router.push('/habits')} />
        <Row label="Your why" value="Edit" onPress={() => router.push('/why')} />
        <T variant="small" color={colors.muted} raw>
          {why}
        </T>
      </Card>

      {onlineReady ? (
        <Card>
          <Row label="Buddies and groups" value={online ? 'On' : 'Off'} onPress={() => router.push('/people')} />
          {coachReady ? <Row label="AI coach" value={coachOn ? 'On' : 'Off'} onPress={() => router.push('/coach')} /> : null}
          <Row label="Backup" value={backup.on ? (backup.problem ? 'Needs a look' : 'On') : 'Off'} onPress={() => router.push('/backup')} />
        </Card>
      ) : null}

      <Card>
        <Row label="Language" value={vietnamese ? 'Tiếng Việt' : 'English'} onPress={() => router.push('/language')} />
        <Row label="Faith mode">
          <Toggle label="Faith mode" on={faith} onChange={actions.setFaith} />
        </Row>
        <T variant="small" color={colors.muted}>
          A Bible verse and a short prayer each day, and one for hard moments.
        </T>
      </Card>

      <Label>Reminders</Label>
      <Card>
        <Row label="Morning pledge">
          <Toggle label="Morning pledge reminder" on={reminders.pledge} onChange={(pledge) => setReminder({ pledge })} />
        </Row>
        {reminders.pledge ? <TimeStepper time={reminders.pledgeTime} onChange={(pledgeTime) => setReminder({ pledgeTime })} /> : null}
        <Row label="Evening check-in">
          <Toggle label="Evening check-in reminder" on={reminders.checkIn} onChange={(checkIn) => setReminder({ checkIn })} />
        </Row>
        {reminders.checkIn ? <TimeStepper time={reminders.checkInTime} onChange={(checkInTime) => setReminder({ checkInTime })} /> : null}
        <Row label="Daily coaching note">
          <Toggle label="Daily coaching note" on={plus && reminders.notes} onChange={(notes) => (plus ? setReminder({ notes }) : router.push('/paywall'))} />
        </Row>
      </Card>

      <Label>Privacy</Label>
      <Card>
        <Row label="Face ID lock">
          <Toggle label="Face ID lock" on={privacy.faceId} onChange={setFaceId} />
        </Row>
        <T variant="small" color={colors.muted}>
          {onlineReady
            ? "Your answers and logs stay on this phone. If you turn on buddies or groups, only what you choose to share is sent. The AI coach gets your messages only if you turn it on. Backups are locked with a code only you have. Reminders and widgets never name your habit. No ads."
            : 'Your answers and logs stay on this phone. Notifications and widgets never name your habit. No ads.'}
        </T>
      </Card>

      <Label>Help</Label>
      <Card>
        <Row label="Crisis lines" value={vietnamese ? '115' : '988'} onPress={() => router.push('/crisis')} />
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
