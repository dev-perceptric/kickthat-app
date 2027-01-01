import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { locale, tr, useLanguage } from '@/i18n';
import { BuddyAlert } from '@/components/BuddyAlert';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { ProgressBar } from '@/components/Controls';
import { countWord } from '@/components/GoalEditor';
import { Icon } from '@/components/Icon';
import { NoHabit } from '@/components/NoHabit';
import { Pet } from '@/components/Pet';
import { SafetyCards } from '@/components/SafetyCards';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { TodayExtra } from '@/components/TodayExtra';
import { HABITS, unitOf } from '@/data/habits';
import { FREE_LESSONS } from '@/data/program';
import { nextLesson, programFor } from '@/data/tracks';
import { dayTotals, nextStep, planOn } from '@/lib/cutback';
import { devotionFor, findMoment, verseOf, type Moment } from '@/data/faith';
import { dayOfYear, fromKey, greeting } from '@/lib/dates';
import { canStepDown } from '@/lib/stepdown';
import { useNeedsDoctor } from '@/lib/onboarding';
import { alcoholFlag } from '@/lib/safety';
import { nextMilestone } from '@/lib/progress';
import { timelineFor } from '@/lib/timeline';
import { useProgress, type DayMark, type HabitView } from '@/lib/useProgress';
import { onlineReady } from '@/services/online';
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
  const faith = useApp((s) => s.faith);
  const progress = useProgress();
  const gated = useNeedsDoctor(progress.focus?.id);
  const { focus } = progress;
  if (!focus) return <NoHabit />;

  const milestone = nextMilestone(focus.current);
  const lesson = nextLesson(programFor(focus.id), lessonsDone);
  const lessonLocked = Boolean(lesson && lesson.day > FREE_LESSONS && !plus);
  const evening = new Date().getHours() >= EVENING_HOUR;
  const cutPledge = focus.week.limit === null ? "Today I'll be honest and log as I go." : "Today I'll stick to my plan and log as I go.";
  const checkedIn = Boolean(checkIns[progress.today]);

  return (
    <Screen tabs>
      <View style={styles.header}>
        <View style={styles.flex}>
          <T variant="small" color={colors.muted}>
            {fromKey(progress.today).toLocaleDateString(locale(), { weekday: 'long', month: 'long', day: 'numeric' })}
          </T>
          <T variant="title">{name ? `${tr(greeting())}, ${name}` : tr(greeting())}</T>
        </View>
        <View style={styles.corner}>
          {onlineReady ? (
            <Pressable accessibilityRole="button" accessibilityLabel={tr('Buddies and groups')} onPress={() => router.push('/people')} style={styles.people}>
              <Icon name="people" color={colors.greenInk} size={size.iconSmall} />
            </Pressable>
          ) : null}
          <View style={styles.streak} accessibilityLabel={tr(`${focus.current} day streak`)}>
            <Icon name="flame" color={colors.streak} size={size.iconSmall} />
            <T variant="option" color={colors.streakInk}>
              {focus.current}
            </T>
          </View>
        </View>
      </View>

      <BuddyAlert />

      <View style={styles.week}>
        {progress.week.map(({ day, mark }) => {
          const look = DAY_LOOK[mark];
          return (
            <View key={day} style={[styles.day, { backgroundColor: look.bg, borderColor: look.border }]}>
              <T variant="label" color={look.text}>
                {fromKey(day).toLocaleDateString(locale(), WEEKDAY_LETTER)}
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

      {focus.goal === 'cutback' ? <PlanCard habit={focus} /> : null}
      {gated ? null : <TodayExtra habit={focus} />}

      <Card tint={progress.pledgedToday ? 'green' : 'white'}>
        <Label>Morning pledge</Label>
        <T variant="heading">{focus.goal === 'quit' ? HABITS[focus.id].pledge : cutPledge}</T>
        {progress.pledgedToday ? (
          <T color={colors.greenInk}>{"Pledged. You've got this."}</T>
        ) : (
          <Button label="I promise" onPress={actions.pledge} />
        )}
      </Card>

      {faith ? <FaithCard moment={evening && checkedIn ? 'night' : undefined} /> : null}

      {lesson ? (
        <Pressable accessibilityRole="button" onPress={() => router.push((lessonLocked ? '/paywall' : `/lesson/${lesson.id}`) as Href)}>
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

      <Pressable accessibilityRole="button" onPress={() => router.push('/listen')}>
        <Card>
          <View style={styles.lessonRow}>
            <Icon name={evening ? 'moon' : 'leaf'} color={colors.green} />
            <View style={styles.flex}>
              <T variant="heading">Listen</T>
              <T variant="small" color={colors.muted}>
                {evening ? 'Let your body get heavy and drift off.' : 'Breathe or ride out an urge with a calm voice.'}
              </T>
            </View>
            <Icon name="chevronRight" color={colors.faint} size={size.iconSmall} />
          </View>
        </Card>
      </Pressable>

      {focus.goal === 'quit' ? <HabitCard habit={focus} winsToday={progress.winsToday} /> : null}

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
      {focus.goal === 'quit' ? <Button label="I slipped" kind="ghost" onPress={() => router.push({ pathname: '/slip', params: { habit: focus.id } })} /> : null}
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

/** Today's use against the plan, with a one-tap way to log. Shows the doctor card first when that is needed. */
function PlanCard({ habit }: { habit: HabitView }) {
  const uses = useApp((s) => s.uses);
  const gated = useNeedsDoctor(habit.id);
  // After a withdrawal warning, the doctor sets the pace, so the app never suggests a step.
  const doctorLed = useApp((s) => habit.id === 'alcohol' && alcoholFlag(s.answers));
  const { today } = useProgress();
  const unit = unitOf(habit);
  if (!unit) return null;
  const plan = planOn(habit.plans, today);
  const waiting = habit.plans.find((item) => item.from > today);
  const over = plan !== undefined && habit.usedToday > plan.dailyMax;
  const step = doctorLed || habit.stepDown ? null : nextStep(habit.plans, dayTotals(uses, habit.id, habit.unit), today, unit.step);
  const { week } = habit;

  return (
    <>
      {gated ? <SafetyCards flags={['alcoholWithdrawal']} /> : null}
      <Card>
        <Label>Today</Label>
        <T variant="heading">{plan ? `${habit.usedToday} of ${countWord(unit, plan.dailyMax)}` : countWord(unit, habit.usedToday)}</T>
        {plan ? <ProgressBar share={plan.dailyMax > 0 ? habit.usedToday / plan.dailyMax : 0} color={over ? colors.streak : colors.green} /> : null}
        {over ? <T color={colors.streakInk}>Over plan today. That happens, and tomorrow is a fresh day.</T> : null}
        <T variant="small" color={colors.muted}>
          {week.limit === null ? `This week: ${countWord(unit, week.used)}` : `This week: ${week.used} of ${countWord(unit, week.limit)}`}
          {week.freeGoal > 0 ? ` · ${week.freeDays} of ${week.freeGoal} days off` : ''}
        </T>
        {waiting ? <T variant="small" color={colors.muted}>{`New limit tomorrow: ${countWord(unit, waiting.dailyMax)} a day`}</T> : null}
        {habit.rules ? <T raw>{`${tr('Your rules:')} ${habit.rules}`}</T> : null}
        <Button label="Log" icon="plus" kind="secondary" onPress={() => router.push({ pathname: '/log', params: { habit: habit.id } })} />
      </Card>
      {!gated && !plan && !waiting && !habit.baseline ? <Button label="Set a goal" kind="secondary" onPress={() => router.push({ pathname: '/goal/[id]', params: { id: habit.id } })} /> : null}
      {canStepDown(habit.id) && plan && !habit.stepDown && plan.dailyMax > unit.step ? (
        <Button label="Step down week by week" kind="ghost" onPress={() => router.push({ pathname: '/stepdown/[id]', params: { id: habit.id } })} />
      ) : null}
      {step ? (
        <Card tint="green">
          <T variant="heading" color={colors.greenInk}>
            A full week on plan
          </T>
          <T color={colors.greenInk}>{`Ready for a small step? Try ${countWord(unit, step.dailyMax)} a day with ${step.freeDays} days off a week.`}</T>
          <Button label="Try it" onPress={() => actions.setGoal(habit.id, 'cutback', step)} />
        </Card>
      ) : null}
    </>
  );
}

/** Only in faith mode: today's verse, or a prayer for the night once the evening check-in is done. */
function FaithCard({ moment }: { moment?: Moment }) {
  const { today } = useProgress();
  const devotion = findMoment(moment) ?? devotionFor(dayOfYear(today));
  const verse = verseOf(devotion.ref, useLanguage());
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/faith', params: moment ? { moment } : {} })}>
      <Card>
        <Label>{moment ? 'Before you sleep' : 'Verse for today'}</Label>
        <T variant="heading" raw>{verse.text}</T>
        <T variant="small" color={colors.muted}>
          {verse.place}
        </T>
      </Card>
    </Pressable>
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
  corner: { flexDirection: 'row', gap: space.sm },
  people: { width: size.chip, height: size.chip, borderRadius: radius.pill, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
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
