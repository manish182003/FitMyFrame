import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { allRoutes, guidePath, styleGuidePath } from '../lib/seo/routes';
import { site } from '../config/site';

/**
 * llms-full.txt: the full English text of every indexable page in one file, for AI answer engines.
 * Each section starts with the page title, URL, the one-paragraph answer and the Markdown body.
 * MDX component tags and imports are removed; facts and sources stay.
 */
const clean = (md = '') =>
  md
    .replace(/^import .*$/gm, '')
    .replace(/<[A-Z][^>]*\/>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

export const GET: APIRoute = async () => {
  const routes = await allRoutes();
  const titleOf = new Map(routes.map((r) => [r.path, r.title]));
  const PAGE_PATH = new Map(routes.map((r) => [r.path.replace(/^\/|\/$/g, '') || 'home', r.path]));
  type E = {
    path: string;
    title: string;
    answer?: string;
    body?: string;
    sources?: { title: string; url: string }[];
  };
  const items: E[] = [];
  for (const p of await getCollection('pages')) {
    const path = PAGE_PATH.get(p.id);
    if (path && !p.data.noindex)
      items.push({ path, title: p.data.h1, answer: p.data.answer, body: p.body, sources: p.data.sources });
  }
  for (const s of await getCollection('faceShapes'))
    items.push({
      path: `/face-shapes/${s.data.shape}/`,
      title: s.data.h1,
      answer: s.data.answer,
      body: s.body,
      sources: s.data.sources,
    });
  for (const b of await getCollection('bestGlasses'))
    items.push({
      path: `/best-glasses-for-${b.data.shape}-face/`,
      title: b.data.h1,
      answer: b.data.answer,
      body:
        b.data.styles.map((x) => `- ${x.style}: ${x.why} Size: ${x.size}`).join('\n') +
        '\n\n' +
        (b.body ?? ''),
      sources: b.data.sources,
    });
  for (const g of await getCollection('styleGuides'))
    items.push({
      path: styleGuidePath(g),
      title: g.data.h1,
      answer: g.data.answer,
      body: g.body,
      sources: g.data.sources,
    });
  for (const g of await getCollection('guides'))
    items.push({
      path: guidePath(g),
      title: g.data.h1,
      answer: g.data.answer,
      body: g.body,
      sources: g.data.sources,
    });
  const order = (p: string) => {
    const i = routes.findIndex((r) => r.path === p);
    return i < 0 ? 999 : i;
  };
  items.sort((a, b) => order(a.path) - order(b.path));
  const out = [
    `# ${site.name} – full text`,
    '',
    `> ${site.description}`,
    '',
    'All camera tools run in the browser; images are never uploaded. Measurements are estimates, not medical advice. Index: ' +
      `${site.url}/llms.txt`,
    ...items.map((e) =>
      [
        '',
        '---',
        '',
        `## ${titleOf.get(e.path) ?? e.title}`,
        `URL: ${site.url}${e.path}`,
        '',
        e.answer ?? '',
        '',
        clean(e.body),
        e.sources?.length ? '\nSources:\n' + e.sources.map((s) => `- ${s.title}: ${s.url}`).join('\n') : '',
      ].join('\n'),
    ),
  ];
  return new Response(out.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
