/** Guides collection helpers: ordering, categories and related articles. */
import { getCollection, type CollectionEntry } from 'astro:content';
import { GUIDE_CATEGORIES } from '../content.config';
import { allRoutes, guidePath } from './seo/routes';
import type { RelatedLink } from '../components/content/RelatedLinks.astro';

export type Guide = CollectionEntry<'guides'>;
export type GuideCategory = keyof typeof GUIDE_CATEGORIES;
export const CATEGORY_IDS = Object.keys(GUIDE_CATEGORIES) as GuideCategory[];
export const GUIDES_PER_PAGE = 9;

export const categoryPath = (c: GuideCategory) => `/guides/category/${c}/`;
export const categoryLabel = (c: GuideCategory) => GUIDE_CATEGORIES[c];

/** All guides, most recently updated first (ties: by title). */
export async function getGuides(): Promise<Guide[]> {
  return (await getCollection('guides')).sort(
    (a, b) => b.data.updated.getTime() - a.data.updated.getTime() || a.data.h1.localeCompare(b.data.h1),
  );
}

/**
 * Related links for a guide: its explicit `related` paths first (any page on the site), then
 * other guides in the same category, then other guides – `count` in total.
 */
export async function relatedFor(entry: Guide, count = 6): Promise<RelatedLink[]> {
  const routes = await allRoutes();
  const byPath = new Map(routes.map((r) => [r.path, r]));
  const self = guidePath(entry);
  const out: RelatedLink[] = [];
  const seen = new Set<string>([self]);
  const push = (path: string, title: string, text: string) => {
    if (seen.has(path) || out.length >= count) return;
    seen.add(path);
    out.push({ href: path, title, text });
  };
  for (const p of entry.data.related) {
    const r = byPath.get(p);
    if (!r) throw new Error(`Guide "${entry.id}" lists unknown related page ${p}`);
    push(r.path, r.title, r.description);
  }
  const guides = await getGuides();
  for (const g of guides.filter((g) => g.data.category === entry.data.category))
    push(guidePath(g), g.data.h1, g.data.summary ?? g.data.description);
  for (const g of guides) push(guidePath(g), g.data.h1, g.data.summary ?? g.data.description);
  return out;
}

/** Rough reading time at 220 words per minute. */
export function readingMinutes(body: string | undefined): number {
  const words = (body ?? '')
    .replace(/<[^>]+>|[#*_`>|-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
