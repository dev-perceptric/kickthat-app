import { router } from 'expo-router';

import { SafetyCards } from '@/components/SafetyCards';
import { Step } from '@/components/Step';
import { currentFlags, goNext, progressAt } from '@/lib/onboarding';

/** Shown only when an answer raised a red flag. */
export default function Safety() {
  return (
    <Step
      progress={progressAt('safety')}
      title="Before you start"
      next="I understand"
      onNext={() => goNext('safety')}
      skip={{ label: 'Find help near me', onPress: () => router.push('/onboarding/crisis') }}>
      <SafetyCards flags={currentFlags()} />
    </Step>
  );
}
