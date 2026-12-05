/** RSS 2.0 feed of all guides (hand-built; no dependency). */
import type { APIRoute } from 'astro';
import { site } from '../../config/site';
import { getGuides, categoryLabel } from '../../lib/guides';
import { guidePath } from '../../lib/seo/routes';
import { absoluteUrl } from '../../lib/seo/meta';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async () => {
  const guides = await getGuides();
  const items = guides
    .map((g) => {
      const url = absoluteUrl(guidePath(g));
      return `    <item>
      <title>${esc(g.data.h1)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${esc(g.data.summary ?? g.data.description)}</description>
      <category>${esc(categoryLabel(g.data.category))}</category>
      <pubDate>${g.data.published.toUTCString()}</pubDate>
    </item>`;
    })
    .join('\n');
  const latest = guides.reduce((m, g) => Math.max(m, g.data.updated.getTime()), 0);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.name)} guides</title>
    <link>${absoluteUrl('/guides/')}</link>
    <atom:link href="${absoluteUrl('/guides/rss.xml')}" rel="self" type="application/rss+xml" />
    <description>${esc('Sourced guides to glasses fit, PD, prescriptions and buying glasses online.')}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date(latest || Date.parse(site.launched)).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
