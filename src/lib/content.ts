import { getEntry, type CollectionEntry } from 'astro:content';

/** Loads a `pages` entry or fails the build loudly. */
export async function pageEntry(id: string): Promise<CollectionEntry<'pages'>> {
  const e = await getEntry('pages', id);
  if (!e) throw new Error(`Missing content entry: src/content/pages/${id}.md`);
  return e;
}
