/** Localized true-size PD ruler download (English lives at /pd-ruler.svg). */
import type { APIRoute, GetStaticPaths } from 'astro';
import { pdRulerSvg } from '../lib/art/rulerSvg';
import { PUBLISHED_LOCALES, type Locale } from '../i18n/locales';
import { rulerLabels } from '../i18n/ruler';

export const getStaticPaths: GetStaticPaths = () =>
  PUBLISHED_LOCALES.filter((l) => l !== 'en').map((lang) => ({ params: { lang } }));

export const GET: APIRoute = ({ params }) =>
  new Response(pdRulerSvg({ labels: rulerLabels(params.lang as Locale) }), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
