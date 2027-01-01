import { useEffect } from 'react';

import { hourCounts, momentsFrom, riskyWindow } from '@/lib/insights';
import { useNow } from '@/lib/useNow';
import { syncReminders } from '@/services/notifications';
import { syncSteps } from '@/services/steps';
import { actions, useApp } from '@/store/app';

/** Keeps plans, challenges, focus sessions, steps and the coaching note up to date while the app is open. */
export const useCatchUp = (): void => {
  const now = useNow();
  const onboarded = useApp((s) => s.onboarded);
  const habits = useApp((s) => s.habits);
  const uses = useApp((s) => s.uses);
  const urges = useApp((s) => s.urges);
  const slips = useApp((s) => s.slips);
  const checkIns = useApp((s) => s.checkIns);
  const lessonsDone = useApp((s) => s.lessonsDone);
  const challenge = useApp((s) => s.challenge);
  const risky = riskyWindow(hourCounts(momentsFrom(urges, slips)))?.start;

  useEffect(() => actions.catchUp(), [now, onboarded, habits, uses, urges, slips, checkIns, lessonsDone, challenge]);

  useEffect(() => {
    syncSteps();
  }, [now]);

  useEffect(() => {
    if (onboarded && risky !== undefined) syncReminders();
  }, [onboarded, risky]);
};
