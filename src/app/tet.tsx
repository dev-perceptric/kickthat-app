import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { TET_PLAN } from '@/data/tet';
import { useApp } from '@/store/app';
import { space } from '@/theme';

/** A plan for Tết, when drinks and cigarettes come with every visit. */
export default function Tet() {
  const drinks = useApp((s) => s.habits.some((habit) => habit.id === 'alcohol'));
  const sections = TET_PLAN.filter((section) => drinks || !section.drinkingOnly);
  return (
    <Screen footer={<Button label="Write my plan" icon="pencil" onPress={() => router.push({ pathname: '/journal/[id]', params: { id: 'new', prompt: 'My plan for Tết' } })} />}>
      <T variant="title">Your plan for Tết</T>
      {sections.map((section) => (
        <Card key={section.title}>
          <Label>{section.title}</Label>
          <View style={{ gap: space.md }}>
            {section.points.map((point) => (
              <T key={point}>{point}</T>
            ))}
          </View>
        </Card>
      ))}
    </Screen>
  );
}
