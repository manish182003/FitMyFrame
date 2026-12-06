import { expect, test } from '@playwright/test';
import { gaEnabled } from './privacy';

test.describe('consent banner', () => {
  test('shows on first visit, Reject is stored and Cookie settings reopens it', async ({ page }) => {
    await page.goto('/about/');
    const banner = page.locator('[data-consent]');
    await expect(banner).toBeVisible();
    await expect(banner.getByRole('button', { name: 'Reject' })).toBeVisible();
    await expect(banner.getByRole('button', { name: 'Accept' })).toBeVisible();

    await banner.getByRole('button', { name: 'Reject' }).click();
    await expect(banner).toBeHidden();
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('fmf.consent') ?? 'null'));
    expect(await stored()).toEqual({ analytics: 'denied', ads: 'denied' });

    await page.reload();
    await expect(banner).toBeHidden();

    await page.locator('[data-cookie-settings]').first().click();
    await expect(banner).toBeVisible();
    await banner.getByRole('button', { name: 'Accept' }).click();
    expect(await stored()).toEqual({ analytics: 'granted', ads: 'granted' });
  });

  test('cookie settings page saves analytics and ads separately', async ({ page }) => {
    await page.goto('/cookie-settings/');
    const form = page.locator('[data-consent-settings]');
    await form.locator('input[name=analytics]').check();
    await form.locator('input[name=ads]').uncheck();
    await form.locator('button[type=submit]').click();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('fmf.consent') ?? 'null'))).toEqual({
      analytics: 'granted',
      ads: 'denied',
    });
  });

  test('no Google script loads without a GA ID', async ({ page }) => {
    test.skip(await gaEnabled(), 'this build has a GA4 measurement ID');
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(requests.some((u) => u.includes('googletagmanager.com'))).toBe(false);
  });
});

test.describe('affiliate links', () => {
  test('store links are sponsored, nofollow, noopener and disclosed', async ({ page }) => {
    await page.goto('/frames/');
    const links = page.locator('a[data-affiliate-link]');
    expect(await links.count()).toBeGreaterThan(0);
    for (const a of await links.all()) {
      const rel = (await a.getAttribute('rel')) ?? '';
      for (const token of ['sponsored', 'nofollow', 'noopener']) expect(rel.split(/\s+/)).toContain(token);
      const href = (await a.getAttribute('href')) ?? '';
      if ((await a.getAttribute('data-store')) === 'amazon')
        // Amazon forbids redirects that hide the destination: direct link with our tag.
        expect(href).toMatch(
          /^https:\/\/www\.amazon\.com\/(s\?k=[^&]+&|dp\/[A-Z0-9]{10}\?)tag=fitmyframes-20$/,
        );
      else expect(href).toMatch(/^\/go\/[a-z0-9-]+\/[a-z0-9-]+\/$/);
    }
    await expect(page.locator('[data-affiliate-disclosure]').first()).toBeVisible();
    await expect(
      page.getByText('As an Amazon Associate I earn from qualifying purchases.').first(),
    ).toBeVisible();
    await expect(page.getByText('Sample listing').first()).toBeVisible();
  });

  test('/go/ redirect pages are noindex and link out with sponsored rel', async ({ page }) => {
    await page.goto('/frames/');
    const href = await page.locator('a[data-affiliate-link][href^="/go/"]').first().getAttribute('href');
    // Read the redirect page without following the meta refresh.
    const res = await page.request.get(href!);
    const html = await res.text();
    expect(html).toContain('noindex');
    expect(html).toMatch(/http-equiv="refresh"/);
    expect(html).toMatch(/rel="sponsored nofollow noopener"/);
    expect(html).toContain('utm_source=fitmyframes');
  });

  test('face shape guides carry the disclosure next to shop links', async ({ page }) => {
    await page.goto('/face-shapes/round/');
    await expect(page.locator('[data-affiliate-disclosure]').first()).toBeVisible();
  });
});

test.describe('frames finder', () => {
  test('filtering by face shape updates the count', async ({ page }) => {
    await page.goto('/frames/');
    const count = page.locator('[data-finder-count]');
    const before = await count.textContent();
    await page.locator('#f-face').selectOption('round');
    await expect(count).not.toHaveText(before ?? '');
    await expect(count).toContainText('frames match');
  });
});
