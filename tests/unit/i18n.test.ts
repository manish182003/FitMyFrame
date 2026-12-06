import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/en.json';
import es from '../../src/i18n/es.json';
import pt from '../../src/i18n/pt.json';
import de from '../../src/i18n/de.json';
import fr from '../../src/i18n/fr.json';
import ja from '../../src/i18n/ja.json';
import {
  ROUTE_IDS,
  alternatesFor,
  localizeHref,
  routeForPath,
  routePath,
} from '../../src/i18n/routes';
import { LOCALES, PUBLISHED_LOCALES } from '../../src/i18n/locales';

const all: Record<string, Record<string, string>> = { es, pt, de, fr, ja };
// Only published languages must be complete; the others may still be empty.
const dicts = Object.fromEntries(Object.entries(all).filter(([l]) => PUBLISHED_LOCALES.includes(l as never)));
const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('dictionaries', () => {
  for (const [lang, d] of Object.entries(dicts)) {
    it(`${lang} has every English key, no extras, same placeholders`, () => {
      expect(Object.keys(d).filter((k) => !(k in en))).toEqual([]);
      expect(Object.keys(en).filter((k) => !(k in d))).toEqual([]);
      for (const [k, v] of Object.entries(en)) {
        expect(vars(d[k] ?? ''), `${lang}:${k}`).toEqual(vars(v));
        expect((d[k] ?? '').trim().length, `${lang}:${k} empty`).toBeGreaterThan(0);
      }
    });
  }
});

describe('localized routes', () => {
  it('every path is unique, ASCII and ends with a slash', () => {
    const all = ROUTE_IDS.flatMap((id) => LOCALES.map((l) => routePath(id, l)));
    expect(new Set(all).size).toBe(all.length);
    for (const p of all) expect(p).toMatch(/^\/[a-z0-9/-]*\/$|^\/$/);
  });
  it('round-trips paths to route ids', () => {
    for (const id of ROUTE_IDS)
      for (const l of LOCALES) expect(routeForPath(routePath(id, l))).toEqual({ id, lang: l });
  });
  it('builds hreflang sets only for translated pages', () => {
    expect(alternatesFor('/pd-meter/')).toHaveLength(PUBLISHED_LOCALES.length);
    expect(alternatesFor('/guides/')).toEqual([{ lang: 'en', path: '/guides/' }]);
  });
  it('localizes internal links and keeps queries', () => {
    expect(localizeHref('/frames/?shape=round', 'es')).toBe('/es/monturas-a-tu-medida/?shape=round');
    expect(localizeHref('/face-shapes/heart/', 'de')).toBe('/de/gesichtsform/herzfoermig/');
    expect(localizeHref('/guides/', 'fr')).toBe('/guides/');
    expect(localizeHref('/pd-meter/', 'en')).toBe('/pd-meter/');
  });
});
