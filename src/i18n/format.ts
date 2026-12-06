/** Small locale-aware formatters shared by components. */
import { t } from './index';
import type { Locale } from './locales';

/** "6 months", "3 years" … in the page language. Ages up to 1 year are shown in months. */
export function ageLabel(ageYears: number, lang: Locale): string {
  if (ageYears <= 1) {
    const n = Math.round(ageYears * 12);
    return t(n === 1 ? 'fmt.month1' : 'fmt.months', lang, { n });
  }
  return t(ageYears === 1 ? 'fmt.year1' : 'fmt.years', lang, { n: ageYears });
}
