/**
 * UI strings. English lives in ./en.json and defines the keys; every other language file must
 * have the same keys (tests/unit/i18n.test.ts checks this). Long-form copy lives in content
 * collections (src/content/i18n/{kind}/{lang}/), not here.
 */
import en from './en.json';
import es from './es.json';
import pt from './pt.json';
import de from './de.json';
import fr from './fr.json';
import ja from './ja.json';
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from './locales';

export {
  LOCALES,
  PUBLISHED_LOCALES,
  DEFAULT_LOCALE,
  LOCALE_META,
  formatDate,
  isLocale,
  isPublished,
  type Locale,
} from './locales';
export type UiKey = keyof typeof en;
export type Vars = Record<string, string | number>;

const dictionaries: Record<Locale, Partial<Record<UiKey, string>>> = { en, es, pt, de, fr, ja };

export const fill = (s: string, vars: Vars = {}): string =>
  s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

export function t(key: UiKey, locale: Locale = DEFAULT_LOCALE, vars: Vars = {}): string {
  return fill(dictionaries[locale][key] ?? en[key], vars);
}

/** Bound translator for one language: `const T = useT(lang); T('nav.pd')`. */
export const useT =
  (locale: Locale) =>
  (key: UiKey, vars: Vars = {}): string =>
    t(key, locale, vars);

/** The page's language from Astro's i18n routing (English when there is no prefix). */
export function getLang(astro: { currentLocale?: string | undefined }): Locale {
  return isLocale(astro.currentLocale) ? astro.currentLocale : DEFAULT_LOCALE;
}

/** Keys the browser scripts need; they are embedded in each page as JSON (see BaseLayout). */
const CLIENT_PREFIXES = ['cam.', 'guide.', 'c.', 'shape.', 'style.'];
export function clientDict(locale: Locale): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of Object.keys(en) as UiKey[])
    if (CLIENT_PREFIXES.some((p) => k.startsWith(p))) out[k] = t(k, locale);
  return out;
}

/** @deprecated Use routes.ts localizeHref. Kept for callers that only need a prefix. */
export function localizePath(path: string, locale: Locale = DEFAULT_LOCALE): string {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path.startsWith('/') ? '' : '/'}${path}`;
}
void LOCALES;
