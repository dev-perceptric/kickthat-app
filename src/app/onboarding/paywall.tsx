import { PaywallView } from '@/components/PaywallView';
import { finish } from '@/lib/onboarding';

/** The last onboarding step. Either way, the app opens; the free version keeps the Urge button and one habit. */
export default function OnboardingPaywall() {
  return <PaywallView onDone={finish} freeLabel="Not now, use the free version" />;
}
