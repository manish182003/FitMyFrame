import path from 'node:path';
import { expect, test } from '@playwright/test';

/**
 * Camera tools without a real camera. Chromium only (uses Chromium fake-media flags / behaviour).
 */
test.describe('camera tools', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium-specific media behaviour');

  test('shows a clear message when camera access is denied', async ({ page, context }) => {
    await context.clearPermissions();
    // Make getUserMedia fail the way a blocked permission does in every browser.
    await page.addInitScript(() => {
      const deny = () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError'));
      Object.defineProperty(navigator, 'mediaDevices', {
        value: { getUserMedia: deny, enumerateDevices: async () => [] },
        configurable: true,
      });
    });
    await page.goto('/face-shape-detector/');
    await page.locator('[data-action="start"]').first().click();
    const alert = page.locator('[data-panel="error"] [role="alert"]').first();
    await expect(alert).toBeVisible();
    await expect(alert).toContainText('Camera access was blocked');
  });

  test('reports no face in a photo without a face (runs the real model locally)', async ({ page }) => {
    test.setTimeout(120_000); // loads the real face model; slow when many workers run in parallel
    const requests: string[] = [];
    page.on('request', (r) => {
      if (r.method() !== 'GET') requests.push(`${r.method()} ${r.url()}`);
    });
    await page.goto('/face-shape-detector/');
    // A real image with no face in it: the generated Open Graph card.
    await page.locator('input[data-upload]').first().setInputFiles(path.resolve('dist/og-default.png'));
    const alert = page.locator('[data-panel="error"] [role="alert"]').first();
    await expect(alert).toBeVisible({ timeout: 60_000 });
    await expect(alert).toContainText('couldn’t find a face');
    // Privacy: the image must never be sent anywhere.
    expect(requests).toEqual([]);
  });

  test('PD ruler page works without a camera', async ({ page }) => {
    await page.goto('/pd-ruler/');
    await expect(page.getByRole('img', { name: /pupillary distance ruler/i }).first()).toBeVisible();
  });
});
