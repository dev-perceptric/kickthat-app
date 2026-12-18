import { PaywallView } from '@/components/PaywallView';
import { actions } from '@/store/app';

/** The last onboarding step. Either way, the app opens; the free version keeps the Urge button and one habit. */
export default function OnboardingPaywall() {
  return <PaywallView onDone={actions.finishOnboarding} freeLabel="Not now, use the free version" />;
}
