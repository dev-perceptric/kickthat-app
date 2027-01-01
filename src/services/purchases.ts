import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Linking, Platform } from 'react-native';
import Purchases, { INTRO_ELIGIBILITY_STATUS, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

import { locale } from '@/i18n';
import { showAlert } from '@/i18n/alert';
import { cancelTrialReminder, scheduleTrialReminder, syncReminders } from '@/services/notifications';
import { actions, getState } from '@/store/app';

/**
 * Subscriptions through RevenueCat. Setup is in the README: an entitlement called "plus" and a
 * current offering with an annual and a monthly package. Without a key, a development build unlocks
 * Plus for testing, and a release build says purchases are not ready. It never gives Plus away.
 */
const API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY;
const ENTITLEMENT = 'plus';
const ready = Platform.OS === 'ios' && Boolean(API_KEY);

export type PlanId = 'yearly' | 'monthly';
export type Plan = { title: string; price: string; detail: string; trial: boolean };

/** Shown until the store answers. Keep these equal to App Store Connect. */
const FALLBACK: Record<PlanId, Plan> = {
  yearly: { title: 'Yearly', price: '$49.99/yr', detail: 'About $0.96 a week', trial: true },
  monthly: { title: 'Monthly', price: '$12.99/mo', detail: 'No free trial', trial: false },
};

/** Must match the free trial on the yearly product in App Store Connect. */
export const TRIAL_DAYS = 7;

const isPlus = (info: CustomerInfo): boolean => Boolean(info.entitlements.active[ENTITLEMENT]);

/** Saves who has Plus, and keeps the trial reminder in step with the real trial. */
const apply = (info: CustomerInfo): void => {
  const plus = isPlus(info);
  if (plus !== getState().plus) {
    actions.setPlus(plus);
    syncReminders();
  }
  const entitlement = info.entitlements.active[ENTITLEMENT];
  if (!entitlement || entitlement.periodType !== 'TRIAL' || !entitlement.willRenew) cancelTrialReminder();
};

/** Call once when the app opens. */
export const startPurchases = (): void => {
  if (!ready || !API_KEY) return;
  Purchases.configure({ apiKey: API_KEY });
  Purchases.addCustomerInfoUpdateListener(apply);
  Purchases.getCustomerInfo().then(apply, () => undefined);
};

const findPackage = async (plan: PlanId): Promise<PurchasesPackage | null> => {
  const { current } = await Purchases.getOfferings();
  return (plan === 'yearly' ? current?.annual : current?.monthly) ?? null;
};

/** Plans with the store's own prices, and a trial only when this Apple ID can still have one. */
export const usePlans = (): Record<PlanId, Plan> => {
  const [plans, setPlans] = useState(FALLBACK);
  useEffect(() => {
    if (!ready) return;
    const load = async () => {
      const [yearly, monthly] = await Promise.all([findPackage('yearly'), findPackage('monthly')]);
      if (!yearly || !monthly) return;
      const id = yearly.product.identifier;
      const eligibility = await Purchases.checkTrialOrIntroductoryPriceEligibility([id]);
      const trial = eligibility[id]?.status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE;
      const perWeek = yearly.product.pricePerWeekString;
      setPlans({
        yearly: { title: 'Yearly', price: `${yearly.product.priceString}/yr`, detail: perWeek ? `About ${perWeek} a week` : 'Billed once a year', trial },
        monthly: { title: 'Monthly', price: `${monthly.product.priceString}/mo`, detail: 'No free trial', trial: false },
      });
    };
    load().catch(() => undefined);
  }, []);
  return plans;
};

const remindBeforeCharge = async (info: CustomerInfo): Promise<void> => {
  const entitlement = info.entitlements.active[ENTITLEMENT];
  if (entitlement?.periodType !== 'TRIAL' || !entitlement.expirationDate) return;
  const ends = new Date(entitlement.expirationDate);
  if (await scheduleTrialReminder(ends)) return;
  showAlert(
    'Your trial has started',
    `Notifications are off, so we can't remind you. Your trial ends ${ends.toLocaleDateString(locale(), { month: 'long', day: 'numeric' })}. You can cancel anytime from the Me tab.`,
  );
};

export const buy = async (plan: PlanId): Promise<boolean> => {
  if (!ready) {
    if (__DEV__) {
      actions.setPlus(true);
      return true;
    }
    showAlert('Not ready yet', "Purchases aren't open yet. You can keep using the free version.");
    return false;
  }
  try {
    const item = await findPackage(plan);
    if (!item) throw new Error('This plan is missing from the store.');
    const { customerInfo } = await Purchases.purchasePackage(item);
    apply(customerInfo);
    if (!isPlus(customerInfo)) return false;
    await remindBeforeCharge(customerInfo).catch(() => undefined);
    return true;
  } catch (error) {
    const cancelled = typeof error === 'object' && error !== null && 'userCancelled' in error && Boolean(error.userCancelled);
    if (!cancelled) showAlert("That didn't go through", 'Please check your connection and try again. If you were charged, tap Restore.');
    return false;
  }
};

/** True when a past purchase was found. */
export const restorePurchases = async (): Promise<boolean> => {
  if (!ready) {
    showAlert('Not ready yet', "Purchases aren't open yet, so there's nothing to restore.");
    return false;
  }
  try {
    const info = await Purchases.restorePurchases();
    apply(info);
    const found = isPlus(info);
    showAlert('Restore purchases', found ? 'Welcome back. KickThat Plus is on.' : 'No past purchases were found for this Apple ID.');
    return found;
  } catch {
    showAlert("We couldn't check", 'Please check your connection and try again.');
    return false;
  }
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
