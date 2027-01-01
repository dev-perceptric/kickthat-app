import { router } from 'expo-router';
import { View } from 'react-native';

import { PROMPTS } from '@/data/prompts';
import { unitOf } from '@/data/habits';
import { challengeView } from '@/lib/challenges';
import { dayTotals } from '@/lib/cutback';
import { dayOfYear, fromKey, type DayKey } from '@/lib/dates';
import { averageUse, BASELINE_DAYS, breakDay, currentLevel, nextStepDay } from '@/lib/stepdown';
import { useProgress, type HabitView } from '@/lib/useProgress';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';
import { Button } from './Button';
import { Card, Label } from './Card';
import { ProgressBar } from './Controls';
import { countWord } from './GoalEditor';
import { T } from './T';

const weekday = (day: DayKey): string => fromKey(day).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

/** Today shows one extra card at most, so it stays calm: news first, then a plan, a challenge, or a journal prompt. */
export function TodayExtra({ habit }: { habit: HabitView }) {
  const notice = useApp((s) => s.notice);
  const challenge = useApp((s) => s.challenge);
  if (notice) return <NoticeCard />;
  if (habit.baseline || habit.stepDown) return <StepDownCard habit={habit} />;
  if (habit.tbreak) return <BreakCard habit={habit} />;
  return challenge ? <ChallengeProgress /> : <PromptCard habit={habit} />;
}

function NoticeCard() {
  const notice = useApp((s) => s.notice);
  if (!notice) return null;
  const { share } = notice;
  return (
    <Card tint="gold">
      <T variant="heading">{notice.title}</T>
      <T>{notice.text}</T>
      {share ? <Button label="Share it" icon="share" kind="secondary" onPress={() => router.push({ pathname: '/share', params: share })} /> : null}
      <Button label="Thanks" kind="ghost" onPress={actions.clearNotice} />
    </Card>
  );
}

function StepDownCard({ habit }: { habit: HabitView }) {
  const uses = useApp((s) => s.uses);
  const { today } = useProgress();
  const unit = unitOf(habit);
  if (!unit) return null;
  const open = () => router.push({ pathname: '/stepdown/[id]', params: { id: habit.id } });

  if (habit.baseline) {
    const totals = dayTotals(uses, habit.id, habit.unit);
    const ready = averageUse(totals, today, unit.step);
    const logged = [...totals.keys()].filter((day) => day < today).length;
    return (
      <Card tint="green">
        <Label color={colors.greenInk}>Step-down plan</Label>
        <T variant="heading" color={colors.greenInk}>
          {ready === null ? `${Math.min(logged, BASELINE_DAYS)} of ${BASELINE_DAYS} days logged` : 'Your plan is ready'}
        </T>
        <T color={colors.greenInk}>
          {ready === null ? "Log everything as you normally would. Don't change anything yet." : `You averaged ${countWord(unit, ready)} a day. Have a look at the steps.`}
        </T>
        {ready === null ? null : <Button label="See my plan" onPress={open} />}
      </Card>
    );
  }

  const plan = habit.stepDown;
  if (!plan) return null;
  const next = plan.levels[plan.index + 1];
  return (
    <Card tint="green">
      <Label color={colors.greenInk}>{`Step ${plan.index + 1} of ${plan.levels.length}`}</Label>
      <T variant="heading" color={colors.greenInk}>{`${countWord(unit, currentLevel(plan))} a day`}</T>
      {next === undefined ? null : (
        <T color={colors.greenInk}>{`Next step: ${next === 0 ? 'zero' : countWord(unit, next)}, on ${weekday(nextStepDay(plan))} if this week goes mostly to plan.`}</T>
      )}
      <Button label="This step feels too big" kind="ghost" onPress={() => actions.easeStepDown(habit.id)} />
    </Card>
  );
}

function BreakCard({ habit }: { habit: HabitView }) {
  const { today } = useProgress();
  if (!habit.tbreak) return null;
  const { day, done } = breakDay(habit.tbreak, today);
  return (
    <Card tint={done ? 'gold' : 'green'}>
      <Label>Tolerance break</Label>
      <T variant="heading">{done ? `${habit.tbreak.days} days done` : `Day ${day} of ${habit.tbreak.days}`}</T>
      <ProgressBar share={done ? 1 : (day - 1) / habit.tbreak.days} />
      <Button label={done ? "Choose what's next" : 'See my break'} kind={done ? 'primary' : 'ghost'} onPress={() => router.push('/break')} />
    </Card>
  );
}

/** The running challenge, with a tap for the ones we can't count. */
export function ChallengeProgress() {
  const active = useApp((s) => s.challenge);
  const pledgedDays = useApp((s) => s.pledgedDays);
  const doneDays = useApp((s) => s.doneDays);
  const checkIns = useApp((s) => s.checkIns);
  const uses = useApp((s) => s.uses);
  const slips = useApp((s) => s.slips);
  const urges = useApp((s) => s.urges);
  const lessonsDone = useApp((s) => s.lessonsDone);
  const { focus, today } = useProgress();
  if (!active) return null;
  const view = challengeView(active, { pledgedDays, doneDays, checkIns, uses, slips, urges, lessonsDone, currentDays: focus?.current ?? 0 }, today);
  if (!view) return null;
  const { challenge, count, tickedToday } = view;
  return (
    <Card>
      <Label>{`Challenge · ${challenge.title}`}</Label>
      <T variant="heading">{`${count} of ${challenge.goal} ${challenge.unit}`}</T>
      <ProgressBar share={count / challenge.goal} />
      {challenge.tap ? (
        <Button label={tickedToday ? 'Done for today' : challenge.tap} kind={tickedToday ? 'soft' : 'secondary'} disabled={tickedToday} onPress={actions.tickChallenge} />
      ) : (
        <T variant="small" color={colors.muted}>
          {challenge.detail}
        </T>
      )}
    </Card>
  );
}

/** A new prompt each day, for the habit shown on Today. */
export const promptFor = (habit: HabitView['id'], day: number): string => {
  const list = [...(habit === 'custom' ? [] : PROMPTS[habit]), ...PROMPTS.any];
  return list[day % list.length] ?? PROMPTS.any[0] ?? '';
};

function PromptCard({ habit }: { habit: HabitView }) {
  const { today } = useProgress();
  const prompt = promptFor(habit.id, dayOfYear(today));
  return (
    <Card>
      <Label>Journal</Label>
      <T variant="heading">{prompt}</T>
      <View style={{ marginTop: space.xs }}>
        <Button label="Write" icon="pencil" kind="secondary" onPress={() => router.push({ pathname: '/journal/[id]', params: { id: 'new', prompt } })} />
      </View>
    </Card>
  );
}
