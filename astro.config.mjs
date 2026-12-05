// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

const SITE = 'https://fitmyframes.com';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  output: 'static',
  // Set once: every URL ends with "/" (Cloudflare Pages serves /page/ from page/index.html).
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Astro 7 defaults to 'jsx' whitespace handling, which removes spaces between inline
  // elements in prose. Keep HTML whitespace rules.
  compressHTML: true,
  i18n: {
    defaultLocale: 'en',
    locales: ['en'], // Phase 3: add 'es', 'pt', 'de', 'fr', 'ja'
    routing: { prefixDefaultLocale: false },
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
          { src: ['./node_modules/@fontsource/geist-sans/files/geist-sans-latin-400-normal.woff2'], weight: 400, style: 'normal' },
          { src: ['./node_modules/@fontsource/geist-sans/files/geist-sans-latin-500-normal.woff2'], weight: 500, style: 'normal' },
          { src: ['./node_modules/@fontsource/geist-sans/files/geist-sans-latin-600-normal.woff2'], weight: 600, style: 'normal' },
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
          { src: ['./node_modules/@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2'], weight: 400, style: 'normal' },
          { src: ['./node_modules/@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff2'], weight: 500, style: 'normal' },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/(go|500|404)\//.test(page) && !page.includes('/og/'),
    }),
  ],
});
