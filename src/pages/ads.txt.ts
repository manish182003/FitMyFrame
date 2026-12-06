/** /ads.txt generated from src/config/ads.ts – an empty file while ads are disabled. */
import type { APIRoute } from 'astro';
import { adsTxtLines } from '../config/ads';

export const GET: APIRoute = () => {
  const lines = adsTxtLines();
  return new Response(lines.length ? `${lines.join('\n')}\n` : '', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
