/**
 * i18n scaffolding. Phase 3 adds locales here and in astro.config.mjs (i18n.locales).
 * UI strings live in ./en.ts; translated files must export the same keys.
 */
import { en, type UiKey } from './en';

export const LOCALES = ['en'] as const; // Phase 3: 'es', 'pt', 'de', 'fr', 'ja'
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

const dictionaries: Record<Locale, Record<UiKey, string>> = { en };

export function t(
  key: UiKey,
  locale: Locale = DEFAULT_LOCALE,
  vars: Record<string, string | number> = {},
): string {
  let s = dictionaries[locale][key] ?? en[key];
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

/** Prefixes a path with the locale (default locale has no prefix). */
export function localizePath(path: string, locale: Locale = DEFAULT_LOCALE): string {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path.startsWith('/') ? '' : '/'}${path}`;
}
