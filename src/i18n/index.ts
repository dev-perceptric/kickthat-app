import { getLocales } from 'expo-localization';

import { setDateLocale } from '@/lib/dates';
import { getState, subscribe, useApp } from '@/store/app';
import type { Language, LanguageChoice } from './language';
import { translate } from './translate';

const phoneLanguage = (): Language => (getLocales()[0]?.languageCode === 'vi' ? 'vi' : 'en');
const resolve = (choice: LanguageChoice): Language => (choice === 'auto' ? phoneLanguage() : choice);

export const currentLanguage = (): Language => resolve(getState().language);
export const useLanguage = (): Language => resolve(useApp((s) => s.language));

/**
 * Translates text that isn't drawn by `T`, such as alerts, reminders and read-aloud labels.
 * Everything is saved in English and translated when it's shown, so switching language changes old entries too.
 */
export const tr = (text: string): string => translate(text, currentLanguage());

/** For dates and numbers. */
export const locale = (): string => (currentLanguage() === 'vi' ? 'vi-VN' : 'en-US');

setDateLocale(locale());
subscribe(() => setDateLocale(locale()));
