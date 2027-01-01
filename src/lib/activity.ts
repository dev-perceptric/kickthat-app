/* Pure rules that read several logs. No imports with the @ alias, so node tests can load this file. */
import type { DayTotals } from './cutback';
import { addDays, toKey, type DayKey } from './dates';

const DAYS_PER_WEEK = 7;

type Logs = { pledgedDays: DayKey[]; doneDays: DayKey[]; checkIns: Record<DayKey, unknown>; uses: { at: string }[] };

/** Days someone used the app. On other days we can't know what happened, so we don't claim anything. */
export const activeDays = (logs: Logs): Set<DayKey> =>
  new Set([...logs.pledgedDays, ...logs.doneDays, ...Object.keys(logs.checkIns), ...logs.uses.map((use) => toKey(new Date(use.at)))]);

export type Normal = { from: DayKey; amount: number };

/** Money not spent while cutting back, compared with the normal amount they gave. Only counts finished days they used the app. */
export const cutbackSaved = (normal: Normal | undefined, dollarsPerWeek: number, totals: DayTotals, active: ReadonlySet<DayKey>, today: DayKey): number => {
  if (!normal || normal.amount <= 0) return 0;
  let share = 0;
  for (let day = normal.from; day < today; day = addDays(day, 1)) {
    if (active.has(day)) share += Math.max(0, 1 - (totals.get(day) ?? 0) / normal.amount);
  }
  return Math.round((share * dollarsPerWeek) / DAYS_PER_WEEK);
};
