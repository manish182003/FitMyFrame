import { describe, expect, it } from 'vitest';
import { scrub } from '../../src/lib/monitoring/errors';

describe('error report scrubbing', () => {
  it('removes queries, measurements, emails and image URLs', () => {
    const r = scrub({
      message: 'Failed for 63.5 mm at a@b.com data:image/png;base64,AAAA',
      path: '/pd-meter/?pd=63&fw=140#x',
      source: 'https://fitmyframes.com/_astro/x.js?v=1',
      kind: 'error',
      lang: 'en',
      ts: '2026-12-06T00:00:00Z',
    });
    expect(r.path).toBe('/pd-meter/');
    expect(r.message).not.toMatch(/63\.5|a@b\.com|base64/);
    expect(r.source).toBe('https://fitmyframes.com/_astro/x.js');
  });
});
