/**
 * Localized URL map. Each translated page has an ASCII slug per language; English paths are
 * the site's original URLs. Pages that are not in this map (guides, hairstyle and beard
 * pages, about, contact…) are English-only, so the language switcher hides itself there.
 *
 * Changing a slug changes a public URL: add a redirect in public/_redirects when you do.
 */
import { SHAPES as SHAPE_IDS, type FaceShape } from '../lib/measure/faceShape';
import { DEFAULT_LOCALE, LOCALES, PUBLISHED_LOCALES, type Locale } from './locales';

export type ShapeId = FaceShape;

/** Static (non-shape) pages that exist in every language. */
export const PAGE_IDS = [
  'home',
  'face-shape-detector',
  'face-shape-chart',
  'pd-meter',
  'pd-ruler',
  'average-pupillary-distance',
  'glasses-size-calculator',
  'frames',
  'try-on',
  'privacy',
  'terms',
  'medical-disclaimer',
  'affiliate-disclosure',
  'cookie-settings',
] as const;
export type PageId = (typeof PAGE_IDS)[number];
/** A route id: a static page, a face-shape page or a best-glasses page. */
export type RouteId = PageId | `face-shape:${ShapeId}` | `best-glasses:${ShapeId}`;

type Slugs = Record<Locale, string>;

const PAGES: Record<PageId, Slugs> = {
  home: { en: '/', es: '/es/', pt: '/pt/', de: '/de/', fr: '/fr/', ja: '/ja/' },
  'face-shape-detector': {
    en: '/face-shape-detector/',
    es: '/es/detector-forma-de-cara/',
    pt: '/pt/detector-formato-de-rosto/',
    de: '/de/gesichtsform-bestimmen/',
    fr: '/fr/detecteur-forme-du-visage/',
    ja: '/ja/kaogata-shindan/',
  },
  'face-shape-chart': {
    en: '/face-shape-chart/',
    es: '/es/tabla-formas-de-cara/',
    pt: '/pt/tabela-formatos-de-rosto/',
    de: '/de/gesichtsformen-tabelle/',
    fr: '/fr/tableau-formes-du-visage/',
    ja: '/ja/kaogata-ichiran/',
  },
  'pd-meter': {
    en: '/pd-meter/',
    es: '/es/medir-distancia-pupilar/',
    pt: '/pt/medir-distancia-pupilar/',
    de: '/de/pupillendistanz-messen/',
    fr: '/fr/mesurer-ecart-pupillaire/',
    ja: '/ja/pd-sokutei/',
  },
  'pd-ruler': {
    en: '/pd-ruler/',
    es: '/es/regla-distancia-pupilar/',
    pt: '/pt/regua-distancia-pupilar/',
    de: '/de/pd-lineal/',
    fr: '/fr/regle-ecart-pupillaire/',
    ja: '/ja/pd-jogi/',
  },
  'average-pupillary-distance': {
    en: '/average-pupillary-distance/',
    es: '/es/distancia-pupilar-media/',
    pt: '/pt/distancia-pupilar-media/',
    de: '/de/durchschnittliche-pupillendistanz/',
    fr: '/fr/ecart-pupillaire-moyen/',
    ja: '/ja/pd-heikin/',
  },
  'glasses-size-calculator': {
    en: '/glasses-size-calculator/',
    es: '/es/calculadora-talla-gafas/',
    pt: '/pt/calculadora-tamanho-oculos/',
    de: '/de/brillengroesse-berechnen/',
    fr: '/fr/calculateur-taille-lunettes/',
    ja: '/ja/megane-size-keisan/',
  },
  frames: {
    en: '/frames/',
    es: '/es/monturas-a-tu-medida/',
    pt: '/pt/armacoes-no-seu-tamanho/',
    de: '/de/brillenfassungen-nach-groesse/',
    fr: '/fr/montures-a-votre-taille/',
    ja: '/ja/size-de-erabu-frame/',
  },
  'try-on': {
    en: '/try-on/',
    es: '/es/probador-gafas-virtual/',
    pt: '/pt/provador-de-oculos-virtual/',
    de: '/de/brillen-virtuell-anprobieren/',
    fr: '/fr/essayage-virtuel-lunettes/',
    ja: '/ja/megane-shichaku/',
  },
  privacy: {
    en: '/privacy/',
    es: '/es/privacidad/',
    pt: '/pt/privacidade/',
    de: '/de/datenschutz/',
    fr: '/fr/confidentialite/',
    ja: '/ja/privacy/',
  },
  terms: {
    en: '/terms/',
    es: '/es/terminos/',
    pt: '/pt/termos/',
    de: '/de/nutzungsbedingungen/',
    fr: '/fr/conditions-utilisation/',
    ja: '/ja/riyou-kiyaku/',
  },
  'medical-disclaimer': {
    en: '/medical-disclaimer/',
    es: '/es/aviso-medico/',
    pt: '/pt/aviso-medico/',
    de: '/de/medizinischer-hinweis/',
    fr: '/fr/avertissement-medical/',
    ja: '/ja/iryou-menseki/',
  },
  'affiliate-disclosure': {
    en: '/affiliate-disclosure/',
    es: '/es/divulgacion-afiliados/',
    pt: '/pt/divulgacao-de-afiliados/',
    de: '/de/affiliate-hinweis/',
    fr: '/fr/divulgation-affiliation/',
    ja: '/ja/affiliate/',
  },
  'cookie-settings': {
    en: '/cookie-settings/',
    es: '/es/configuracion-cookies/',
    pt: '/pt/configuracoes-de-cookies/',
    de: '/de/cookie-einstellungen/',
    fr: '/fr/parametres-cookies/',
    ja: '/ja/cookie-settei/',
  },
};

/** Face-shape slug per language (ASCII; Japanese uses romaji). */
export const SHAPE_SLUGS: Record<Locale, Record<ShapeId, string>> = {
  en: {
    oval: 'oval',
    round: 'round',
    square: 'square',
    oblong: 'oblong',
    heart: 'heart',
    diamond: 'diamond',
    triangle: 'triangle',
  },
  es: {
    oval: 'ovalada',
    round: 'redonda',
    square: 'cuadrada',
    oblong: 'alargada',
    heart: 'corazon',
    diamond: 'diamante',
    triangle: 'triangular',
  },
  pt: {
    oval: 'oval',
    round: 'redondo',
    square: 'quadrado',
    oblong: 'alongado',
    heart: 'coracao',
    diamond: 'diamante',
    triangle: 'triangular',
  },
  de: {
    oval: 'oval',
    round: 'rund',
    square: 'eckig',
    oblong: 'laenglich',
    heart: 'herzfoermig',
    diamond: 'rautenfoermig',
    triangle: 'dreieckig',
  },
  fr: {
    oval: 'ovale',
    round: 'rond',
    square: 'carre',
    oblong: 'allonge',
    heart: 'coeur',
    diamond: 'diamant',
    triangle: 'triangle',
  },
  ja: {
    oval: 'tamagogata',
    round: 'marugao',
    square: 'base-gata',
    oblong: 'omonaga',
    heart: 'gyaku-sankaku',
    diamond: 'hishigata',
    triangle: 'sankaku',
  },
};

/** German adjective forms for "Brille für ein ___ Gesicht" slugs. */
const DE_BEST: Record<ShapeId, string> = {
  oval: 'ovales',
  round: 'rundes',
  square: 'eckiges',
  oblong: 'laengliches',
  heart: 'herzfoermiges',
  diamond: 'rautenfoermiges',
  triangle: 'dreieckiges',
};

function shapePath(shape: ShapeId, lang: Locale): string {
  const s = SHAPE_SLUGS[lang][shape];
  switch (lang) {
    case 'en':
      return `/face-shapes/${s}/`;
    case 'es':
      return `/es/forma-de-la-cara/${s}/`;
    case 'pt':
      return `/pt/formato-de-rosto/${s}/`;
    case 'de':
      return `/de/gesichtsform/${s}/`;
    case 'fr':
      return `/fr/forme-du-visage/${s}/`;
    case 'ja':
      return `/ja/kaogata/${s}/`;
  }
}

function bestPath(shape: ShapeId, lang: Locale): string {
  const s = SHAPE_SLUGS[lang][shape];
  switch (lang) {
    case 'en':
      return `/best-glasses-for-${s}-face/`;
    case 'es':
      return `/es/gafas-para-cara-${s}/`;
    case 'pt':
      return `/pt/oculos-para-rosto-${s}/`;
    case 'de':
      return `/de/brille-fuer-${DE_BEST[shape]}-gesicht/`;
    case 'fr':
      return `/fr/lunettes-visage-${s}/`;
    case 'ja':
      return `/ja/megane-${s}/`;
  }
}

/** Every route id. */
export const ROUTE_IDS: RouteId[] = [
  ...PAGE_IDS,
  ...SHAPE_IDS.map((s) => `face-shape:${s}` as const),
  ...SHAPE_IDS.map((s) => `best-glasses:${s}` as const),
];

/** URL of a route in a language. */
export function routePath(id: RouteId, lang: Locale = DEFAULT_LOCALE): string {
  if (id.startsWith('face-shape:')) return shapePath(id.slice(11) as ShapeId, lang);
  if (id.startsWith('best-glasses:')) return bestPath(id.slice(13) as ShapeId, lang);
  return PAGES[id as PageId][lang];
}

const BY_PATH = new Map<string, { id: RouteId; lang: Locale }>();
for (const id of ROUTE_IDS) for (const lang of LOCALES) BY_PATH.set(routePath(id, lang), { id, lang });

/** Finds the route and language a path belongs to (null for English-only pages). */
export function routeForPath(path: string): { id: RouteId; lang: Locale } | null {
  const clean = path.split(/[?#]/)[0]!;
  return BY_PATH.get(clean.endsWith('/') ? clean : `${clean}/`) ?? null;
}

/** All published language versions of a page, or only English for English-only pages. */
export function alternatesFor(path: string): { lang: Locale; path: string }[] {
  const r = routeForPath(path);
  if (!r) return [{ lang: DEFAULT_LOCALE, path }];
  return PUBLISHED_LOCALES.map((lang) => ({ lang, path: routePath(r.id, lang) }));
}

/**
 * Localizes an internal English link: translated pages map to their version in `lang`; anything
 * else (English-only pages, anchors, assets) is returned unchanged. Query strings and hashes are kept.
 */
export function localizeHref(href: string, lang: Locale): string {
  if (lang === DEFAULT_LOCALE || !href.startsWith('/')) return href;
  const m = /^([^?#]*)(.*)$/.exec(href)!;
  const r = routeForPath(m[1]!);
  return r ? routePath(r.id, lang) + m[2] : href;
}

/** Published localized routes (everything except English), for getStaticPaths. */
export function localizedRoutes(): { id: RouteId; lang: Exclude<Locale, 'en'>; path: string }[] {
  const out: { id: RouteId; lang: Exclude<Locale, 'en'>; path: string }[] = [];
  for (const lang of PUBLISHED_LOCALES) {
    if (lang === 'en') continue;
    for (const id of ROUTE_IDS) out.push({ id, lang, path: routePath(id, lang) });
  }
  return out;
}
