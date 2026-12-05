import type { APIRoute } from 'astro';
import { renderOg } from '../lib/seo/og';
import { site } from '../config/site';

export const GET: APIRoute = async () =>
  new Response(await renderOg('Glasses that fit your face', site.description), {
    headers: { 'Content-Type': 'image/png' },
  });
