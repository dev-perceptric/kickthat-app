import { toKey, weekOf, type DayKey } from '@/lib/dates';
import type { Entry } from '@/services/journal';

export const FREE_PER_WEEK = 3;

/** Entries left this week on the free version. Letters don't count. */
export const freeEntriesLeft = (entries: Entry[], today: DayKey): number => {
  const week = new Set(weekOf(today));
  const written = entries.filter((entry) => entry.kind !== 'letter' && week.has(toKey(new Date(entry.at)))).length;
  return Math.max(0, FREE_PER_WEEK - written);
};
