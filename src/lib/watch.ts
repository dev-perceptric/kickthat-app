/* Pure, so node tests can load it. */
import type { UrgeLog } from '@/store/app';
import type { WatchWin } from '@/services/screenTime';

const MS_PER_SECOND = 1000;

/** Adds urges beaten on the Watch, newest first. Ones saved before are skipped, and null means nothing is new. */
export const addWatchWins = (urges: UrgeLog[], wins: WatchWin[], habit: UrgeLog['habit']): UrgeLog[] | null => {
  const seen = new Set(urges.map((urge) => urge.id));
  const fresh = wins.filter((win) => win.id && win.at > 0 && !seen.has(win.id) && seen.add(win.id));
  if (fresh.length === 0) return null;
  const added = fresh.map((win): UrgeLog => ({ id: win.id, at: new Date(win.at * MS_PER_SECOND).toISOString(), habit, outcome: 'won', seconds: win.seconds ?? 0 }));
  return [...added, ...urges].sort((a, b) => b.at.localeCompare(a.at));
};
