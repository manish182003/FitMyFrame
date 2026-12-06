/**
 * Browser-side translator. Reads the dictionary the page embeds in
 * <script type="application/json" id="fmf-i18n"> so scripts don't bundle every language.
 */
import type { UiKey, Vars } from './index';
import { DEFAULT_LOCALE, isLocale, type Locale } from './locales';

let dict: Record<string, string> | null = null;

function load(): Record<string, string> {
  if (dict) return dict;
  try {
    dict = JSON.parse(document.getElementById('fmf-i18n')?.textContent || '{}') as Record<string, string>;
  } catch {
    dict = {};
  }
  return dict;
}

export function t(key: UiKey, vars: Vars = {}): string {
  const s = load()[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Page language from <html data-lang>. */
export function pageLang(): Locale {
  const l = document.documentElement.dataset.lang;
  return isLocale(l) ? l : DEFAULT_LOCALE;
}
