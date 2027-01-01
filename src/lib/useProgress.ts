import { useMemo } from 'react';

import { HABITS, type HabitId } from '@/data/habits';
import { activeDays } from '@/lib/activity';
import { dayTotals, isOver, planOn, weekSummary, type WeekSummary } from '@/lib/cutback';
import { addDays, toKey, weekOf, type DayKey } from '@/lib/dates';
import { petStage, statsFor, type HabitStats, type PetStage } from '@/lib/progress';
import { useNow } from '@/lib/useNow';
import { useApp, type Tracked } from '@/store/app';

export type HabitView = Tracked & HabitStats & { label: string; dayWord: string; usedToday: number; week: WeekSummary };

export type DayMark = 'done' | 'today' | 'slip' | 'future' | 'missed';

const SLEEPY_DAYS = 1;

const dayWordFor = (habit: Tracked, today: DayKey): string => {
  if (habit.goal === 'quit') return HABITS[habit.id].dayWord;
  return planOn(habit.plans, today) ? 'days on plan' : 'days tracked';
};

/** Everything the Today and Progress tabs count, worked out from the stored logs. */
export const useProgress = () => {
  const habits = useApp((s) => s.habits);
  const focusId = useApp((s) => s.focus);
  const pledgedDays = useApp((s) => s.pledgedDays);
  const doneDays = useApp((s) => s.doneDays);
  const urges = useApp((s) => s.urges);
  const slips = useApp((s) => s.slips);
  const uses = useApp((s) => s.uses);
  const checkIns = useApp((s) => s.checkIns);
  const now = useNow();

  return useMemo(() => {
    const today = toKey(new Date(now));
    const active = activeDays({ pledgedDays, doneDays, checkIns, uses });
    const views: HabitView[] = habits.map((habit) => {
      const totals = dayTotals(uses, habit.id, habit.unit);
      return {
        ...habit,
        ...statsFor(habit, uses, new Date(now), active),
        label: habit.name || HABITS[habit.id].label,
        dayWord: dayWordFor(habit, today),
        usedToday: totals.get(today) ?? 0,
        week: weekSummary(habit.plans, totals, habit.startedAt, today),
      };
    });
    const focus = views.find((view) => view.id === focusId) ?? views[0];
    const wins = urges.filter((urge) => urge.outcome === 'won').length;
    const pet: PetStage = petStage(pledgedDays.length + doneDays.length + wins);
    const localDay = (iso: string): DayKey => toKey(new Date(iso));
    const slipDays = new Set(slips.map((slip) => localDay(slip.at)));
    const overDays = habits
      .filter((habit) => habit.goal === 'cutback')
      .flatMap((habit) => {
        const totals = dayTotals(uses, habit.id, habit.unit);
        return [...totals.keys()].filter((day) => isOver(habit.plans, totals, day));
      });
    overDays.forEach((day) => slipDays.add(day));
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
      /** About how much wasn't spent, across every habit. */
      saved: views.reduce((sum, view) => sum + view.dollarsSaved, 0),
      winsToday: urges.filter((urge) => urge.outcome === 'won' && localDay(urge.at) === today).length,
      pet,
      sleepy,
      pledgedToday: pledgedDays.includes(today),
      doneToday: done.has(today),
      week: weekOf(today).map((day) => ({ day, mark: mark(day) })),
      mark,
      byId: (id: HabitId) => views.find((view) => view.id === id),
    };
  }, [habits, focusId, pledgedDays, doneDays, urges, slips, uses, checkIns, now]);
};
