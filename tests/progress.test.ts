/* eslint-disable ts-patterns/no-magic-numbers -- test values */
/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { HABITS, MOOD_QUESTION } from '../src/data/habits';
import { daysBetween, habitCosts, habitScore, habitStats, nextMilestone, petStage, quizKey, safetyFlags } from '../src/lib/progress';

const DAY = 86_400_000;
const now = new Date('2026-12-18T12:00:00Z');
const daysAgo = (days: number): string => new Date(now.getTime() - days * DAY).toISOString();

describe('daysBetween', () => {
  it('counts whole days and never goes below zero', () => {
    assert.equal(daysBetween(new Date(daysAgo(3)), now), 3);
    assert.equal(daysBetween(new Date(now.getTime() - DAY / 2), now), 0);
    assert.equal(daysBetween(new Date(now.getTime() + DAY), now), 0);
  });
});

describe('habitStats', () => {
  it('keeps total days and best streak after a slip', () => {
    const stats = habitStats({ startedAt: daysAgo(4), pastRuns: [12, 3], dollarsPerWeek: 70, minutesPerDay: 60 }, now);
    assert.equal(stats.current, 4);
    assert.equal(stats.best, 12);
    assert.equal(stats.total, 19);
    assert.equal(stats.dollarsSaved, 190);
    assert.equal(stats.hoursBack, 19);
  });

  it('uses the current run as best when it is the longest', () => {
    assert.equal(habitStats({ startedAt: daysAgo(30), pastRuns: [5], dollarsPerWeek: 0, minutesPerDay: 0 }, now).best, 30);
  });
});

describe('nextMilestone', () => {
  it('finds the next mark and how far along you are', () => {
    assert.deepEqual(nextMilestone(0), { target: 1, left: 1, share: 0 });
    assert.equal(nextMilestone(10).target, 14);
    assert.equal(nextMilestone(10).left, 4);
    assert.ok(Math.abs(nextMilestone(10).share - 3 / 7) < 1e-9);
  });

  it('keeps counting years after 365', () => {
    assert.equal(nextMilestone(365).target, 730);
    assert.equal(nextMilestone(400).target, 730);
  });
});

describe('quiz', () => {
  it('scores out of 100 from the picked options', () => {
    const answers = { [quizKey('alcohol', 'auditc1')]: 4, [quizKey('alcohol', 'auditc2')]: 4, [quizKey('alcohol', 'auditc3')]: 4 };
    const score = habitScore(HABITS.alcohol, answers);
    assert.ok(score > 0 && score < 100);
    assert.equal(habitScore(HABITS.alcohol, {}), 0);
  });

  it('adds up money and time from answers', () => {
    const answers = { [quizKey('weed', 'spend')]: 3 };
    assert.deepEqual(habitCosts(HABITS.weed, answers), { dollarsPerWeek: 75, minutesPerDay: 0 });
  });

  it('raises the alcohol withdrawal flag once, even from two answers', () => {
    const questions = HABITS.alcohol.quiz.map((question) => ({ habitId: 'alcohol', question }));
    const answers = { [quizKey('alcohol', 'shakes')]: 0, [quizKey('alcohol', 'seizure')]: 0 };
    assert.deepEqual(safetyFlags(questions, answers), ['alcoholWithdrawal']);
  });

  it('raises the low mood flag only for nearly every day', () => {
    const questions = [{ habitId: 'all', question: MOOD_QUESTION }];
    assert.deepEqual(safetyFlags(questions, { [quizKey('all', 'mood')]: 3 }), ['lowMood']);
    assert.deepEqual(safetyFlags(questions, { [quizKey('all', 'mood')]: 2 }), []);
  });
});

describe('petStage', () => {
  it('grows with points and never drops below level 1', () => {
    assert.equal(petStage(0).level, 1);
    assert.equal(petStage(5).level, 2);
    assert.equal(petStage(500).name, 'Legend');
  });
});

describe('alcohol safety', () => {
  const questions = HABITS.alcohol.quiz.map((question) => ({ habitId: 'alcohol', question }));

  it('flags a yes to any of the five warning questions', () => {
    for (const id of ['shakes', 'morning', 'seizure', 'heavy', 'health']) {
      assert.deepEqual(safetyFlags(questions, { [quizKey('alcohol', id)]: 0 }), ['alcoholWithdrawal'], id);
      assert.deepEqual(safetyFlags(questions, { [quizKey('alcohol', id)]: 1 }), [], id);
    }
  });

  it('flags an AUDIT-C of 11 or more, and not 10', () => {
    const audit = (a: number, b: number, c: number) => ({ [quizKey('alcohol', 'auditc1')]: a, [quizKey('alcohol', 'auditc2')]: b, [quizKey('alcohol', 'auditc3')]: c });
    assert.deepEqual(safetyFlags(questions, audit(4, 4, 3)), ['alcoholWithdrawal']);
    assert.deepEqual(safetyFlags(questions, audit(4, 3, 3)), []);
  });
});
