/** JSON-LD builders (schema.org). Everything is emitted in one @graph per page. */
import { site } from '../../config/site';
import { absoluteUrl } from './meta';

export type JsonLd = Record<string, unknown>;

const ORG_ID = `${site.url}/#organization`;
const SITE_ID = `${site.url}/#website`;

export function organization(): JsonLd {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.name,
    url: `${site.url}/`,
    logo: { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png'), width: 512, height: 512 },
    email: site.email,
    ...(site.sameAs.length ? { sameAs: site.sameAs } : {}),
  };
}

export function website(): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    name: site.name,
    url: `${site.url}/`,
    description: site.description,
    inLanguage: ['en', 'es', 'pt-BR', 'de', 'fr', 'ja'],
    publisher: { '@id': ORG_ID },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbList(items: Crumb[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export function webApplication(opts: {
  name: string;
  path: string;
  description: string;
  category?: string;
  /** BCP 47 tag of the page language. */
  inLanguage?: string;
}): JsonLd {
  return {
    '@type': 'WebApplication',
    name: opts.name,
    url: absoluteUrl(opts.path),
    description: opts.description,
    applicationCategory: opts.category ?? 'HealthApplication',
    operatingSystem: 'Any (modern web browser)',
    browserRequirements: 'Requires JavaScript and, for camera tools, a webcam or phone camera.',
    isAccessibleForFree: true,
    inLanguage: opts.inLanguage ?? 'en',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@id': ORG_ID },
  };
}

export interface Faq {
  q: string;
  a: string;
}

export function faqPage(faq: Faq[]): JsonLd {
  return {
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export interface HowToStep {
  name: string;
  text: string;
}

export function howTo(opts: {
  name: string;
  description: string;
  steps: HowToStep[];
  tools?: string[];
  totalTime?: string;
}): JsonLd {
  return {
    '@type': 'HowTo',
    name: opts.name,
    description: opts.description,
    ...(opts.totalTime ? { totalTime: opts.totalTime } : {}),
    ...(opts.tools?.length ? { tool: opts.tools.map((t) => ({ '@type': 'HowToTool', name: t })) } : {}),
    step: opts.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.name, text: s.text })),
  };
}

export function reviewer(): JsonLd | null {
  if (!site.reviewer.name) return null;
  return {
    '@type': 'Person',
    name: site.reviewer.name,
    ...(site.reviewer.credentials ? { honorificSuffix: site.reviewer.credentials } : {}),
    ...(site.reviewer.url ? { url: site.reviewer.url } : {}),
  };
}

export function article(opts: {
  headline: string;
  description: string;
  path: string;
  image: string;
  datePublished: string;
  dateModified: string;
  inLanguage?: string;
}): JsonLd[] {
  const inLanguage = opts.inLanguage ?? 'en';
  const url = absoluteUrl(opts.path);
  const rev = reviewer();
  return [
    {
      '@type': 'Article',
      headline: opts.headline,
      description: opts.description,
      mainEntityOfPage: url,
      image: absoluteUrl(opts.image),
      datePublished: opts.datePublished,
      dateModified: opts.dateModified,
      inLanguage,
      author: { '@type': 'Organization', name: site.author.name, url: absoluteUrl(site.author.url) },
      publisher: { '@id': ORG_ID },
    },
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: opts.headline,
      inLanguage,
      isPartOf: { '@id': SITE_ID },
      lastReviewed: opts.dateModified,
      ...(rev ? { reviewedBy: rev } : {}),
    },
  ];
}

export function graph(nodes: (JsonLd | null | undefined)[]): string {
  const clean = nodes.filter(Boolean);
  // Escape "<" so content can never close the script tag.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': clean }).replace(/</g, '\\u003c');
}
