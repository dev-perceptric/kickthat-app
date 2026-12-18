import { useMemo } from 'react';

import { HABITS, type HabitId } from '@/data/habits';
import { addDays, toKey, todayKey, weekOf, type DayKey } from '@/lib/dates';
import { habitStats, petStage, type HabitStats, type PetStage } from '@/lib/progress';
import { useApp, type Tracked } from '@/store/app';

export type HabitView = Tracked & HabitStats & { label: string; dayWord: string };

export type DayMark = 'done' | 'today' | 'slip' | 'future' | 'missed';

const SLEEPY_DAYS = 1;

/** Everything the Today and Progress tabs count, worked out from the stored logs. */
export const useProgress = () => {
  const habits = useApp((s) => s.habits);
  const focusId = useApp((s) => s.focus);
  const pledgedDays = useApp((s) => s.pledgedDays);
  const doneDays = useApp((s) => s.doneDays);
  const urges = useApp((s) => s.urges);
  const slips = useApp((s) => s.slips);

  return useMemo(() => {
    const today = todayKey();
    const views: HabitView[] = habits.map((habit) => {
      const def = HABITS[habit.id];
      return { ...habit, ...habitStats(habit), label: habit.name || def.label, dayWord: def.dayWord };
    });
    const focus = views.find((view) => view.id === focusId) ?? views[0];
    const wins = urges.filter((urge) => urge.outcome === 'won').length;
    const pet: PetStage = petStage(pledgedDays.length + doneDays.length + wins);
    const localDay = (iso: string): DayKey => toKey(new Date(iso));
    const slipDays = new Set(slips.map((slip) => localDay(slip.at)));
    const done = new Set(doneDays);
    const lastSlip = slips[0] ? localDay(slips[0].at) : undefined;
    const sleepy = lastSlip !== undefined && lastSlip >= addDays(today, -SLEEPY_DAYS);

    const mark = (day: DayKey): DayMark => {
      if (slipDays.has(day)) return 'slip';
      if (done.has(day)) return 'done';
      if (day === today) return 'today';
      return day > today ? 'future' : 'missed';
    };

    return {
      today,
      habits: views,
      focus,
      wins,
      winsToday: urges.filter((urge) => urge.outcome === 'won' && localDay(urge.at) === today).length,
      pet,
      sleepy,
      pledgedToday: pledgedDays.includes(today),
      doneToday: done.has(today),
      week: weekOf(today).map((day) => ({ day, mark: mark(day) })),
      mark,
      byId: (id: HabitId) => views.find((view) => view.id === id),
    };
  }, [habits, focusId, pledgedDays, doneDays, urges, slips]);
};
