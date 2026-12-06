/** Printable-ruler labels in each language (built from the UI dictionary). */
import { RULER_LABELS, type RulerLabels } from '../lib/art/rulerSvg';
import { routePath } from './routes';
import { t, type UiKey } from './index';
import type { Locale } from './locales';

export function rulerLabels(lang: Locale): RulerLabels {
  if (lang === 'en') return RULER_LABELS;
  const out = {} as RulerLabels;
  for (const k of Object.keys(RULER_LABELS) as (keyof RulerLabels)[])
    out[k] = k === 'url' ? `fitmyframes.com${routePath('pd-ruler', lang)}` : t(`ru.svg.${k}` as UiKey, lang);
  return out;
}
