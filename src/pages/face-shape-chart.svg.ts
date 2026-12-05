import type { APIRoute } from 'astro';
import { faceShapeChartSvg } from '../lib/art/chartSvg';

export const GET: APIRoute = () =>
  new Response(faceShapeChartSvg(), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
