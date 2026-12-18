import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { ProgressBar } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Pet } from '@/components/Pet';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { HABITS } from '@/data/habits';
import { FREE_LESSONS, LESSONS } from '@/data/program';
import { fromKey, greeting } from '@/lib/dates';
import { nextMilestone } from '@/lib/progress';
import { timelineFor } from '@/lib/timeline';
import { useProgress, type DayMark, type HabitView } from '@/lib/useProgress';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

const EVENING_HOUR = 17;
const WEEKDAY_LETTER = { weekday: 'narrow' } as const;

const DAY_LOOK: Record<DayMark, { bg: string; border: string; text: string }> = {
  done: { bg: colors.green, border: colors.green, text: colors.white },
  today: { bg: colors.streak, border: colors.streak, text: colors.white },
  slip: { bg: colors.snow, border: colors.faint, text: colors.muted },
  missed: { bg: colors.white, border: colors.line, text: colors.faint },
  future: { bg: colors.white, border: colors.line, text: colors.faint },
};

export default function Today() {
  const name = useApp((s) => s.name);
  const plus = useApp((s) => s.plus);
  const lessonsDone = useApp((s) => s.lessonsDone);
  const checkIns = useApp((s) => s.checkIns);
  const progress = useProgress();
  const { focus } = progress;
  if (!focus) return <Screen>{null}</Screen>;

  const milestone = nextMilestone(focus.current);
  const lesson = LESSONS[Math.min(lessonsDone.length, LESSONS.length - 1)];
  const lessonLocked = Boolean(lesson && lesson.day > FREE_LESSONS && !plus);
  const evening = new Date().getHours() >= EVENING_HOUR;
  const checkedIn = Boolean(checkIns[progress.today]);

  return (
    <Screen tabs>
      <View style={styles.header}>
        <View>
          <T variant="small" color={colors.muted}>
            {fromKey(progress.today).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </T>
          <T variant="title">{name ? `${greeting()}, ${name}` : greeting()}</T>
        </View>
        <View style={styles.streak} accessibilityLabel={`${focus.current} day streak`}>
          <Icon name="flame" color={colors.streak} size={size.iconSmall} />
          <T variant="option" color={colors.streakInk}>
            {focus.current}
          </T>
        </View>
      </View>

      <View style={styles.week}>
        {progress.week.map(({ day, mark }) => {
          const look = DAY_LOOK[mark];
          return (
            <View key={day} style={[styles.day, { backgroundColor: look.bg, borderColor: look.border }]}>
              <T variant="label" color={look.text}>
                {fromKey(day).toLocaleDateString('en-US', WEEKDAY_LETTER)}
              </T>
            </View>
          );
        })}
      </View>

      {progress.habits.length > 1 ? <HabitChips habits={progress.habits} focusId={focus.id} /> : null}

      <Card style={styles.hero}>
        <Pet level={progress.pet.level} sleepy={progress.sleepy} />
        <T variant="hero" color={colors.greenInk}>
          {focus.current}
        </T>
        <T variant="heading" color={colors.greenInk}>
          {focus.dayWord}
        </T>
        <View style={styles.full}>
          <ProgressBar share={milestone.share} />
        </View>
        <T variant="small" color={colors.muted}>
          {`${milestone.left} ${milestone.left === 1 ? 'day' : 'days'} to ${milestone.target}`}
        </T>
      </Card>

      <Card tint={progress.pledgedToday ? 'green' : 'white'}>
        <Label>Morning pledge</Label>
        <T variant="heading">{HABITS[focus.id].pledge}</T>
        {progress.pledgedToday ? (
          <T color={colors.greenInk}>{"Pledged. You've got this."}</T>
        ) : (
          <Button label="I promise" onPress={actions.pledge} />
        )}
      </Card>

      {lesson ? (
        <Pressable accessibilityRole="button" onPress={() => router.push((lessonLocked ? '/paywall' : `/lesson/${lesson.day}`) as Href)}>
          <Card tint="blue">
            <Label color={colors.blueInk}>{`Day ${lesson.day} · ${lesson.minutes} min`}</Label>
            <View style={styles.lessonRow}>
              <T variant="heading" style={styles.flex}>
                {lesson.title}
              </T>
              <Icon name={lessonLocked ? 'lock' : 'chevronRight'} color={colors.blueInk} />
            </View>
            <T variant="small" color={colors.muted}>
              A short lesson, then one small task.
            </T>
          </Card>
        </Pressable>
      ) : null}

      <HabitCard habit={focus} winsToday={progress.winsToday} />

      {evening ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/checkin')}>
          <Card tint={checkedIn ? 'green' : 'gold'}>
            <Label>Evening check-in</Label>
            <T variant="heading">{checkedIn ? 'Checked in. Nice work.' : 'How did today go?'}</T>
          </Card>
        </Pressable>
      ) : null}

      <Button
        label={progress.doneToday ? 'Day done' : 'Kick it'}
        kind={progress.doneToday ? 'soft' : 'primary'}
        onPress={() => {
          if (progress.doneToday) return;
          actions.kickIt();
          router.push('/celebrate');
        }}
      />
      <Button label="I slipped" kind="ghost" onPress={() => router.push({ pathname: '/slip', params: { habit: focus.id } })} />
    </Screen>
  );
}

function HabitChips({ habits, focusId }: { habits: HabitView[]; focusId: string }) {
  return (
    <View style={styles.chips}>
      {habits.map((habit) => {
        const on = habit.id === focusId;
        return (
          <Pressable
            key={habit.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => actions.setFocus(habit.id)}
            style={[styles.chip, on && styles.chipOn]}>
            <Icon name={HABITS[habit.id].icon} size={size.iconSmall} color={on ? colors.green : colors.muted} />
            <T variant="small" color={on ? colors.greenInk : colors.ink}>{`${habit.label} · ${habit.current}`}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A short, habit-specific note: the next step on the recovery timeline, or urges beaten. */
function HabitCard({ habit, winsToday }: { habit: HabitView; winsToday: number }) {
  const answers = useApp((s) => s.answers);
  const steps = timelineFor(habit.id, answers);
  const step = steps.find((item) => item.day >= habit.current) ?? steps[steps.length - 1];
  if (step) {
    return (
      <Card>
        <Label>{`What's next · ${step.title}`}</Label>
        <T>{step.text}</T>
        <T variant="tiny" color={colors.muted}>
          {`Source: ${step.source}`}
        </T>
      </Card>
    );
  }
  return (
    <Card>
      <Label>Today</Label>
      <T>{winsToday > 0 ? `${winsToday} ${winsToday === 1 ? 'urge' : 'urges'} beaten today. Keep going.` : 'When an urge hits, tap Urge. It passes.'}</T>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    height: size.chip,
    borderRadius: radius.pill,
    backgroundColor: colors.streakSoft,
  },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { width: size.day, height: size.day, borderRadius: radius.pill, borderWidth: size.border, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    height: size.chip,
    borderRadius: radius.pill,
    borderWidth: size.border,
    borderColor: colors.line,
  },
  chipOn: { borderColor: colors.greenLight, backgroundColor: colors.greenSoft },
  hero: { alignItems: 'center', gap: space.xs },
  full: { alignSelf: 'stretch', marginTop: space.sm },
  lessonRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
});
