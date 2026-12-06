// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

import mdx from '@astrojs/mdx';
import { alternatesFor } from './src/i18n/routes.ts';
import { PUBLISHED_LOCALES as LOCALES, LOCALE_META } from './src/i18n/locales.ts';

const SITE = 'https://fitmyframes.com';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  output: 'static',
  // Astro's floating dev toolbar (dev server only) overlaps the cookie banner and tool buttons.
  devToolbar: { enabled: false },
  // Set once: every URL ends with "/" (Cloudflare Pages serves /page/ from page/index.html).
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Astro 7 defaults to 'jsx' whitespace handling, which removes spaces between inline
  // elements in prose. Keep HTML whitespace rules.
  compressHTML: true,
  // No code blocks on this site; Shiki's inline styles conflict with the CSP.
  markdown: { syntaxHighlight: false },
  i18n: {
    defaultLocale: 'en',
    locales: [...LOCALES],
    routing: { prefixDefaultLocale: false },
  },
  // Content-Security-Policy as a per-page <meta>, with hashes for Astro's scripts/styles.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com",
        "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
        "font-src 'self'",
        "media-src 'self' blob:",
        "worker-src 'self' blob:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        // Ads (off; see README "Enabling ads"). When src/config/ads.ts is switched on, add the
        // provider's domains here and to scriptDirective.resources, e.g. for AdSense:
        //   script: https://pagead2.googlesyndication.com https://*.adtrafficquality.google
        //   frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com
        //   img-src/connect-src: https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google
      ],
      scriptDirective: {
        // 'wasm-unsafe-eval' is required by the MediaPipe WebAssembly runtime.
        resources: ["'self'", "'wasm-unsafe-eval'", 'https://www.googletagmanager.com'],
      },
      styleDirective: {
        resources: [
          { resource: "'self'", kind: 'element' },
          // Inline style attributes (progress bars, card-size box) – no script execution risk.
          { resource: "'unsafe-inline'", kind: 'attribute' },
        ],
      },
    },
  },
  image: {
    // Whitelist remote hosts for affiliate feed images here (see docs/frames-feed.md).
    domains: [],
    remotePatterns: [],
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Geist',
      cssVariable: '--font-geist',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./node_modules/@fontsource/geist-sans/files/geist-sans-latin-400-normal.woff2'],
            weight: 400,
            style: 'normal',
          },
          {
            src: ['./node_modules/@fontsource/geist-sans/files/geist-sans-latin-500-normal.woff2'],
            weight: 500,
            style: 'normal',
          },
          {
            src: ['./node_modules/@fontsource/geist-sans/files/geist-sans-latin-600-normal.woff2'],
            weight: 600,
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          {
            src: ['./node_modules/@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2'],
            weight: 400,
            style: 'normal',
          },
          {
            src: ['./node_modules/@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff2'],
            weight: 500,
            style: 'normal',
          },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/(go|500|404|og|pins)\//.test(page) && !page.includes('/embed/pd-meter/'),
      // hreflang alternates for translated pages (slugs differ per language, so we map them).
      serialize(item) {
        const path = new URL(item.url).pathname;
        const alts = alternatesFor(path);
        if (alts.length > 1)
          item.links = [
            ...alts.map((a) => ({ url: SITE + a.path, lang: LOCALE_META[a.lang].tag })),
            { url: SITE + (alts.find((a) => a.lang === 'en')?.path ?? path), lang: 'x-default' },
          ];
        return item;
      },
      // One sitemap file per language, listed in /sitemap-index.xml.
      chunks: Object.fromEntries(
        LOCALES.map((lang) => [
          lang,
          (item) => {
            const m = /^\/([a-z]{2})\//.exec(new URL(item.url).pathname);
            const itemLang =
              m && /** @type {readonly string[]} */ (LOCALES).includes(m[1] ?? '') ? m[1] : 'en';
            return itemLang === lang ? item : undefined;
          },
        ]),
      ),
    }),
    mdx(),
  ],
});
