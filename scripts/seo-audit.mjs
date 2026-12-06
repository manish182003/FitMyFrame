// Static SEO/GEO audit of the built site (run `npm run build` first): node scripts/seo-audit.mjs
// Reads every HTML file in dist/ and checks titles, descriptions, H1, canonical, html lang,
// hreflang reciprocity, JSON-LD, alt text, internal links (broken, redirects, in/out counts),
// orphan pages, sitemap coverage, answer-first + table/list, and rel on outbound links.
// Prints a summary and writes docs/seo-audit-data.json. Exit code 1 if any error is found.
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';
const SITE = 'https://fitmyframes.com';
const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.html')) files.push(p);
  }
})(DIST);

const urlOf = (file) => {
  const r = '/' + relative(DIST, file).split(sep).join('/');
  return r.endsWith('/index.html') ? r.slice(0, -10) : r;
};
const attr = (tag, name) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
const decode = (s = '') =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
const text = (h) =>
  decode(
    h
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );

const pages = new Map();
for (const f of files) {
  const html = readFileSync(f, 'utf8');
  const url = urlOf(f);
  const head = html.slice(0, html.indexOf('</head>'));
  const metas = [...head.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0]);
  const links = [...head.matchAll(/<link\b[^>]*>/g)].map((m) => m[0]);
  const meta = (n) => metas.find((m) => attr(m, 'name') === n || attr(m, 'property') === n);
  const mainHtml = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1] ?? '';
  const body = html.slice(html.indexOf('<body'));
  pages.set(url, {
    url,
    file: f,
    lang: /<html[^>]*\blang="([^"]+)"/.exec(html)?.[1],
    title: decode(/<title>([^<]*)<\/title>/.exec(head)?.[1] ?? ''),
    description: decode(attr(meta('description') ?? '', 'content') ?? ''),
    robots: attr(meta('robots') ?? '', 'content') ?? '',
    ogLocale: attr(meta('og:locale') ?? '', 'content'),
    canonical: attr(links.find((l) => attr(l, 'rel') === 'canonical') ?? '', 'href'),
    hreflang: links
      .filter((l) => attr(l, 'rel') === 'alternate' && attr(l, 'hreflang'))
      .map((l) => ({ lang: attr(l, 'hreflang'), href: attr(l, 'href') })),
    h1: [...body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => text(m[1])),
    jsonld: [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(
      (m) => m[1],
    ),
    imgsNoAlt: [...body.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]).filter((t) => !/\balt="/.test(t)).length,
    anchors: [...body.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]),
    mainAnchors: [...mainHtml.matchAll(/<a\b[^>]*>/g)].map((m) => attr(m[0], 'href')).filter(Boolean),
    hasTableOrList: /<(table|ul|ol)\b/.test(mainHtml),
    firstP: text(
      /<p\b[^>]*>([\s\S]*?)<\/p>/.exec(mainHtml.replace(/<p class="eyebrow[\s\S]*?<\/p>/, ''))?.[1] ?? '',
    ),
  });
}

const errors = [];
const warnings = [];
const err = (u, m) => errors.push(`${u}: ${m}`);
const warn = (u, m) => warnings.push(`${u}: ${m}`);
const isIndexable = (p) =>
  !/noindex/.test(p.robots) && !['/404.html', '/500.html'].includes(p.url) && !/^\/(404|500)\/$/.test(p.url);
const exists = (path) => {
  const clean = decodeURIComponent(path.split(/[?#]/)[0]);
  if (clean.endsWith('/')) return existsSync(join(DIST, clean, 'index.html'));
  return existsSync(join(DIST, clean));
};

// Per-page checks
const titles = new Map();
const descs = new Map();
const inbound = new Map();
const inboundMain = new Map();
for (const p of pages.values()) {
  const idx = isIndexable(p);
  if (!p.title) err(p.url, 'missing <title>');
  if (!p.lang) err(p.url, 'missing html lang');
  if (!idx) continue;
  (titles.get(p.title) ?? titles.set(p.title, []).get(p.title)).push(p.url);
  (descs.get(p.description) ?? descs.set(p.description, []).get(p.description)).push(p.url);
  if (!p.description) err(p.url, 'missing meta description');
  if (p.h1.length !== 1) err(p.url, `${p.h1.length} H1 elements`);
  if (p.canonical !== SITE + p.url) err(p.url, `canonical ${p.canonical} ≠ ${SITE + p.url}`);
  if (!p.ogLocale) err(p.url, 'missing og:locale');
  if (p.imgsNoAlt) err(p.url, `${p.imgsNoAlt} <img> without alt`);
  // hreflang: self-reference, x-default, reciprocity
  if (p.hreflang.length) {
    if (!p.hreflang.some((h) => h.href === SITE + p.url))
      err(p.url, 'hreflang set does not include the page itself');
    if (!p.hreflang.some((h) => h.lang === 'x-default')) err(p.url, 'hreflang without x-default');
    for (const h of p.hreflang) {
      const other = pages.get(h.href.replace(SITE, ''));
      if (!other) err(p.url, `hreflang ${h.lang} → missing page ${h.href}`);
      else if (h.lang !== 'x-default' && !other.hreflang.some((o) => o.href === SITE + p.url))
        err(p.url, `hreflang ${h.lang} → ${h.href} does not link back`);
      else if (h.lang !== 'x-default' && other.lang !== h.lang)
        err(p.url, `hreflang ${h.lang} but ${h.href} has lang=${other.lang}`);
    }
  }
  // JSON-LD
  for (const j of p.jsonld) {
    try {
      const data = JSON.parse(j);
      const nodes = Array.isArray(data) ? data : (data['@graph'] ?? [data]);
      for (const n of nodes) {
        if (!n['@type']) err(p.url, 'JSON-LD node without @type');
        if (n.inLanguage && typeof n.inLanguage === 'string' && n.inLanguage !== p.lang)
          err(p.url, `JSON-LD ${n['@type']} inLanguage ${n.inLanguage} ≠ ${p.lang}`);
      }
      if (!Array.isArray(data) && !data['@context']) err(p.url, 'JSON-LD without @context');
    } catch (e) {
      err(p.url, `invalid JSON-LD: ${e.message}`);
    }
  }
  if (!p.jsonld.length) warn(p.url, 'no JSON-LD');
  if (!p.hasTableOrList) warn(p.url, 'no table or list in <main>');
  if (p.firstP.length < 60)
    warn(p.url, `first paragraph is short (“${p.firstP.slice(0, 60)}”) – check the answer comes first`);
}
for (const [t, urls] of titles) if (urls.length > 1) err(urls.join(', '), `duplicate title “${t}”`);
for (const [d, urls] of descs) if (d && urls.length > 1) err(urls.join(', '), `duplicate description`);

// Links
for (const p of pages.values()) {
  const outs = new Set();
  for (const a of p.anchors) {
    const href = decode(attr(a, 'href') ?? '');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
    if (/^https?:\/\//.test(href) && !href.startsWith(SITE)) {
      const rel = attr(a, 'rel') ?? '';
      if (attr(a, 'target') === '_blank' && !/noopener/.test(rel))
        err(p.url, `target=_blank without noopener: ${href}`);
      continue;
    }
    const path = href.startsWith(SITE) ? href.slice(SITE.length) || '/' : href;
    if (!path.startsWith('/')) continue;
    if (path.startsWith('/go/')) {
      const rel = attr(a, 'rel') ?? '';
      if (!/sponsored/.test(rel) || !/nofollow/.test(rel))
        err(p.url, `affiliate link without rel="sponsored nofollow": ${path}`);
      continue;
    }
    const clean = path.split(/[?#]/)[0];
    if (!exists(clean)) err(p.url, `broken internal link ${href}`);
    else if (!clean.endsWith('/') && !/\.[a-z0-9]+$/i.test(clean))
      warn(p.url, `link without trailing slash (redirect): ${href}`);
    if (clean.endsWith('/') && clean !== p.url) outs.add(clean);
  }
  p.outCount = outs.size;
  for (const o of outs) inbound.set(o, (inbound.get(o) ?? 0) + 1);
  const mainOuts = new Set(
    p.mainAnchors
      .map((h) => decode(h).split(/[?#]/)[0])
      .filter((h) => h.startsWith('/') && h !== p.url && !h.startsWith('/go/')),
  );
  p.mainOutCount = mainOuts.size;
  for (const o of mainOuts) inboundMain.set(o, (inboundMain.get(o) ?? 0) + 1);
}
for (const p of pages.values()) {
  if (!isIndexable(p)) continue;
  p.inCount = inbound.get(p.url) ?? 0;
  p.mainInCount = inboundMain.get(p.url) ?? 0;
  // Paginated hub pages (/guides/2/) are reached through prev/next links by design.
  const paged = /\/\d+\/$/.test(p.url);
  if (p.inCount === 0) err(p.url, 'orphan page (no internal links point to it)');
  else if (p.inCount < 3 && !paged) err(p.url, `only ${p.inCount} pages link here (< 3)`);
  if (p.outCount < 3) err(p.url, `links to only ${p.outCount} other pages (< 3)`);
  if (p.mainInCount < 3)
    warn(p.url, `only ${p.mainInCount} in-content links point here (nav/footer excluded)`);
  if (p.mainOutCount < 3) warn(p.url, `only ${p.mainOutCount} in-content links out (nav/footer excluded)`);
}

// Sitemaps
const sitemapUrls = new Set();
for (const f of readdirSync(DIST).filter((f) => /^sitemap-.*\.xml$/.test(f) && f !== 'sitemap-index.xml')) {
  const xml = readFileSync(join(DIST, f), 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.add(m[1].replace(SITE, ''));
}
const index = readFileSync(join(DIST, 'sitemap-index.xml'), 'utf8');
for (const m of index.matchAll(/<loc>([^<]+)<\/loc>/g))
  if (!existsSync(join(DIST, m[1].replace(SITE + '/', ''))))
    err('sitemap-index.xml', `lists missing ${m[1]}`);
for (const u of sitemapUrls) {
  const p = pages.get(u);
  if (!p) err('sitemap', `URL without a page: ${u}`);
  else if (!isIndexable(p)) err('sitemap', `noindex page in sitemap: ${u}`);
}
for (const p of pages.values())
  if (isIndexable(p) && !sitemapUrls.has(p.url) && !/^\/(embed|pins|og)\//.test(p.url))
    err(p.url, 'indexable page missing from sitemap');

// Report
const indexable = [...pages.values()].filter(isIndexable);
const byLang = {};
for (const p of indexable) byLang[p.lang] = (byLang[p.lang] ?? 0) + 1;
const summary = {
  generated: new Date().toISOString(),
  htmlFiles: pages.size,
  indexable: indexable.length,
  byLang,
  sitemapUrls: sitemapUrls.size,
  errors,
  warnings,
  links: indexable
    .map((p) => ({
      url: p.url,
      in: p.inCount,
      out: p.outCount,
      inContent: p.mainInCount,
      outContent: p.mainOutCount,
    }))
    .sort((a, b) => a.in - b.in),
};
writeFileSync('docs/seo-audit-data.json', JSON.stringify(summary, null, 2) + '\n');
console.log(
  `HTML files: ${pages.size}  indexable: ${indexable.length}  by language: ${JSON.stringify(byLang)}  sitemap URLs: ${sitemapUrls.size}`,
);
console.log(`Errors: ${errors.length}`);
for (const e of errors.slice(0, 80)) console.log('  ✗ ' + e);
console.log(`Warnings: ${warnings.length}`);
for (const w of warnings.slice(0, 60)) console.log('  ! ' + w);
const minIn = Math.min(...summary.links.map((l) => l.in));
const minOut = Math.min(...summary.links.map((l) => l.out));
console.log(
  `Internal links: min in ${minIn}, min out ${minOut} (all links); details in docs/seo-audit-data.json`,
);
process.exitCode = errors.length ? 1 : 0;
