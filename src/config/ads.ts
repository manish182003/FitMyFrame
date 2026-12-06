/**
 * Advertising – OFF. Nothing ad-related loads until `enabled` is true, a provider and
 * publisher ID are set, and the visitor grants ad consent (Consent Mode v2 `ad_storage`).
 *
 * Ads may only appear on content pages (after the intro, mid-article, end of article and a
 * desktop sidebar). Never on camera or tool areas, never above a tool, never in the try-on.
 * See README → "Turning on ads" before enabling: the CSP in astro.config.mjs and public/_headers
 * must also allow the provider's domains.
 */
export type AdProvider = 'none' | 'adsense' | 'ezoic' | 'mediavine';
export type AdPlacement = 'after-intro' | 'mid-article' | 'end-article' | 'sidebar';

export const ads = {
  enabled: false,
  provider: 'none' as AdProvider,
  /** AdSense: "pub-1234567890123456". Ezoic / Mediavine: your site or publisher ID. */
  publisherId: '',
  /** AdSense ad-unit slot IDs per placement (from AdSense → Ads → By ad unit). */
  slots: {
    'after-intro': '',
    'mid-article': '',
    'end-article': '',
    sidebar: '',
  } satisfies Record<AdPlacement, string>,
};

export const adsActive = (): boolean => ads.enabled && ads.provider !== 'none' && ads.publisherId !== '';

/** Reserved height per placement (px) so a late ad never shifts the page (no CLS). */
export const AD_MIN_HEIGHT: Record<AdPlacement, { mobile: number; desktop: number }> = {
  'after-intro': { mobile: 280, desktop: 280 },
  'mid-article': { mobile: 280, desktop: 280 },
  'end-article': { mobile: 280, desktop: 280 },
  sidebar: { mobile: 0, desktop: 600 },
};

/** Lines for /ads.txt. Empty while ads are off. */
export function adsTxtLines(): string[] {
  if (!adsActive()) return [];
  switch (ads.provider) {
    case 'adsense':
      return [`google.com, ${ads.publisherId}, DIRECT, f08c47fec0942fa0`];
    // Ezoic and Mediavine manage ads.txt themselves: add their redirect in public/_redirects
    // (see README) instead of listing sellers here.
    default:
      return [];
  }
}
