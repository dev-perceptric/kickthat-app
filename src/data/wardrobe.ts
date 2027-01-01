/* eslint-disable ts-patterns/no-magic-numbers -- content: what each thing takes to earn is data */
import type { AppState } from '@/store/app';
import { daysBetween } from '../lib/progress';

export type Slot = 'head' | 'face' | 'neck';
export type WearId = 'beanie' | 'leafHat' | 'partyHat' | 'crown' | 'glasses' | 'shades' | 'bowTie' | 'scarf' | 'medal';
type Counts = { days: number; wins: number; lessons: number; badges: number };
type Item = { id: WearId; slot: Slot; name: string; by: keyof Counts; need: number; how: string };

/** Everything is earned by showing up. Nothing is for sale, and a slip never takes anything away. */
export const WARDROBE: Item[] = [
  { id: 'beanie', slot: 'head', name: 'Beanie', by: 'days', need: 7, how: '7 days in all' },
  { id: 'leafHat', slot: 'head', name: 'Leaf hat', by: 'days', need: 21, how: '21 days in all' },
  { id: 'partyHat', slot: 'head', name: 'Party hat', by: 'days', need: 45, how: '45 days in all' },
  { id: 'crown', slot: 'head', name: 'Crown', by: 'days', need: 100, how: '100 days in all' },
  { id: 'glasses', slot: 'face', name: 'Round glasses', by: 'wins', need: 10, how: '10 urges beaten' },
  { id: 'shades', slot: 'face', name: 'Sunglasses', by: 'wins', need: 30, how: '30 urges beaten' },
  { id: 'bowTie', slot: 'neck', name: 'Bow tie', by: 'lessons', need: 7, how: '7 lessons' },
  { id: 'scarf', slot: 'neck', name: 'Scarf', by: 'badges', need: 1, how: '1 finished challenge' },
  { id: 'medal', slot: 'neck', name: 'Medal', by: 'lessons', need: 30, how: '30 lessons' },
];

type Source = Pick<AppState, 'habits' | 'urges' | 'lessonsDone' | 'badges'>;

/** Days counts every day of their longest-running habit, including the ones before a slip. */
export const countsFor = (s: Source, now: Date): Counts => ({
  days: Math.max(0, ...s.habits.map((habit) => daysBetween(new Date(habit.startedAt), now) + habit.pastRuns.reduce((sum, run) => sum + run, 0))),
  wins: s.urges.filter((urge) => urge.outcome === 'won').length,
  lessons: s.lessonsDone.length,
  badges: s.badges.length,
});

export const earnedWear = (s: Source, now: Date): WearId[] => {
  const counts = countsFor(s, now);
  return WARDROBE.filter((item) => counts[item.by] >= item.need).map((item) => item.id);
};

/** What's on right now: their pick, or the best thing they've earned where they haven't picked yet. */
export const wearing = (outfit: AppState['outfit'], owned: WearId[]): WearId[] =>
  (['neck', 'face', 'head'] as const).flatMap((slot) => {
    const picked = outfit[slot];
    if (picked === null) return [];
    if (picked && owned.includes(picked)) return [picked];
    const best = WARDROBE.findLast((item) => item.slot === slot && owned.includes(item.id));
    return best ? [best.id] : [];
  });
