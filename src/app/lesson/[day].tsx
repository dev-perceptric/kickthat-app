import { router, useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { LESSONS } from '@/data/program';
import { actions, useApp } from '@/store/app';
import { colors } from '@/theme';

export default function LessonScreen() {
  const { day } = useLocalSearchParams<{ day: string }>();
  const lessonsDone = useApp((s) => s.lessonsDone);
  const lesson = LESSONS.find((item) => item.day === Number(day));
  if (!lesson) return null;
  const done = lessonsDone.includes(lesson.day);

  return (
    <Screen
      footer={
        <Button
          label={done ? 'Done' : 'I did the task'}
          kind={done ? 'soft' : 'primary'}
          onPress={() => {
            actions.finishLesson(lesson.day);
            router.back();
          }}
        />
      }>
      <Label color={colors.blueInk}>{`Day ${lesson.day} · ${lesson.minutes} min`}</Label>
      <T variant="title">{lesson.title}</T>
      {lesson.body.map((paragraph) => (
        <T key={paragraph}>{paragraph}</T>
      ))}
      <Card tint="gold">
        <Label color={colors.streakInk}>Your task</Label>
        <T variant="heading">{lesson.task}</T>
      </Card>
    </Screen>
  );
}
