import { expect, test } from '@playwright/test';

const SITE = 'https://fitmyframes.com';

const PAGES = [
  '/',
  '/face-shape-detector/',
  '/face-shape-chart/',
  '/pd-meter/',
  '/pd-ruler/',
  '/average-pupillary-distance/',
  '/glasses-size-calculator/',
  '/frames/',
  '/face-shapes/oval/',
  '/face-shapes/round/',
  '/face-shapes/square/',
  '/face-shapes/oblong/',
  '/face-shapes/heart/',
  '/face-shapes/diamond/',
  '/face-shapes/triangle/',
  '/about/',
  '/contact/',
  '/privacy/',
  '/terms/',
  '/affiliate-disclosure/',
  '/medical-disclaimer/',
  '/how-it-works/',
  '/try-on/',
  '/how-to-read-glasses-prescription/',
  '/glasses-to-contacts-calculator/',
  '/best-glasses-for-round-face/',
  '/hairstyles-for-square-face/',
  '/beard-styles-for-oval-face/',
  '/guides/',
  '/guides/2/',
  '/guides/category/pd-prescription/',
  '/guides/how-to-tell-if-glasses-fit/',
  '/dual-pd-vs-single-pd/',
  '/how-to-measure-pd-at-home/',
  '/embed/',
];

test.describe('page basics', () => {
  for (const path of PAGES) {
    test(`${path} has one H1, canonical, meta and valid JSON-LD`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text());
      });
      page.on('pageerror', (e) => consoleErrors.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);

      await expect(page.locator('h1')).toHaveCount(1);

      const title = await page.title();
      expect(title.length).toBeGreaterThan(10);
      expect(title.length).toBeLessThanOrEqual(60);

      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length ?? 0).toBeGreaterThan(50);
      expect(description!.length).toBeLessThanOrEqual(155);

      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}${path}`);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);

      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.length).toBeGreaterThan(0);
      const types = new Set<string>();
      for (const raw of blocks) {
        const data = JSON.parse(raw) as Record<string, unknown>;
        const nodes = (data['@graph'] as Record<string, unknown>[] | undefined) ?? [data];
        for (const n of nodes) {
          const t = n['@type'];
          (Array.isArray(t) ? t : [t]).forEach((x) => types.add(String(x)));
        }
      }
      if (path !== '/') expect(types.has('BreadcrumbList')).toBe(true);

      // CSP violations and script errors surface as console errors.
      await page.waitForLoadState('networkidle');
      expect(consoleErrors).toEqual([]);
    });
  }

  test('tool pages state privacy and accuracy', async ({ page }) => {
    for (const path of ['/', '/face-shape-detector/', '/pd-meter/']) {
      await page.goto(path);
      await expect(page.getByText('Photos are never uploaded or stored.').first()).toBeVisible();
      await expect(page.getByText('Measurements are estimates, not a medical exam.')).toBeVisible();
    }
  });

  test('face shape and PD pages list sources and FAQ schema', async ({ page }) => {
    for (const path of ['/face-shapes/heart/', '/average-pupillary-distance/', '/pd-meter/']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: 'Sources' })).toBeVisible();
      const json = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
      expect(json).toContain('FAQPage');
    }
  });

  test('unknown URL returns the 404 page', async ({ page }) => {
    const res = await page.goto('/this-page-does-not-exist/');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('robots, sitemap and llms.txt are served', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('GPTBot');
    expect(robots).toContain('Sitemap: https://fitmyframes.com/sitemap-index.xml');
    expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
    const llms = await (await request.get('/llms.txt')).text();
    expect(llms).toContain('/pd-meter/');
  });
});
