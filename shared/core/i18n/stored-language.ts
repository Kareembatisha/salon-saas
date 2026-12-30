import { readPreference } from '@shared/utils/preference';

export type Language = 'ar' | 'en';
export const LANGUAGE_KEY = 'sp-lang';

/** Arabic is the default. */
export const readStoredLanguage = (): Language => (readPreference(LANGUAGE_KEY) === 'en' ? 'en' : 'ar');
