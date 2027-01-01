import { PINGS } from '@/data/people';
import type { Buddy, Ping } from '@/services/people';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const count = (amount: number, word: string): string => `${amount} ${word}${amount === 1 ? '' : 's'} ago`;

/** How long ago, in plain words. */
export const ago = (iso: string, now: number): string => {
  const passed = now - new Date(iso).getTime();
  if (passed < MINUTE) return 'just now';
  if (passed < HOUR) return count(Math.floor(passed / MINUTE), 'minute');
  if (passed < DAY) return count(Math.floor(passed / HOUR), 'hour');
  return count(Math.floor(passed / DAY), 'day');
};

const plural = (days: number, word: string): string => (days === 1 ? word.replace(/^days\b/, 'day') : word);

/** "12 days free · Weed", or a friendly line when they share nothing. */
export const buddyLine = ({ days, dayWord, habit }: Pick<Buddy, 'days' | 'dayWord' | 'habit'>): string => {
  const parts = [days === null ? null : `${days} ${plural(days, dayWord ?? 'days')}`, habit].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'Here to support you';
};

export const pingLine = (ping: Ping, name: string, now: number): string =>
  `${ping.mine ? PINGS[ping.kind].sent : `${name} ${PINGS[ping.kind].got}`}, ${ago(ping.at, now)}`;

/** How long a call for help stays on Today. */
const HELP_STAYS = 12 * HOUR;

/** A buddy who asked for help and hasn't heard back yet. The newest call comes first. */
export const waitingForYou = (buddies: Buddy[], now: number): { buddy: Buddy; ping: Ping } | null =>
  buddies
    .flatMap((buddy) => {
      const ping = buddy.pings.find((item) => !item.mine && item.kind === 'help');
      if (!ping || now - new Date(ping.at).getTime() > HELP_STAYS) return [];
      const answered = buddy.pings.some((item) => item.mine && item.at > ping.at);
      return answered ? [] : [{ buddy, ping }];
    })
    .sort((a, b) => b.ping.at.localeCompare(a.ping.at))[0] ?? null;
