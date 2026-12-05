import type { APIRoute } from 'astro';
import { pdRulerSvg } from '../lib/art/rulerSvg';

export const GET: APIRoute = () =>
  new Response(pdRulerSvg(), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
