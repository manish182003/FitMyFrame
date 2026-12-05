/** Build-time Open Graph images (1200×630) for every page. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { allRoutes } from '../../lib/seo/routes';
import { ogImageFor } from '../../lib/seo/meta';
import { renderOg } from '../../lib/seo/og';

export const getStaticPaths = (async () => {
  const routes = await allRoutes();
  const extra = [
    { path: '/404/', title: 'Page not found', description: '' },
    { path: '/500/', title: 'Something went wrong', description: '' },
  ];
  return [...routes, ...extra].map((r) => ({
    params: {
      slug: ogImageFor(r.path)
        .replace(/^\/og\//, '')
        .replace(/\.png$/, ''),
    },
    props: { title: r.title, subtitle: 'description' in r ? r.description : '' },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOg(String(props.title), String(props.subtitle ?? ''));
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
