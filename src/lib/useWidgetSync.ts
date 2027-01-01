import { useEffect } from 'react';

import { useLanguage } from '@/i18n';
import { useProgress } from '@/lib/useProgress';
import { screenTime } from '@/services/screenTime';
import { useApp } from '@/store/app';

const MS_PER_SECOND = 1000;

/** Keeps the widgets in step with the habit shown on Today. They get a count and the pet level, and never the habit. */
export const useWidgetSync = (): void => {
  const onboarded = useApp((s) => s.onboarded);
  const { focus, pet } = useProgress();
  const language = useLanguage();
  const quitting = focus?.goal === 'quit';
  const startedAt = focus && quitting ? new Date(focus.startedAt).getTime() / MS_PER_SECOND : 0;
  const days = quitting ? 0 : (focus?.current ?? 0);

  useEffect(() => {
    if (onboarded) screenTime.setWidget({ startedAt, days, level: pet.level, language });
  }, [onboarded, startedAt, days, pet.level, language]);
};
