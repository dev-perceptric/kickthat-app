import { useEffect, useState } from 'react';

import { locale } from '@/i18n';
import { cleanCode, RECOVERY_LENGTH, showCode } from '@/lib/codes';
import { useAction } from '@/lib/useAction';
import { findBackup, restoreBackup, restoreJournal, reuseCode, savedCode, type Found } from '@/services/backup';
import { askPermission, syncReminders } from '@/services/notifications';
import { syncPush } from '@/services/push';
import { getState } from '@/store/app';
import { colors } from '@/theme';
import { Button } from './Button';
import { Card } from './Card';
import { Input } from './Input';
import { T } from './T';

/** `all` replaces everything, `journal` only brings back the journal, and `code` only gives this phone its code back. */
export type RestoreKind = 'all' | 'journal' | 'code';
const WORK = { all: restoreBackup, journal: restoreJournal, code: reuseCode } as const;
const LABEL = { all: 'Restore', journal: 'Bring back my journal', code: 'Use this code' } as const;

/** A new phone hasn't been asked about notifications yet, so reminders and buddy alerts need this to work. */
const bringBackAlerts = async (): Promise<void> => {
  const { reminders, online } = getState();
  const wanted = reminders.pledge || reminders.checkIn || reminders.notes || (online.on && online.alerts);
  if (!wanted || !(await askPermission())) return;
  await Promise.all([syncReminders(), syncPush()]);
};

/** Type the code, see what's in the backup, then bring it back. */
export function RestoreForm({ kind = 'all', replaces, onDone }: { kind?: RestoreKind; replaces: boolean; onDone: () => void }) {
  const [code, setCode] = useState('');
  const [found, setFound] = useState<Found | null>(null);
  const [wrong, setWrong] = useState(false);
  const { busy, error, run } = useAction();

  // The keychain often keeps the code after the app is deleted, so fill it in when it's there.
  useEffect(() => {
    savedCode()
      .then((saved) => saved && setCode((typed) => typed || showCode(saved)))
      .catch(() => undefined);
  }, []);

  if (found) {
    const { state, journal } = found.file;
    return (
      <>
        <Card tint="green">
          <T variant="heading">We found your backup</T>
          <T>{`Saved ${new Date(found.savedAt).toLocaleDateString(locale(), { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`}</T>
          <T>{`${state.habits.length} ${state.habits.length === 1 ? 'habit' : 'habits'} and ${journal.length} journal ${journal.length === 1 ? 'entry' : 'entries'}`}</T>
        </Card>
        {replaces && kind === 'all' ? <T color={colors.streakInk}>This replaces everything in KickThat on this phone, and it cannot be undone.</T> : null}
        {kind === 'journal' ? <T>The journal on this phone is replaced with the one in your backup. Your days and logs stay as they are.</T> : null}
        {kind === 'all' ? <T variant="small" color={colors.muted}>
          {"You'll set up app blocking and Face ID again, because those belong to each phone. Your old phone will stop saving to this backup."}
        </T> : null}
        {error ? <T color={colors.streakInk}>{error}</T> : null}
        <Button
          label={busy ? 'One moment' : LABEL[kind]}
          disabled={busy}
          onPress={async () => {
            if (!(await run(() => WORK[kind](found)))) return;
            onDone();
            if (kind === 'all') bringBackAlerts().catch(() => undefined);
          }}
        />
      </>
    );
  }

  const look = () =>
    run(async () => {
      const backup = await findBackup(code);
      setFound(backup);
      setWrong(!backup);
    });

  return (
    <>
      <Input
        value={code}
        onChangeText={(text) => {
          setCode(text);
          setWrong(false);
        }}
        placeholder="ABCD-EFGH-JKLM-NPQR-STUV-WXYZ"
        autoCapitalize="characters"
        autoCorrect={false}
        accessibilityLabel="Recovery code"
      />
      {wrong ? <T color={colors.streakInk}>{"We couldn't find a backup for that code. Please check each letter."}</T> : null}
      {error ? <T color={colors.streakInk}>{error}</T> : null}
      <Button label={busy ? 'Looking' : 'Find my backup'} disabled={busy || cleanCode(code).length !== RECOVERY_LENGTH} onPress={look} />
    </>
  );
}
