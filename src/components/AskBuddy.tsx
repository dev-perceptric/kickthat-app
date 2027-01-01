import { useState } from 'react';

import { useAction } from '@/lib/useAction';
import { askForHelp } from '@/services/people';
import { useApp } from '@/store/app';
import { colors } from '@/theme';
import { Button } from './Button';
import { Card } from './Card';
import { T } from './T';

/** One tap to reach every buddy in the middle of an urge. Shows nothing when they have none. */
export function AskBuddy() {
  const buddies = useApp((s) => s.online.buddies);
  const on = useApp((s) => s.online.on);
  const [sent, setSent] = useState(false);
  const { busy, error, run } = useAction();
  if (!on || buddies.length === 0) return null;
  const who = buddies.length === 1 ? (buddies[0]?.name ?? 'your buddy') : 'your buddies';
  if (sent) {
    return (
      <Card tint="green">
        <T color={colors.greenInk}>{`We told ${who}. They may not see it right away, so keep going with this while you wait.`}</T>
      </Card>
    );
  }
  return (
    <>
      <Button
        label={busy ? 'Sending' : `Ask ${who} for help`}
        icon="people"
        kind="secondary"
        disabled={busy}
        onPress={async () => {
          if (await run(askForHelp)) setSent(true);
        }}
      />
      {error ? <T color={colors.streakInk}>{error}</T> : null}
    </>
  );
}
