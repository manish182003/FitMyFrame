import { getEntry, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/locales';

export type PageEntry = CollectionEntry<'pages'> | CollectionEntry<'pagesI18n'>;
export type FaceShapeEntry = CollectionEntry<'faceShapes'> | CollectionEntry<'faceShapesI18n'>;
export type BestGlassesEntry = CollectionEntry<'bestGlasses'> | CollectionEntry<'bestGlassesI18n'>;

/** Loads a `pages` entry (or its translation) or fails the build loudly. */
export async function pageEntry(id: string, lang: Locale = 'en'): Promise<PageEntry> {
  const e = lang === 'en' ? await getEntry('pages', id) : await getEntry('pagesI18n', `${lang}/${id}`);
  if (!e)
    throw new Error(
      `Missing content entry: ${lang === 'en' ? `src/content/pages/${id}.md` : `src/content/i18n/pages/${lang}/${id}.md`}`,
    );
  return e;
}

export async function faceShapeEntry(shape: string, lang: Locale = 'en'): Promise<FaceShapeEntry> {
  const e =
    lang === 'en'
      ? await getEntry('faceShapes', shape)
      : await getEntry('faceShapesI18n', `${lang}/${shape}`);
  if (!e) throw new Error(`Missing face-shape entry ${lang}/${shape}`);
  return e;
}

export async function bestGlassesEntry(shape: string, lang: Locale = 'en'): Promise<BestGlassesEntry> {
  const e =
    lang === 'en'
      ? await getEntry('bestGlasses', shape)
      : await getEntry('bestGlassesI18n', `${lang}/${shape}`);
  if (!e) throw new Error(`Missing best-glasses entry ${lang}/${shape}`);
  return e;
}
