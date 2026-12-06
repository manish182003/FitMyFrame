import type { Page } from '@playwright/test';

/**
 * Records every outgoing non-GET request that could carry user data. With GA4 switched on,
 * small analytics hits to Google Analytics are expected (consented page views and events);
 * anything else – or an analytics hit large enough or shaped like an image – is a leak.
 */
export function watchUploads(page: Page): string[] {
  const leaks: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'GET') return;
    const url = r.url();
    const body = r.postData() ?? '';
    const isAnalytics =
      /^https:\/\/([a-z0-9-]+\.)*(google-analytics|analytics\.google)\.com\/g\/collect/.test(url);
    const looksLikeImage = /data:image|blob:|base64,/i.test(url + body);
    if (!isAnalytics || body.length > 8000 || looksLikeImage) leaks.push(`${r.method()} ${url}`);
  });
  return leaks;
}

/** True when the built site has a GA4 measurement ID (dist built with PUBLIC_GA_ID). */
export async function gaEnabled(): Promise<boolean> {
  const { readFileSync } = await import('node:fs');
  try {
    return /googletagmanager\.com\/gtag\/js|G-[A-Z0-9]{6,}/.test(readFileSync('dist/index.html', 'utf8'));
  } catch {
    return false;
  }
}
