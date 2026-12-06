// Lighthouse audit of the built site. Usage: npm run build && npm run lighthouse
// Serves dist/ with `astro preview`, audits key pages (mobile; home also desktop) and writes
// HTML + JSON reports and a summary table to docs/lighthouse/.
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const PORT = 4322;
const BASE = `http://localhost:${PORT}`;
const OUT = 'docs/lighthouse';
// 10 key pages, each in English and Spanish, mobile and desktop (40 runs).
const PAGES = [
  { path: '/', es: '/es/', name: 'home' },
  { path: '/face-shape-detector/', es: '/es/detector-forma-de-cara/', name: 'face-shape-detector' },
  { path: '/pd-meter/', es: '/es/medir-distancia-pupilar/', name: 'pd-meter' },
  { path: '/try-on/', es: '/es/probador-gafas-virtual/', name: 'try-on' },
  { path: '/glasses-size-calculator/', es: '/es/calculadora-talla-gafas/', name: 'size-calculator' },
  { path: '/frames/', es: '/es/monturas-a-tu-medida/', name: 'frames' },
  { path: '/average-pupillary-distance/', es: '/es/distancia-pupilar-media/', name: 'average-pd' },
  { path: '/face-shape-chart/', es: '/es/tabla-formas-de-cara/', name: 'face-shape-chart' },
  { path: '/face-shapes/oval/', es: '/es/forma-de-la-cara/ovalada/', name: 'face-shape-oval' },
  { path: '/best-glasses-for-round-face/', es: '/es/gafas-para-cara-redonda/', name: 'best-glasses-round' },
];

if (!fs.existsSync('dist/index.html')) {
  console.error('dist/ not found – run `npm run build` first.');
  process.exit(1);
}

async function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  try {
    const { chromium } = await import('playwright');
    return chromium.executablePath();
  } catch {
    return undefined; // let chrome-launcher find an installed Chrome
  }
}

async function waitFor(url, ms = 60_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Server did not start: ${url}`);
}

function stop(child) {
  if (!child.pid) return;
  try {
    if (process.platform === 'win32') execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' });
    else process.kill(-child.pid, 'SIGTERM');
  } catch {
    /* already gone */
  }
}

const server = spawn(`npx astro preview --port ${PORT}`, {
  shell: true,
  stdio: 'ignore',
  detached: process.platform !== 'win32',
});
let chrome;
try {
  await waitFor(`${BASE}/`);
  chrome = await chromeLauncher.launch({
    chromePath: await chromePath(),
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
  });
  fs.mkdirSync(OUT, { recursive: true });

  const runs = PAGES.flatMap((p) =>
    ['en', 'es'].flatMap((lang) =>
      ['mobile', 'desktop'].map((form) => ({ path: lang === 'en' ? p.path : p.es, name: `${p.name}-${lang}`, form })),
    ),
  );
  fs.mkdirSync(path.join(OUT, 'reports'), { recursive: true });
  const rows = [];
  for (const run of runs) {
    const flags = { port: chrome.port, output: ['html', 'json'], logLevel: 'error' };
    const result = await lighthouse(
      `${BASE}${run.path}`,
      flags,
      run.form === 'desktop' ? desktopConfig : undefined,
    );
    if (!result) throw new Error(`No result for ${run.path}`);
    const [html, json] = result.report;
    const file = `${run.name}-${run.form}`;
    fs.writeFileSync(path.join(OUT, 'reports', `${file}.html`), html);
    fs.writeFileSync(path.join(OUT, 'reports', `${file}.json`), json);
    const c = result.lhr.categories;
    const score = (k) => Math.round((c[k]?.score ?? 0) * 100);
    const a = result.lhr.audits;
    rows.push({
      page: run.path,
      form: run.form,
      perf: score('performance'),
      a11y: score('accessibility'),
      bp: score('best-practices'),
      seo: score('seo'),
      lcp: a['largest-contentful-paint']?.displayValue ?? '',
      cls: a['cumulative-layout-shift']?.displayValue ?? '',
      tbt: a['total-blocking-time']?.displayValue ?? '',
      file,
    });
    console.log(
      `${run.path} [${run.form}] perf ${score('performance')} a11y ${score('accessibility')} bp ${score('best-practices')} seo ${score('seo')}`,
    );
  }

  const date = new Date().toISOString().slice(0, 10);
  const md = [
    `# Lighthouse report – ${date}`,
    '',
    `Lighthouse ${JSON.parse(fs.readFileSync('node_modules/lighthouse/package.json', 'utf8')).version}, headless Chromium, local \`astro preview\` of the production build`,
    '(no CDN, no HTTP/2 or Brotli – live Cloudflare numbers should be equal or better). Mobile runs use',
    "Lighthouse's default throttling (slow 4G, 4× CPU); desktop runs use the desktop preset. Full HTML/JSON",
    'reports are written to `docs/lighthouse/reports/` (git-ignored); run `npm run build && npm run lighthouse` to regenerate.',
    'Targets: performance ≥ 95, accessibility ≥ 95, best practices 100, SEO 100.',
    '',
    'SEO scores on localhost can differ from production because canonical URLs point to https://fitmyframes.com.',
    '',
    '| Page | Form | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT | Report |',
    '| --- | --- | --: | --: | --: | --: | --: | --: | --: | --- |',
    ...rows.map(
      (r) =>
        `| \`${r.page}\` | ${r.form} | ${r.perf} | ${r.a11y} | ${r.bp} | ${r.seo} | ${r.lcp} | ${r.cls} | ${r.tbt} | ${r.file} |`,
    ),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'README.md'), md);
  console.log(`\nWrote ${OUT}/README.md`);
} finally {
  chrome?.kill();
  stop(server);
}
