import type { APIRoute } from 'astro';
import { allRoutes } from '../lib/seo/routes';
import { site } from '../config/site';
import { PUBLISHED_LOCALES, LOCALE_META } from '../i18n/locales';

export const GET: APIRoute = async () => {
  const routes = await allRoutes();
  const section = (kind: string) =>
    routes
      .filter((r) => r.kind === kind)
      .map((r) => `- [${r.title}](${site.url}${r.path}): ${r.description}`)
      .join('\n');
  const body = `# ${site.name}

> ${site.description}

${site.name} is a free, independent website with camera tools that run entirely in the visitor's browser (MediaPipe Face Landmarker, on-device). Photos and camera frames are never uploaded or stored. Results are estimates, not medical advice; people with strong prescriptions, progressives or prism should be measured by an optician. Shop links may be affiliate links and are disclosed.

Key facts we publish (with sources on each page):
- Average adult pupillary distance is about 63 mm (typical range 50–70 mm, Cleveland Clinic). ANSUR II (2012): women 61.7 mm, men 64.0 mm.
- Our PD meter uses the iris (about 11.7 mm across, Rüfer et al. 2005) or a bank card (85.60 mm, ISO/IEC 7810) as the scale, takes the median of 24–30 good frames and corrects for eye convergence.
- Face shape is classified into 7 shapes (oval, round, square, oblong, heart, diamond, triangle) from measured ratios; the detector shows the top shape, runner-up and the ratios.

## Tools
${section('tool')}

## Guides
${section('guide')}

## Articles
${section('article')}

## Hairstyles and beards by face shape
${section('style')}

## Data
${section('data')}

## About and policies
${section('legal')}

## Other languages and full text
- Full text of every page (English): ${site.url}/llms-full.txt
${PUBLISHED_LOCALES.filter((l) => l !== 'en')
  .map((l) => `- ${LOCALE_META[l].name}: ${site.url}/${l}/llms.txt`)
  .join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
