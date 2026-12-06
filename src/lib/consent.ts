/**
 * Visitor consent, stored on this device only. Two optional categories:
 * - analytics → Google Consent Mode `analytics_storage`
 * - ads       → `ad_storage`, `ad_user_data`, `ad_personalization` (ads are off site-wide until
 *               enabled in src/config/ads.ts; the choice is still recorded)
 * Older versions stored the plain strings "granted" / "denied" for both; those still load.
 */
import { track } from './analytics';

export type Choice = 'granted' | 'denied';
export interface Consent {
  analytics: Choice;
  ads: Choice;
}
export const CONSENT_KEY = 'fmf.consent';
export const CONSENT_EVENT = 'fmf:consent';

export function parseConsent(raw: string | null): Consent | null {
  if (!raw) return null;
  if (raw === 'granted' || raw === 'denied') return { analytics: raw, ads: raw };
  try {
    const v = JSON.parse(raw) as Partial<Consent>;
    const ok = (x: unknown): x is Choice => x === 'granted' || x === 'denied';
    return ok(v.analytics) && ok(v.ads) ? { analytics: v.analytics, ads: v.ads } : null;
  } catch {
    return null;
  }
}

export function readConsent(): Consent | null {
  try {
    return parseConsent(localStorage.getItem(CONSENT_KEY));
  } catch {
    return null;
  }
}

export function writeConsent(c: Consent): void {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(c));
  } catch {
    /* storage blocked – the choice applies to this page view only */
  }
  window.gtag?.('consent', 'update', {
    analytics_storage: c.analytics,
    ad_storage: c.ads,
    ad_user_data: c.ads,
    ad_personalization: c.ads,
  });
  track('consent_choice', { analytics: c.analytics, ads: c.ads });
  dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: c }));
}
