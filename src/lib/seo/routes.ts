/** Every indexable page with its OG title – used by OG image generation and llms.txt. */
import { getCollection, type CollectionEntry } from 'astro:content';
import { GUIDE_CATEGORIES, SHAPE_IDS } from '../../content.config';
import { bestGlassesEntry, faceShapeEntry, pageEntry } from '../content';
import { localizedRoutes } from '../../i18n/routes';
import type { Locale } from '../../i18n/locales';

/** URL of a hairstyle or beard page. */
export const styleGuidePath = (e: CollectionEntry<'styleGuides'>): string =>
  `/${e.data.kind === 'hair' ? 'hairstyles' : 'beard-styles'}-for-${e.data.shape}-face/`;

/** URL of a guide/article entry. */
export const guidePath = (e: CollectionEntry<'guides'>): string => e.data.permalink ?? `/guides/${e.id}/`;

export interface RouteInfo {
  path: string;
  title: string;
  description: string;
  kind: 'tool' | 'guide' | 'style' | 'article' | 'hub' | 'data' | 'legal';
}

const PAGE_PATHS: Record<string, { path: string; kind: RouteInfo['kind'] }> = {
  home: { path: '/', kind: 'tool' },
  'face-shape-detector': { path: '/face-shape-detector/', kind: 'tool' },
  'pd-meter': { path: '/pd-meter/', kind: 'tool' },
  'pd-ruler': { path: '/pd-ruler/', kind: 'tool' },
  'glasses-size-calculator': { path: '/glasses-size-calculator/', kind: 'tool' },
  frames: { path: '/frames/', kind: 'tool' },
  'try-on': { path: '/try-on/', kind: 'tool' },
  'how-to-read-glasses-prescription': { path: '/how-to-read-glasses-prescription/', kind: 'tool' },
  'glasses-to-contacts-calculator': { path: '/glasses-to-contacts-calculator/', kind: 'tool' },
  'face-shape-chart': { path: '/face-shape-chart/', kind: 'guide' },
  'average-pupillary-distance': { path: '/average-pupillary-distance/', kind: 'data' },
  embed: { path: '/embed/', kind: 'hub' },
  'how-it-works': { path: '/how-it-works/', kind: 'legal' },
  about: { path: '/about/', kind: 'legal' },
  contact: { path: '/contact/', kind: 'legal' },
  privacy: { path: '/privacy/', kind: 'legal' },
  terms: { path: '/terms/', kind: 'legal' },
  'affiliate-disclosure': { path: '/affiliate-disclosure/', kind: 'legal' },
  'medical-disclaimer': { path: '/medical-disclaimer/', kind: 'legal' },
};

export async function allRoutes(): Promise<RouteInfo[]> {
  const pages = await getCollection('pages');
  const shapes = await getCollection('faceShapes');
  const out: RouteInfo[] = [];
  for (const p of pages) {
    const m = PAGE_PATHS[p.id];
    if (m) out.push({ path: m.path, title: p.data.h1, description: p.data.description, kind: m.kind });
  }
  for (const s of shapes.sort((a, b) => a.data.order - b.data.order))
    out.push({
      path: `/face-shapes/${s.data.shape}/`,
      title: s.data.h1,
      description: s.data.description,
      kind: 'guide',
    });
  const order = (shape: string) => SHAPE_IDS.indexOf(shape as (typeof SHAPE_IDS)[number]);
  for (const b of (await getCollection('bestGlasses')).sort(
    (a, b) => order(a.data.shape) - order(b.data.shape),
  ))
    out.push({
      path: `/best-glasses-for-${b.data.shape}-face/`,
      title: b.data.h1,
      description: b.data.description,
      kind: 'guide',
    });
  for (const g of (await getCollection('styleGuides')).sort(
    (a, b) => a.data.kind.localeCompare(b.data.kind) || order(a.data.shape) - order(b.data.shape),
  ))
    out.push({
      path: styleGuidePath(g),
      title: g.data.h1,
      description: g.data.description,
      kind: 'style',
    });
  for (const a of await getCollection('guides'))
    out.push({ path: guidePath(a), title: a.data.h1, description: a.data.description, kind: 'article' });
  out.push({
    path: '/guides/',
    title: 'Glasses guides',
    description: 'Sourced guides to glasses fit, PD, prescriptions and buying glasses online.',
    kind: 'hub',
  });
  for (const [id, label] of Object.entries(GUIDE_CATEGORIES))
    out.push({
      path: `/guides/category/${id}/`,
      title: `${label} guides`,
      description: 'Guides from FitMyFrames',
      kind: 'hub',
    });
  return out;
}

/** Translated pages of one language with their localized titles (for llms.txt and the 404 search). */
export async function localizedRouteInfo(lang: Exclude<Locale, 'en'>): Promise<RouteInfo[]> {
  const out: RouteInfo[] = [];
  for (const r of localizedRoutes().filter((x) => x.lang === lang)) {
    const id = String(r.id);
    const e = id.startsWith('face-shape:')
      ? await faceShapeEntry(id.slice(11), lang)
      : id.startsWith('best-glasses:')
        ? await bestGlassesEntry(id.slice(13), lang)
        : await pageEntry(id, lang);
    const kind: RouteInfo['kind'] = id.includes(':')
      ? 'guide'
      : (PAGE_PATHS[id]?.kind ?? (id === 'cookie-settings' ? 'legal' : 'tool'));
    out.push({ path: r.path, title: e.data.h1, description: e.data.description, kind });
  }
  return out;
}
