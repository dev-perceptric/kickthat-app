import { router } from 'expo-router';
import { View } from 'react-native';

import { locale, useLanguage } from '@/i18n';
import { tetNear } from '@/data/tet';
import { PROMPTS } from '@/data/prompts';
import { unitOf } from '@/data/habits';
import { runningChallenge } from '@/lib/challenges';
import { dayTotals } from '@/lib/cutback';
import { dayOfYear, fromKey, type DayKey } from '@/lib/dates';
import { averageUse, BASELINE_DAYS, breakDay, currentLevel, loggedSince, nextStepDay, waitingForLog } from '@/lib/stepdown';
import { useProgress, type HabitView } from '@/lib/useProgress';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';
import { Button } from './Button';
import { Card, Label } from './Card';
import { ProgressBar } from './Controls';
import { countWord } from './GoalEditor';
import { T } from './T';

const weekday = (day: DayKey): string => fromKey(day).toLocaleDateString(locale(), { weekday: 'long', month: 'short', day: 'numeric' });

/** Today shows one extra card at most, so it stays calm: news first, then a plan, a challenge, or a journal prompt. */
export function TodayExtra({ habit }: { habit: HabitView }) {
  const notice = useApp((s) => s.notice);
  const challenge = useApp((s) => s.challenge);
  const { today } = useProgress();
  const vietnamese = useLanguage() === 'vi';
  if (notice) return <NoticeCard />;
  if (habit.baseline || habit.stepDown) return <StepDownCard habit={habit} />;
  if (habit.tbreak) return <BreakCard habit={habit} />;
  if (challenge) return <ChallengeProgress />;
  return vietnamese && tetNear(today) ? <TetCard /> : <PromptCard habit={habit} />;
}

function TetCard() {
  return (
    <Card tint="gold">
      <Label color={colors.streakInk}>Tết</Label>
      <T variant="heading">Make a plan for Tết</T>
      <T>A few lines to say, and a plan you can keep between visits.</T>
      <Button label="See the plan" kind="secondary" onPress={() => router.push('/tet')} />
    </Card>
  );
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
    const ready = averageUse(totals, habit.baseline.from, today, unit.step);
    const logged = loggedSince(totals, habit.baseline.from, today).length;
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
  const waiting = waitingForLog(plan, dayTotals(uses, habit.id, habit.unit), today);
  return (
    <Card tint="green">
      <Label color={colors.greenInk}>{`Step ${plan.index + 1} of ${plan.levels.length}`}</Label>
      <T variant="heading" color={colors.greenInk}>{`${countWord(unit, currentLevel(plan))} a day`}</T>
      {next === undefined ? null : waiting ? (
        <T color={colors.greenInk}>{'Your week is nearly settled. If you used yesterday, log it today. Your next step depends on it.'}</T>
      ) : (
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
  const state = useApp((s) => s);
  const view = runningChallenge(state, new Date());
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
