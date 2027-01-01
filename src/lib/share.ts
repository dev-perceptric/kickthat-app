import type { DayKey } from './dates';

export type Shared = { name: string; days: number | null; day_word: string | null; habit: string | null; checked_in: DayKey | null };

type Source = {
  online: { name: string; shareDays: boolean; shareHabit: boolean };
  focus: { current: number; dayWord: string; label: string } | undefined;
  doneDays: DayKey[];
};

/** Exactly what leaves the phone for buddies. Anything switched off is left out here, so the server never gets it. */
export const sharedStatus = ({ online, focus, doneDays }: Source): Shared => ({
  name: online.name,
  days: online.shareDays && focus ? focus.current : null,
  // "days free" or "days on plan". Some habits have words that hint at the habit, so those wait for the habit switch.
  day_word: online.shareDays && focus ? (online.shareHabit ? focus.dayWord : 'days') : null,
  habit: online.shareHabit && focus ? focus.label : null,
  checked_in: online.shareDays ? ([...doneDays].sort().at(-1) ?? null) : null,
});
