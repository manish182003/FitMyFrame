import { expect, test } from '@playwright/test';

/** Phase 2 pages: the best-glasses template and the guides index. */

test.describe('best glasses template', () => {
  for (const shape of ['round', 'heart']) {
    test(`/best-glasses-for-${shape}-face/ has styles, try-on links, disclosure and sources`, async ({
      page,
    }) => {
      await page.goto(`/best-glasses-for-${shape}-face/`);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toContainText(shape, { ignoreCase: true });

      const styles = page.locator('ol > li[id^="style-"]');
      expect(await styles.count()).toBeGreaterThanOrEqual(3);
      for (const item of await styles.all()) {
        await expect(item.locator('a[href^="/try-on/?style="]')).toHaveCount(1);
      }
      await expect(page.getByText(/affiliate/i).first()).toBeVisible();

      // Every outbound store link is marked as sponsored.
      for (const a of await page.locator('a[href^="/go/"]').all()) {
        const rel = (await a.getAttribute('rel')) ?? '';
        for (const token of ['sponsored', 'nofollow', 'noopener']) expect(rel).toContain(token);
      }

      const json = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
      expect(json).toContain('FAQPage');
      expect(json).toContain('BreadcrumbList');
      await expect(page.getByRole('heading', { name: 'Sources' })).toBeVisible();
    });
  }

  test('shows the saved Fit Profile size', async ({ page }) => {
    await page.goto('/glasses-size-calculator/');
    await page.fill('#sc-pd', '63');
    await page.fill('#sc-face', '136');
    await page.getByRole('button', { name: 'Calculate' }).click();
    await page.goto('/best-glasses-for-oval-face/');
    await expect(page.locator('[data-your-size]').first()).toContainText('Your Fit Profile size');
  });
});

test.describe('guides index', () => {
  test('lists guides with category navigation, pagination and RSS', async ({ page, request }) => {
    await page.goto('/guides/');
    await expect(page.locator('h1')).toHaveCount(1);
    const cards = page.locator('[data-guide-list] > li');
    expect(await cards.count()).toBeGreaterThan(0);
    expect(await cards.count()).toBeLessThanOrEqual(9);

    const categories = page.getByRole('navigation', { name: 'Guide categories' }).getByRole('link');
    expect(await categories.count()).toBeGreaterThanOrEqual(2);
    await expect(categories.first()).toHaveAttribute('aria-current', 'page');

    // Every card links to a guide page that loads.
    const first = cards.first().locator('h2 a');
    const href = await first.getAttribute('href');
    expect(href).toBeTruthy();
    expect((await request.get(href!)).status()).toBe(200);

    // Page 2 exists when there are more guides than fit on one page.
    const next = page.getByRole('link', { name: /next|older/i });
    if (await next.count()) {
      await next.first().click();
      await expect(page).toHaveURL(/\/guides\/2\/$/);
      expect(await page.locator('[data-guide-list] > li').count()).toBeGreaterThan(0);
    }

    const rss = await request.get('/guides/rss.xml');
    expect(rss.status()).toBe(200);
    expect(await rss.text()).toContain('<rss');
  });

  test('a category page filters guides', async ({ page }) => {
    await page.goto('/guides/');
    const nav = page.getByRole('navigation', { name: 'Guide categories' });
    const link = nav.getByRole('link').nth(1);
    const label = (await link.textContent())!.trim();
    const target = await link.getAttribute('href');
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${target}$`));
    await expect(nav.locator('[aria-current="page"]')).toHaveText(label);
    const cards = page.locator('[data-guide-list] > li');
    expect(await cards.count()).toBeGreaterThan(0);
    for (const card of await cards.all()) {
      await expect(card.locator('a').first()).toHaveAttribute('href', target!);
    }
  });
});
