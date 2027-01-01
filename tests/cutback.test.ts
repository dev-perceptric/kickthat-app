/* eslint-disable ts-patterns/no-magic-numbers -- test values */
/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { cutbackStats, dayTotals, isOver, nextStep, planOn, weekSummary, withPlan, type CutPlan, type Use } from '../src/lib/cutback';
import { canTurnOff, startUnlock } from '../src/lib/filterLock';
import { statsFor } from '../src/lib/progress';

// Friday, local time.
const now = new Date(2026, 11, 18, 20);
const at = (day: number, hour = 19): string => new Date(2026, 11, day, hour).toISOString();
const use = (day: number, amount: number, habit = 'alcohol'): Use => ({ habit, at: at(day), amount });
const plan: CutPlan = { from: '2026-12-10', dailyMax: 2, freeDays: 3 };

describe('dayTotals', () => {
  it('adds amounts for one habit without float noise', () => {
    const totals = dayTotals([use(17, 1.3), use(17, 1.3), use(17, 1.3), use(17, 9, 'weed')], 'alcohol');
    assert.equal(totals.get('2026-12-17'), 3.9);
  });
});

describe('cutbackStats', () => {
  const habit = { startedAt: at(10), pastRuns: [4], plans: [plan] };

  it('counts finished days at or under the limit', () => {
    assert.deepEqual(cutbackStats(habit, dayTotals([use(12, 2)], 'alcohol'), now), { current: 8, best: 8, total: 12 });
  });

  it('restarts the streak after a day over, and keeps the other days', () => {
    assert.deepEqual(cutbackStats(habit, dayTotals([use(15, 3)], 'alcohol'), now), { current: 2, best: 5, total: 11 });
  });

  it('shows zero as soon as today is over', () => {
    assert.equal(cutbackStats(habit, dayTotals([use(18, 3)], 'alcohol'), now).current, 0);
  });

  it('never calls a day over while only tracking', () => {
    assert.equal(cutbackStats({ ...habit, plans: [] }, dayTotals([use(15, 20)], 'alcohol'), now).current, 8);
  });
});

describe('plans', () => {
  it('judges each day by the limit in force that day', () => {
    const plans = [plan, { from: '2026-12-16', dailyMax: 1, freeDays: 3 }];
    const totals = dayTotals([use(15, 2), use(17, 2)], 'alcohol');
    assert.equal(planOn(plans, '2026-12-09'), undefined);
    assert.equal(isOver(plans, totals, '2026-12-15'), false);
    assert.equal(isOver(plans, totals, '2026-12-17'), true);
  });

  it('starts a changed limit tomorrow when today already has a log', () => {
    const limits = { dailyMax: 1, freeDays: 3 };
    assert.equal(withPlan([plan], limits, dayTotals([use(18, 2)], 'alcohol'), '2026-12-18').at(-1)?.from, '2026-12-19');
    assert.equal(withPlan([plan], limits, new Map(), '2026-12-18').at(-1)?.from, '2026-12-18');
  });

  it('replaces a plan that has not started yet', () => {
    const waiting = { from: '2026-12-19', dailyMax: 1, freeDays: 3 };
    assert.equal(withPlan([plan, waiting], { dailyMax: 2, freeDays: 4 }, dayTotals([use(18, 1)], 'alcohol'), '2026-12-18').length, 2);
  });
});

describe('nextStep', () => {
  const none = new Map<string, number>();
  it('only goes down, and only after a full week inside the limit', () => {
    assert.deepEqual(nextStep([plan], none, '2026-12-18', 1), { dailyMax: 1, freeDays: 3 });
    assert.equal(nextStep([plan], none, '2026-12-16', 1), null);
    assert.equal(nextStep([plan], dayTotals([use(14, 3)], 'alcohol'), '2026-12-18', 1), null);
  });

  it('adds a free day when the limit is already at the smallest step', () => {
    assert.deepEqual(nextStep([{ ...plan, dailyMax: 1 }], none, '2026-12-18', 1), { dailyMax: 1, freeDays: 4 });
    assert.equal(nextStep([{ ...plan, dailyMax: 1, freeDays: 6 }], none, '2026-12-18', 1), null);
  });

  it('suggests nothing without a plan', () => {
    assert.equal(nextStep([], none, '2026-12-18', 1), null);
  });
});

describe('weekSummary', () => {
  it('sums the week and leaves today out of free days', () => {
    const totals = dayTotals([use(13, 5), use(15, 2), use(18, 1)], 'alcohol');
    assert.deepEqual(weekSummary([plan], totals, at(10), '2026-12-18'), { used: 3, limit: 8, freeDays: 3, freeGoal: 3 });
  });
});

describe('statsFor', () => {
  it('claims no savings while cutting back', () => {
    const habit = { id: 'alcohol', goal: 'cutback' as const, plans: [plan], startedAt: at(10), pastRuns: [], dollarsPerWeek: 70, minutesPerDay: 60 };
    const stats = statsFor(habit, [], now);
    assert.equal(stats.current, 8);
    assert.equal(stats.dollarsSaved, 0);
    assert.equal(statsFor({ ...habit, goal: 'quit' }, [], now).dollarsSaved, 80);
  });
});

describe('filter lock', () => {
  it('opens a day after someone asks', () => {
    const unlockAt = startUnlock(now);
    const later = new Date(now.getTime() + 86_400_000);
    assert.equal(canTurnOff({ on: false, unlockAt: null }, now), true);
    assert.equal(canTurnOff({ on: true, unlockAt: null }, later), false);
    assert.equal(canTurnOff({ on: true, unlockAt }, now), false);
    assert.equal(canTurnOff({ on: true, unlockAt }, later), true);
  });
});
