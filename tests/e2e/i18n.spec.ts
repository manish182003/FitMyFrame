import { expect, test } from '@playwright/test';
import routes from './i18n-routes.json' with { type: 'json' };

// Smoke test for every translated page: loads, right <html lang>, one H1, hreflang back to
// English, no console errors, and the language switcher keeps the same page.
const SITE = 'https://fitmyframes.com';
const ES = routes as Record<string, string>;

for (const [en, es] of Object.entries(ES)) {
  test(`es ${es}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const res = await page.goto(es);
    expect(res?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel=alternate][hreflang=en]')).toHaveAttribute('href', SITE + en);
    await expect(page.locator('link[rel=alternate][hreflang=x-default]')).toHaveAttribute('href', SITE + en);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', SITE + es);
    expect(errors.filter((e) => !/camera|getUserMedia|favicon/i.test(e))).toEqual([]);
  });
}

test('language switcher keeps the same page', async ({ page }) => {
  await page.goto('/pd-meter/');
  await page.locator('[data-lang-button]').click();
  await page.locator('#lang-menu a[hreflang=es]').click();
  await expect(page).toHaveURL(/\/es\/medir-distancia-pupilar\/$/);
  await expect(page.locator('h1')).toContainText('distancia pupilar');
});

test('Spanish tool UI is translated', async ({ page }) => {
  await page.goto('/es/calculadora-talla-gafas/');
  await expect(page.locator('main')).not.toContainText('Lens width');
  await page.goto('/es/');
  await expect(page.locator('main')).toContainText('Funciona en tu dispositivo');
});

test('404 search finds pages and speaks Spanish under /es/', async ({ page }) => {
  const res = await page.goto('/es/no-existe/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('No encontramos esa página');
  await page.locator('[data-nf-q]').fill('distancia pupilar');
  await expect(page.locator('[data-nf-results] a').first()).toBeVisible();
});

test('English-only guides are marked in Spanish navigation', async ({ page }) => {
  await page.goto('/es/');
  const enLinks = page.locator('header a[hreflang=en]');
  expect(await enLinks.count()).toBeGreaterThan(0);
});
