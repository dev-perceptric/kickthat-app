import * as WebBrowser from 'expo-web-browser';
import { Alert, Linking, Platform } from 'react-native';

import { actions } from '@/store/app';

/**
 * Subscriptions run on this phone only until RevenueCat and App Store Connect products are set up.
 * Swap these functions for RevenueCat calls; the screens only use this file.
 */
export type PlanId = 'yearly' | 'monthly';

export const PLANS: Record<PlanId, { title: string; price: string; detail: string; trial: boolean }> = {
  yearly: { title: 'Yearly', price: '$49.99/yr', detail: '3 days free, then about $0.96 a week', trial: true },
  monthly: { title: 'Monthly', price: '$12.99/mo', detail: 'No free trial', trial: false },
};

export const TRIAL_DAYS = 3;

export const buy = async (_plan: PlanId): Promise<boolean> => {
  actions.startPlus();
  return true;
};

export const restorePurchases = async (): Promise<void> => {
  Alert.alert('Restore purchases', 'No past purchases were found for this Apple ID.');
};

/** Apple's own page for cancelling, so cancelling never takes a support email. */
export const manageSubscription = (): void => {
  const url = Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions';
  Linking.openURL(url);
};

export const LINKS = {
  terms: 'https://kickthat.app/terms',
  privacy: 'https://kickthat.app/privacy',
  support: 'https://kickthat.app/support',
} as const;

export const openLink = (url: string): void => {
  WebBrowser.openBrowserAsync(url);
};
