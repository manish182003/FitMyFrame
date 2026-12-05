import { storeById, type AffiliateStore } from '../../config/affiliates';

export const OUTBOUND_REL = 'sponsored nofollow noopener';
export const UTM = { utm_source: 'fitmyframes', utm_medium: 'referral', utm_campaign: 'frames' } as const;

function withUtm(productUrl: string): string {
  try {
    const u = new URL(productUrl);
    for (const [k, v] of Object.entries(UTM)) if (!u.searchParams.has(k)) u.searchParams.set(k, v);
    return u.toString();
  } catch {
    return productUrl;
  }
}

/**
 * The ONE place an outbound shop URL is built. Returns the affiliate link when the store is
 * enabled and configured; otherwise the plain product URL with utm_source=fitmyframes.
 */
export function buildOutboundLink(store: AffiliateStore | string, productUrl: string, subId = ''): string {
  const s = typeof store === 'string' ? storeById(store) : store;
  if (!s || !s.enabled || !s.trackingTemplate || !s.affiliateId) return withUtm(productUrl);
  return s.trackingTemplate
    .replaceAll('{url}', encodeURIComponent(productUrl))
    .replaceAll('{rawUrl}', productUrl)
    .replaceAll('{id}', encodeURIComponent(s.affiliateId))
    .replaceAll('{subId}', encodeURIComponent(subId));
}

/** Internal redirect path – every shop link on the site points here. */
export const goPath = (storeId: string, frameId: string): string => `/go/${storeId}/${frameId}/`;
