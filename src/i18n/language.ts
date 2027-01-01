export const LANGUAGES = ['en', 'vi'] as const;
export type Language = (typeof LANGUAGES)[number];
/** `auto` follows the phone. */
export type LanguageChoice = Language | 'auto';
