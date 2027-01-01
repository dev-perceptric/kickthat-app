import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { showAlert } from '@/i18n/alert';
import { tr } from '@/i18n';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Bars } from '@/components/charts/Bars';
import { countWord } from '@/components/GoalEditor';
import { Input } from '@/components/Input';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { unitOf } from '@/data/habits';
import { MOODS } from '@/data/support';
import { dayTotals } from '@/lib/cutback';
import { shortDay, type DayKey } from '@/lib/dates';
import { hourCounts, hourLabel, MIN_CHECK_INS, MIN_MOMENTS, momentsFrom, moodDays, riskyWindow, topHelpers, topTriggers, weeklyUse, type Count, type RiskyWindow } from '@/lib/insights';
import { useBlocker } from '@/lib/useBlocker';
import { useProgress, type HabitView } from '@/lib/useProgress';
import { screenTime } from '@/services/screenTime';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';

const TOP = 3;
const MOOD_DAYS = 30;
const WEEKS = 8;
const MOST_CRAVING = 10;
const TWO_DIGITS = 2;
const HOUR_AXIS = ['12 AM', '6 AM', '12 PM', '6 PM', '11 PM'];

const clock = (hour: number): string => `${String(hour).padStart(TWO_DIGITS, '0')}:00`;
const times = (count: number): string => `${count} ${count === 1 ? 'time' : 'times'}`;
const moreToGo = (left: number): string => `${left} more to go`;

/** Patterns from their own logs. It says what happened and never claims why. */
export default function Insights() {
  const plus = useApp((s) => s.plus);
  const urges = useApp((s) => s.urges);
  const slips = useApp((s) => s.slips);
  const checkIns = useApp((s) => s.checkIns);
  const { habits, today } = useProgress();

  const moments = momentsFrom(urges, slips);
  const counts = hourCounts(moments);
  const risky = riskyWindow(counts);
  const enough = moments.length >= MIN_MOMENTS;
  const triggers = enough ? topTriggers(moments, TOP) : [];
  const helpers = topHelpers(urges, TOP);
  const cutting = habits.filter((habit) => habit.goal === 'cutback');

  return (
    <Screen>
      <T variant="title">Insights</T>
      <T color={colors.muted}>Your patterns, worked out on this phone from what you log.</T>

      <Label>What sets it off</Label>
      {triggers.length > 0 ? (
        triggers.slice(0, plus ? TOP : 1).map((item, index) => <TriggerCard key={item.label} item={item} rank={index + 1} canPlan={plus} />)
      ) : (
        <Waiting left={MIN_MOMENTS - moments.length} text={'Log urges with the Urge button, and say what set them off. Your top triggers will show here.'} />
      )}

      {plus ? (
        <>
          <Label>Hard hours</Label>
          {risky ? <HoursCard counts={counts} risky={risky} /> : <Waiting left={MIN_MOMENTS - moments.length} text="We need 5 urges or slips to see which hours are hardest." />}

          <Label>What helps you</Label>
          <Card>
            {helpers.length > 0 ? (
              helpers.map((item) => (
                <View key={item.label} style={styles.row}>
                  <T variant="option" style={styles.flex}>
                    {item.label}
                  </T>
                  <T color={colors.muted}>{times(item.count)}</T>
                </View>
              ))
            ) : (
              <T>{'After an urge passes, tap what helped. The things that work for you will show here.'}</T>
            )}
          </Card>

          <Label>Mood and cravings</Label>
          <MoodCard checkIns={checkIns} today={today} />

          {cutting.map((habit) => (
            <WeeksCard key={habit.id} habit={habit} today={today} />
          ))}
        </>
      ) : (
        <Card tint="green">
          <T variant="heading" color={colors.greenInk}>
            See the full picture
          </T>
          <T color={colors.greenInk}>Plus shows your hard hours, what helps you, and how your mood and cravings change over time.</T>
          <Button label="Get KickThat Plus" onPress={() => router.push('/paywall')} />
        </Card>
      )}
    </Screen>
  );
}

function Waiting({ left, text }: { left: number; text: string }) {
  return (
    <Card>
      {left > 0 ? <T variant="heading">{moreToGo(left)}</T> : null}
      <T>{text}</T>
    </Card>
  );
}

function TriggerCard({ item, rank, canPlan }: { item: Count; rank: number; canPlan: boolean }) {
  const fromSlip = useApp((s) => s.slips.find((slip) => slip.trigger === item.label && slip.change)?.change);
  const saved = useApp((s) => s.triggerPlans[item.label]);
  const plan = saved ?? fromSlip;
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(plan ?? '');
  const save = () => {
    actions.setTriggerPlan(item.label, text.trim());
    setEditing(false);
  };
  return (
    <Card>
      <View style={styles.row}>
        <T variant="heading" style={styles.flex}>{`${rank}. ${item.label}`}</T>
        <T color={colors.muted}>{times(item.count)}</T>
      </View>
      {plan && !editing ? <T>{`Your plan: ${plan}`}</T> : null}
      {editing ? (
        <>
          <Input value={text} onChangeText={setText} placeholder="Next time, I will…" autoFocus room="tall" accessibilityLabel={`Your plan for ${item.label}`} />
          <Button label="Save plan" disabled={!text.trim()} onPress={save} />
        </>
      ) : null}
      {canPlan && !editing ? <Button label={plan ? 'Change plan' : 'Add a plan'} kind="secondary" onPress={() => setEditing(true)} /> : null}
    </Card>
  );
}

function HoursCard({ counts, risky }: { counts: number[]; risky: RiskyWindow }) {
  const schedule = useApp((s) => s.blocker.schedule);
  const { update } = useBlocker();
  const start = clock(risky.start);
  const end = clock(risky.end);
  const set = schedule.on && schedule.start === start && schedule.end === end;
  const label = `${hourLabel(risky.start)} to ${hourLabel(risky.end)}`;
  const inWindow = (hour: number): boolean => (risky.start < risky.end ? hour >= risky.start && hour < risky.end : hour >= risky.start || hour < risky.end);

  const save = () => update({ schedule: { on: true, start, end } });
  const ask = () => {
    if (Platform.OS === 'web') return save();
    showAlert(`Block apps from ${label}?`, 'Your picked apps will be blocked in these hours each day, and open outside them. This replaces the block hours you have now.', [
      { text: 'Not now', style: 'cancel' },
      { text: 'Set block hours', onPress: save },
    ]);
  };

  return (
    <Card>
      <T variant="heading">{label}</T>
      <Bars
        bars={counts.map((value, hour) => ({ key: String(hour), value, note: `${hourLabel(hour)}: ${times(value)}`, strong: inWindow(hour) }))}
        max={Math.max(...counts)}
        color={colors.streak}
        summary={`${risky.count} of your ${risky.total} hard moments came in these 3 hours.`}
        axis={HOUR_AXIS}
      />
      {screenTime.available ? <Button label={set ? 'Block hours are set' : 'Block apps at these hours'} kind={set ? 'soft' : 'secondary'} disabled={set} onPress={ask} /> : null}
    </Card>
  );
}

function MoodCard({ checkIns, today }: { checkIns: Record<DayKey, { mood: number; craving: number }>; today: DayKey }) {
  const days = moodDays(checkIns, today, MOOD_DAYS);
  const filled = days.filter((day) => day.mood !== null);
  if (filled.length < MIN_CHECK_INS) return <Waiting left={MIN_CHECK_INS - filled.length} text="Check in on 7 evenings to see how your mood and cravings move." />;
  const axis = ['30 days ago', 'Today'];
  return (
    <Card>
      <T variant="option">Mood</T>
      <Bars
        bars={days.map(({ day, mood }) => ({ key: day, value: mood === null || mood < 0 ? null : mood + 1, note: `${shortDay(day, today)}: ${mood === null ? 'no check-in' : (MOODS[mood] ?? 'no mood')}` }))}
        max={MOODS.length}
        color={colors.green}
        summary="Taller is better. Tap a day to see it."
        axis={axis}
      />
      <T variant="option">Cravings</T>
      <Bars
        bars={days.map(({ day, craving }) => ({ key: day, value: craving, note: `${shortDay(day, today)}: ${craving === null ? 'no check-in' : `${craving} of ${MOST_CRAVING}`}` }))}
        max={MOST_CRAVING}
        color={colors.streak}
        summary="Shorter means fewer cravings. Tap a day to see it."
        axis={axis}
      />
    </Card>
  );
}

function WeeksCard({ habit, today }: { habit: HabitView; today: DayKey }) {
  const uses = useApp((s) => s.uses);
  const unit = unitOf(habit);
  if (!unit) return null;
  const weeks = weeklyUse(dayTotals(uses, habit.id, habit.unit), habit.plans, habit.startedAt, today, WEEKS);
  const most = Math.max(...weeks.map((week) => Math.max(week.used, week.limit ?? 0)));
  const label = (monday: DayKey): string => `Week of ${shortDay(monday, '')}`;
  return (
    <>
      <Label>{`${habit.label} by week`}</Label>
      <Card>
        <Bars
          bars={weeks.map((week) => ({
            key: week.monday,
            value: week.used,
            mark: week.limit,
            note: `${tr(label(week.monday))}: ${tr(week.limit === null ? `${week.used} ${unit.many}` : `${week.used} of ${countWord(unit, week.limit)}`)}`,
          }))}
          max={most}
          color={colors.blue}
          summary={weeks.some((week) => week.limit !== null) ? 'The dark line is your weekly limit. Tap a week to see it.' : 'Tap a week to see it.'}
          axis={weeks.length > 1 ? [weeks.length === WEEKS ? '8 weeks ago' : 'Start', 'This week'] : ['This week']}
        />
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1 },
});
