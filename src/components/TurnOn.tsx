import { useState } from 'react';

import { MAX_NAME } from '@/data/people';
import { sharedStatus } from '@/lib/share';
import { useAction } from '@/lib/useAction';
import { useProgress } from '@/lib/useProgress';
import { askPermission } from '@/services/notifications';
import { turnOn } from '@/services/people';
import { useApp } from '@/store/app';
import { colors } from '@/theme';
import { Button } from './Button';
import { Card, Label } from './Card';
import { Row, Toggle } from './Controls';
import { Input } from './Input';
import { T } from './T';

/** Asks what to share before anything leaves the phone. */
export function TurnOn() {
  const saved = useApp((s) => s.name);
  const doneDays = useApp((s) => s.doneDays);
  const { focus } = useProgress();
  const hasHabit = focus !== undefined;
  const [name, setName] = useState(saved);
  const [shareDays, setShareDays] = useState(true);
  const [shareHabit, setShareHabit] = useState(false);
  const { busy, error, run } = useAction();

  const start = async () => {
    const shared = sharedStatus({ online: { name: name.trim(), shareDays, shareHabit }, focus, doneDays });
    if (await run(() => turnOn(shared, { shareDays, shareHabit }))) await askPermission();
  };

  return (
    <>
      <Card>
        <Label>The name they see</Label>
        <Input value={name} onChangeText={setName} maxLength={MAX_NAME} placeholder="First name or nickname" accessibilityLabel="The name they see" />
        {hasHabit ? (
          <>
            <Row label="Share my day count">
              <Toggle label="Share my day count" on={shareDays} onChange={setShareDays} />
            </Row>
            <Row label="Share my habit's name">
              <Toggle label="Share my habit's name" on={shareHabit} onChange={setShareHabit} />
            </Row>
          </>
        ) : null}
        <T variant="small" color={colors.muted}>
          {hasHabit
            ? "Only your buddies see these. If you log a slip, they'll see your count start over. Your notes, journal and quiz answers are never shared."
            : 'Your buddies see this name.'}
        </T>
      </Card>
      <T variant="small" color={colors.muted}>
        This part uses our server. You need no email or phone number, and you can delete it all at any time. Please be kind: selling, links and hurtful messages get removed, and so do the people who send them.
      </T>
      {error ? <T color={colors.streakInk}>{error}</T> : null}
      <Button label={busy ? 'One moment' : 'Agree and turn on'} disabled={busy || !name.trim()} onPress={start} />
    </>
  );
}
