import { expect, test } from '@playwright/test';

test.describe('glasses size calculator', () => {
  test('decodes 52-18-140 and recommends a size from face width + PD', async ({ page }) => {
    await page.goto('/glasses-size-calculator/');
    await page.fill('#sc-numbers', '52-18-140');
    await page.fill('#sc-pd', '63');
    await page.fill('#sc-face', '136');
    await page.getByRole('button', { name: 'Calculate' }).click();
    const out = page.locator('[data-sc-out]');
    await expect(out).toContainText('Your 52-18-140 frame');
    await expect(out.locator('[data-sc-size]')).toHaveText('Medium');
    await expect(out).toContainText('Recommended for a 136 mm face');
    // Saved to the Fit Profile for other tools.
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('fmf.fitProfile.v1') ?? '{}'));
    expect(saved.faceWidthMm).toBe(136);
    expect(saved.currentFrame).toMatchObject({ lens: 52, bridge: 18, temple: 140 });
  });

  test('rejects numbers that are not a frame size', async ({ page }) => {
    await page.goto('/glasses-size-calculator/');
    await page.fill('#sc-numbers', '5-1');
    await page.getByRole('button', { name: 'Calculate' }).click();
    await expect(page.locator('[data-sc-error]')).toContainText('don’t look like a frame size');
  });
});

test.describe('frames finder with a Fit Profile', () => {
  test('"Like my current glasses" keeps only frames near those numbers', async ({ page }) => {
    await page.goto('/glasses-size-calculator/');
    await page.fill('#sc-numbers', '52-18-140');
    await page.getByRole('button', { name: 'Calculate' }).click();
    await page.goto('/frames/');
    await page.locator('#f-fit').selectOption('current');
    await page.locator('#f-face').selectOption('');
    const visible = page.locator('[data-frame]:not([hidden])');
    expect(await visible.count()).toBeGreaterThan(0);
    for (const card of await visible.all()) {
      const lens = Number(await card.getAttribute('data-lens'));
      const bridge = Number(await card.getAttribute('data-bridge'));
      expect(Math.abs(lens - 52)).toBeLessThanOrEqual(4); // ±2 range + ±2 tolerance
      expect(Math.abs(bridge - 18)).toBeLessThanOrEqual(4);
    }
    await expect(visible.first().locator('[data-why]')).toContainText('Why it fits you');
  });
});

test.describe('PD ruler', () => {
  test('on-screen calibration is saved', async ({ page }) => {
    await page.goto('/pd-ruler/');
    const slider = page.locator('[data-card-slider]');
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-ruler-status]')).toContainText('saved');
    expect(Number(await page.evaluate(() => localStorage.getItem('fmf.screenPxPerMm')))).toBeGreaterThan(0);
  });
});

test.describe('face shape chart', () => {
  test('embed code contains the credit link', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/face-shape-chart/');
    const code = await page
      .locator('textarea, pre, code')
      .filter({ hasText: 'fitmyframes.com' })
      .first()
      .textContent();
    expect(code ?? (await page.locator('textarea').first().inputValue())).toContain(
      'https://fitmyframes.com/face-shape-chart/',
    );
    await page.locator('[data-copy-embed]').click();
  });
});

test.describe('header navigation', () => {
  test('desktop Guides menu opens, links to every face shape and closes on Escape', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile);
    await page.goto('/pd-meter/');
    const btn = page.locator('[data-guides-button]');
    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    const menu = page.locator('#guides-menu');
    await expect(menu.getByRole('link')).toHaveCount(11);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(btn).toBeFocused();
  });

  test('mobile menu opens, marks the current page and closes', async ({ page, isMobile }) => {
    test.skip(!isMobile);
    await page.goto('/pd-meter/');
    await page.locator('[data-menu-button]').click();
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeVisible();
    await expect(menu.locator('[aria-current="page"]')).toHaveText('PD meter');
    await page.locator('[data-menu-button]').click();
    await expect(menu).toBeHidden();
  });
});
