import { expect, test } from '@playwright/test';

/** Virtual try-on with Chromium's fake camera (a moving test pattern, no real face). */
test.use({
  launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
  permissions: ['camera'],
});

test.describe('virtual try-on with a fake camera', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium fake media device');

  test('starts, switches frames with the arrow keys and makes a local-only snapshot', async ({ page }) => {
    test.setTimeout(120_000); // loads the real face model
    const sent: string[] = [];
    page.on('request', (r) => {
      if (r.method() !== 'GET') sent.push(`${r.method()} ${r.url()}`);
    });
    await page.goto('/try-on/');
    await page.locator('[data-idle] [data-action="start"]').click();

    const snapshot = page.locator('[data-action="snapshot"]');
    await expect(snapshot).toBeEnabled({ timeout: 60_000 });

    const name = page.locator('[data-current-name]');
    const before = await name.textContent();
    await page.locator('[data-stage]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(name).not.toHaveText(before ?? '');
    await page.keyboard.press('ArrowLeft');
    await expect(name).toHaveText(before ?? '');

    await snapshot.click();
    const box = page.locator('[data-snapshot]');
    await expect(box).toBeVisible();
    const href = await page.locator('[data-snapshot-download]').getAttribute('href');
    expect(href).toMatch(/^blob:/);
    await expect(box).toContainText(/device/i);

    await page.locator('[data-action="discard"]').click();
    await expect(box).toBeHidden();

    // Privacy: no frame or snapshot is ever sent anywhere.
    expect(sent).toEqual([]);
  });
});
