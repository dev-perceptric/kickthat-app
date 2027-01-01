import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { money } from '@/i18n/money';
import { tr } from '@/i18n';
import { Card, Label } from '@/components/Card';
import { ProgressBar, Row } from '@/components/Controls';
import { Icon, type IconName } from '@/components/Icon';
import { Pet } from '@/components/Pet';
import { NoHabit } from '@/components/NoHabit';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { FREE_LESSONS } from '@/data/program';
import { programFor } from '@/data/tracks';
import { monthGrid } from '@/lib/dates';
import { MILESTONES } from '@/lib/progress';
import { timelineFor } from '@/lib/timeline';
import { useProgress, type DayMark } from '@/lib/useProgress';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

const GRID_DAY_SHARE = '13.2%';
const CELL: Record<DayMark, string> = {
  done: colors.green,
  today: colors.streak,
  slip: colors.faint,
  missed: colors.snow,
  future: colors.white,
};

const lessonIcon = (done: boolean, locked: boolean): { name: IconName; color: string } => {
  if (done) return { name: 'check', color: colors.green };
  if (locked) return { name: 'lock', color: colors.faint };
  return { name: 'chevronRight', color: colors.faint };
};

export default function Progress() {
  const plus = useApp((s) => s.plus);
  const lessonsDone = useApp((s) => s.lessonsDone);
  const answers = useApp((s) => s.answers);
  const challenge = useApp((s) => s.challenge);
  const savings = useApp((s) => s.savings);
  const progress = useProgress();
  const { focus, pet } = progress;
  if (!focus) return <NoHabit />;

  const stats = [
    { value: String(focus.current), label: focus.dayWord, color: colors.greenInk },
    { value: String(progress.wins), label: 'urges beaten', color: colors.blueInk },
    { value: String(focus.best), label: 'best streak', color: colors.streakInk },
    { value: String(focus.total), label: 'total days', color: colors.greenInk },
    ...(focus.dollarsSaved > 0 ? [{ value: money(focus.dollarsSaved), label: 'saved, about', color: colors.greenInk }] : []),
    ...(focus.hoursBack > 0 ? [{ value: String(focus.hoursBack), label: 'hours back', color: colors.blueInk }] : []),
  ];
  // The timeline describes stopping, so it stays hidden while cutting back.
  const timeline = focus.goal === 'quit' ? timelineFor(focus.id, answers) : [];

  return (
    <Screen tabs>
      <T variant="title">Progress</T>

      <Pressable accessibilityRole="button" accessibilityLabel={tr('Your pet and its outfits')} onPress={() => router.push('/pet')}>
      <Card style={styles.petCard}>
        <Pet level={pet.level} sleepy={progress.sleepy} size={size.petSmall} />
        <View style={styles.flex}>
          <T variant="heading">{`${pet.name} · level ${pet.level}`}</T>
          <T variant="small" color={colors.muted}>
            {progress.sleepy ? 'Resting after a hard day. It still grows.' : 'Grows with every pledge, day done and urge beaten.'}
          </T>
          {pet.nextAt > pet.points ? <ProgressBar share={pet.points / pet.nextAt} /> : null}
        </View>
        <Icon name="chevronRight" color={colors.faint} size={size.iconSmall} />
      </Card>
      </Pressable>

      <View style={styles.grid}>
        {stats.map((stat) => (
          <Card key={stat.label} style={styles.stat}>
            <T variant="big" color={stat.color}>
              {stat.value}
            </T>
            <T variant="small" color={colors.muted}>
              {stat.label}
            </T>
          </Card>
        ))}
      </View>

      <Card>
        <Row label="Insights" value="Your patterns" onPress={() => router.push('/insights')} />
        <Row label="Challenges" value={challenge ? '1 running' : 'Pick one'} onPress={() => router.push('/challenges')} />
        <Row label="Savings goal" value={savings?.name || 'Set one'} onPress={() => router.push('/savings')} />
        <Row label="Journal" value="Private" onPress={() => router.push('/journal')} />
      </Card>

      <Label>Milestones</Label>
      <View style={styles.milestones}>
        {MILESTONES.map((mark) => {
          const done = focus.current >= mark;
          return (
            <View key={mark} style={[styles.badge, done ? styles.badgeOn : null]} accessibilityLabel={tr(`${mark} days ${done ? 'reached' : 'not yet'}`)}>
              <T variant="option" color={done ? colors.white : colors.faint}>
                {mark}
              </T>
            </View>
          );
        })}
      </View>

      <Label>This month</Label>
      <Card>
        <View style={styles.month}>
          {monthGrid(progress.today).map((day, index) => (
            <View key={day ?? `blank-${index}`} style={[styles.cell, { backgroundColor: day ? CELL[progress.mark(day)] : 'transparent' }]} />
          ))}
        </View>
      </Card>

      {timeline.length > 0 ? (
        <>
          <Label>What usually happens</Label>
          <Card>
            {timeline.map((step) => {
              const reached = focus.current >= step.day;
              return (
                <View key={step.title} style={styles.step}>
                  <Icon name={reached ? 'check' : 'timer'} color={reached ? colors.green : colors.faint} size={size.iconSmall} />
                  <View style={styles.flex}>
                    <T variant="option">{step.title}</T>
                    <T variant="small">{step.text}</T>
                    <T variant="tiny" color={colors.muted}>
                      {step.source}
                    </T>
                  </View>
                </View>
              );
            })}
          </Card>
        </>
      ) : null}

      <Label>Your 30-day plan</Label>
      <Card>
        {programFor(progress.focus?.id).map((lesson) => {
          const done = lessonsDone.includes(lesson.id);
          const locked = lesson.day > FREE_LESSONS && !plus;
          const icon = lessonIcon(done, locked);
          return (
            <Pressable
              key={lesson.day}
              accessibilityRole="button"
              onPress={() => router.push((locked ? '/paywall' : `/lesson/${lesson.id}`) as Href)}
              style={styles.lesson}>
              <T variant="label" color={done ? colors.greenInk : colors.muted} style={styles.lessonDay}>
                {`Day ${lesson.day}`}
              </T>
              <T style={styles.flex}>{lesson.title}</T>
              <Icon name={icon.name} color={icon.color} size={size.iconSmall} />
            </Pressable>
          );
        })}
      </Card>
    </Screen>
  );
}

const LESSON_DAY_WIDTH = 64;

const styles = StyleSheet.create({
  petCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1, gap: space.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  stat: { flexBasis: '46%', flexGrow: 1 },
  milestones: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  badge: {
    width: size.chip + space.sm,
    height: size.chip + space.sm,
    borderRadius: radius.pill,
    borderWidth: size.border,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeOn: { backgroundColor: colors.gold, borderColor: colors.goldEdge },
  month: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, justifyContent: 'space-between' },
  cell: { width: GRID_DAY_SHARE, aspectRatio: 1, borderRadius: radius.sm },
  step: { flexDirection: 'row', gap: space.md, paddingVertical: space.sm },
  lesson: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  lessonDay: { width: LESSON_DAY_WIDTH },
});
