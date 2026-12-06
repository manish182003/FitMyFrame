import type { APIRoute } from 'astro';
import { localizedRouteInfo } from '../../lib/seo/routes';
import { site } from '../../config/site';
import { PUBLISHED_LOCALES, LOCALE_META, type Locale } from '../../i18n/locales';
import { t } from '../../i18n';

type L = Exclude<Locale, 'en'>;

export function getStaticPaths() {
  return PUBLISHED_LOCALES.filter((l) => l !== 'en').map((lang) => ({ params: { lang } }));
}

/** llms.txt for one translated language: the same facts, localized page list. */
export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as L;
  const routes = await localizedRouteInfo(lang);
  const list = (kinds: string[]) =>
    routes
      .filter((r) => kinds.includes(r.kind))
      .map((r) => `- [${r.title}](${site.url}${r.path}): ${r.description}`)
      .join('\n');
  const body = `# ${site.name} (${LOCALE_META[lang].name})

> ${t('privacy.badge', lang)}

Language: ${LOCALE_META[lang].tag}. English version and full index: ${site.url}/llms.txt. Full text (English): ${site.url}/llms-full.txt.

## Tools
${list(['tool'])}

## Guides and data
${list(['guide', 'data'])}

## Policies
${list(['legal'])}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
