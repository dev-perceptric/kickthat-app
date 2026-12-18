import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Card, Label } from '@/components/Card';
import { ProgressBar } from '@/components/Controls';
import { Step } from '@/components/Step';
import { T } from '@/components/T';
import { HABITS } from '@/data/habits';
import { goNext, progressAt } from '@/lib/onboarding';
import { habitScore, scoreWord } from '@/lib/progress';
import { useApp } from '@/store/app';
import { colors, space } from '@/theme';

const BUILD_MS = 1800;
const WEEKS_PER_YEAR = 52;
const DAYS_PER_YEAR = 365;
const MINUTES_PER_HOUR = 60;
const PERCENT = 100;

const money = (dollars: number): string => `$${Math.round(dollars).toLocaleString('en-US')}`;

export default function Results() {
  const habits = useApp((s) => s.habits);
  const answers = useApp((s) => s.answers);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), BUILD_MS);
    return () => clearTimeout(timer);
  }, []);

  const dollarsPerYear = habits.reduce((sum, habit) => sum + habit.dollarsPerWeek * WEEKS_PER_YEAR, 0);
  const hoursPerYear = Math.round(habits.reduce((sum, habit) => sum + (habit.minutesPerDay * DAYS_PER_YEAR) / MINUTES_PER_HOUR, 0));

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.green} size="large" />
        <T variant="heading" center>
          Building your plan…
        </T>
      </View>
    );
  }

  return (
    <Step progress={progressAt('results')} title="Here's what quitting gives you back" next="See my plan" onNext={() => goNext('results')}>
      <View style={styles.row}>
        {dollarsPerYear > 0 ? (
          <Card tint="green" style={styles.half}>
            <T variant="big" color={colors.greenInk}>
              {money(dollarsPerYear)}
            </T>
            <T variant="small" color={colors.greenInk}>
              a year
            </T>
          </Card>
        ) : null}
        {hoursPerYear > 0 ? (
          <Card tint="blue" style={styles.half}>
            <T variant="big" color={colors.blueInk}>
              {hoursPerYear}
            </T>
            <T variant="small" color={colors.blueInk}>
              hours a year
            </T>
          </Card>
        ) : null}
      </View>
      {habits.map((habit) => {
        const def = HABITS[habit.id];
        const score = habitScore(def, answers);
        return (
          <Card key={habit.id}>
            <Label>{habit.name || def.label}</Label>
            <View style={styles.scoreRow}>
              <T variant="heading">{`${score} / ${PERCENT}`}</T>
              <T variant="small" color={colors.streakInk}>
                {scoreWord(score)}
              </T>
            </View>
            <ProgressBar share={score / PERCENT} color={colors.streak} />
          </Card>
        );
      })}
      <T variant="small" color={colors.muted}>
        Self-assessment, not a diagnosis. Most people feel the biggest change in the first 2 weeks.
      </T>
    </Step>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg, backgroundColor: colors.white },
  row: { flexDirection: 'row', gap: space.md },
  half: { flex: 1 },
  scoreRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
});
