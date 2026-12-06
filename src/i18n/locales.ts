/**
 * Supported languages. English is the default and has no URL prefix; every other language
 * lives under /{code}/. Add a language here, in astro.config.mjs (i18n.locales), as a
 * dictionary src/i18n/{code}.json and in the route map (src/i18n/routes.ts).
 */
export const LOCALES = ['en', 'es', 'pt', 'de', 'fr', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export interface LocaleMeta {
  /** BCP 47 tag for <html lang>, hreflang and JSON-LD inLanguage. */
  tag: string;
  /** Open Graph locale. */
  og: string;
  /** Language name written in that language (for the switcher). */
  name: string;
  /** Intl locale for numbers and dates. */
  intl: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { tag: 'en', og: 'en_US', name: 'English', intl: 'en-US' },
  es: { tag: 'es', og: 'es_ES', name: 'Español', intl: 'es-ES' },
  pt: { tag: 'pt-BR', og: 'pt_BR', name: 'Português (Brasil)', intl: 'pt-BR' },
  de: { tag: 'de', og: 'de_DE', name: 'Deutsch', intl: 'de-DE' },
  fr: { tag: 'fr', og: 'fr_FR', name: 'Français', intl: 'fr-FR' },
  ja: { tag: 'ja', og: 'ja_JP', name: '日本語', intl: 'ja-JP' },
};

/**
 * Languages that are built, listed in the switcher, hreflang and sitemaps. A language joins this
 * list once its dictionary (src/i18n/{code}.json) and its content (src/content/i18n/{pages,face-shapes,best-glasses}/{code}/) are
 * complete. The others keep their slugs in the route map so they can be switched on later.
 */
export const PUBLISHED_LOCALES: readonly Locale[] = ['en', 'es'];
export const isPublished = (l: Locale): boolean => PUBLISHED_LOCALES.includes(l);

export const isLocale = (x: unknown): x is Locale => LOCALES.includes(x as Locale);

/** Formats a date the way readers of that language expect (e.g. 5. Dezember 2026, 2026年12月5日). */
export const formatDate = (d: Date, lang: Locale): string =>
  d.toLocaleDateString(LOCALE_META[lang].intl, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
