// Full-site audit against a running preview: npm run build && npx astro preview --port 4323, then
// node scripts/audit-site.mjs. Checks every sitemap page at phone and desktop widths for sideways
// scrolling, images without alt, empty links, tap targets under 24 px, console errors, the mobile
// menu, and every internal link.
import { chromium, devices } from 'playwright';
const BASE = 'http://localhost:4323';
const xml = await (await fetch(BASE + '/sitemap-0.xml')).text();
const paths = [...xml.matchAll(/<loc>https:\/\/fitmyframes\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
paths.push('/404/');
const browser = await chromium.launch();
const issues = [];
const links = new Set();
for (const [name, opts] of [
  ['mobile', devices['iPhone 13']],
  ['desktop', { viewport: { width: 1280, height: 800 } }],
]) {
  const ctx = await browser.newContext(opts);
  for (const p of paths) {
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(BASE + p, { waitUntil: 'networkidle' });
    const r = await page.evaluate(() => {
      const doc = document.documentElement;
      const wide = [...document.querySelectorAll('body *')]
        .filter((el) => {
          const b = el.getBoundingClientRect();
          return (
            b.width > 0 &&
            b.right > doc.clientWidth + 1 &&
            getComputedStyle(el).position !== 'fixed' &&
            !el.closest('.overflow-x-auto,[class*="overflow-x"]')
          );
        })
        .slice(0, 3)
        .map((el) => el.tagName + '.' + String(el.className).slice(0, 60));
      return {
        overflow: doc.scrollWidth > doc.clientWidth + 1 ? doc.scrollWidth - doc.clientWidth : 0,
        wide,
        noAlt: [...document.querySelectorAll('img:not([alt])')].map((i) => i.src),
        emptyLinks: [...document.querySelectorAll('a')]
          .filter(
            (a) =>
              !a.textContent.trim() &&
              !a.getAttribute('aria-label') &&
              !a.querySelector('img[alt]:not([alt=""])'),
          )
          .map((a) => a.href),
        hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
        smallTargets: [...document.querySelectorAll('a,button,input,select')]
          .filter((el) => {
            const b = el.getBoundingClientRect();
            return (
              b.width > 1 &&
              b.height > 1 &&
              !el.closest('label') &&
              !el.matches('.sr-only') &&
              (b.height < 24 || b.width < 24) &&
              getComputedStyle(el).display !== 'inline' &&
              !el.closest('.prose,p,li,dd,figcaption')
            );
          })
          .slice(0, 3)
          .map(
            (el) =>
              el.tagName + ':' + (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30),
          ),
      };
    });
    r.hrefs
      .filter((h) => h && h.startsWith('/') && !h.startsWith('//'))
      .forEach((h) => links.add(h.split('#')[0]));
    if (r.overflow) issues.push(`${name} ${p}: horizontal overflow ${r.overflow}px ${r.wide.join(' | ')}`);
    if (r.noAlt.length) issues.push(`${name} ${p}: img without alt ${r.noAlt}`);
    if (r.emptyLinks.length) issues.push(`${name} ${p}: empty links ${r.emptyLinks}`);
    if (r.smallTargets.length) issues.push(`${name} ${p}: small targets ${r.smallTargets}`);
    if (errs.length) issues.push(`${name} ${p}: console ${errs.join(' | ').slice(0, 200)}`);
    await page.close();
  }
  if (name === 'mobile') {
    const page = await ctx.newPage();
    await page.goto(BASE + '/pd-meter/');
    await page.click('[data-menu-button]');
    const vis = await page.isVisible('#mobile-menu');
    await page.screenshot({ path: 'test-results/mobile-menu.png' });
    await page.keyboard.press('Escape');
    const hid = await page.isHidden('#mobile-menu');
    if (!vis || !hid) issues.push(`mobile menu open=${vis} closedOnEsc=${hid}`);
    await page.close();
  }
  await ctx.close();
}
for (const l of links) {
  const res = await fetch(BASE + l.replace(/\?.*$/, ''));
  if (res.status !== 200) issues.push(`broken link ${l} -> ${res.status}`);
}
await browser.close();
console.log(`${paths.length} pages, ${links.size} internal links checked`);
console.log(issues.length ? issues.join('\n') : 'NO ISSUES');
