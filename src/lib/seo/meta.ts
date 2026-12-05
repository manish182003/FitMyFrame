import { site } from '../../config/site';

/** Normalises a site path to the one trailing-slash policy (`trailingSlash: 'always'`). */
export function normalizePath(path: string): string {
  let p = path.split('#')[0]!.split('?')[0]!;
  if (!p.startsWith('/')) p = `/${p}`;
  if (/\.[a-z0-9]+$/i.test(p)) return p; // files (e.g. /llms.txt) keep no slash
  return p.endsWith('/') ? p : `${p}/`;
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return new URL(normalizePath(path), site.url).toString();
}

export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 155;

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
}

/** Maps a page path to its generated OG image path (/og/<slug>.png). */
export function ogImageFor(path: string): string {
  const slug =
    normalizePath(path)
      .replace(/^\/|\/$/g, '')
      .replace(/\//g, '--') || 'home';
  return `/og/${slug}.png`;
}

/** Maps a page path to its 1000×1500 Pinterest image (/pins/<slug>.png). */
export function pinImageFor(path: string): string {
  return ogImageFor(path).replace(/^\/og\//, '/pins/');
}
