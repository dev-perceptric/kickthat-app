import { currentLanguage, locale } from './index';

/** Costs are saved in dollars. This is only for the "about" numbers people see, never for a real price. */
const DONG_PER_DOLLAR = 25_000;
/** Nobody reads the last three digits of a dong amount. */
const DONG_STEP = 1000;

/** "$1,200", or "1.250.000 ₫" in Vietnamese. */
export const money = (dollars: number): string =>
  currentLanguage() === 'vi'
    ? `${(Math.round((dollars * DONG_PER_DOLLAR) / DONG_STEP) * DONG_STEP).toLocaleString(locale())} ₫`
    : `$${Math.round(dollars).toLocaleString(locale())}`;

/** What someone typed as a price, in dollars. Dots and commas split thousands in dong. */
export const dollarsFrom = (typed: string): number =>
  currentLanguage() === 'vi' ? Number(typed.replace(/\D/g, '')) / DONG_PER_DOLLAR : Number(typed.replace(/[^0-9.]/g, ''));

/** A saved price, ready to edit. */
export const typedFrom = (dollars: number): string => String(currentLanguage() === 'vi' ? Math.round(dollars * DONG_PER_DOLLAR) : dollars);
