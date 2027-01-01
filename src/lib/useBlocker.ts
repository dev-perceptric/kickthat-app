import { router } from 'expo-router';

import { tr } from '@/i18n';
import { useProgress } from '@/lib/useProgress';
import { screenTime } from '@/services/screenTime';
import { actions, getState, useApp, type Blocker } from '@/store/app';

/** Saves blocker settings and pushes them to Screen Time. `plusOnly` opens the paywall for free users. */
export const useBlocker = () => {
  const plus = useApp((s) => s.plus);
  const { focus, wins } = useProgress();

  const update = (change: Partial<Blocker>) => {
    actions.setBlocker(change);
    const subtitle = focus ? `${focus.current} ${focus.dayWord} · ${wins} urges beaten` : 'You can do hard things.';
    screenTime.apply(getState().blocker, { title: '', subtitle: tr(subtitle) });
  };
  const plusOnly = (change: Partial<Blocker>) => (plus ? update(change) : router.push('/paywall'));
  return { update, plusOnly };
};
