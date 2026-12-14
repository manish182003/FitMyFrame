/**
 * GA4 custom events. Never send images, exact measurements or personal data – only coarse
 * buckets and labels. Safe to call when GA is disabled or consent is denied (Consent Mode
 * handles cookieless pings / nothing is sent without gtag).
 */
export type EventName =
  | 'scan_started'
  | 'scan_completed'
  | 'tool_used'
  | 'fit_profile_copied'
  | 'frames_filter_used'
  | 'affiliate_click'
  | 'embed_code_copied'
  | 'tryon_started'
  | 'tryon_frame_changed'
  | 'tryon_snapshot'
  | 'result_shared'
  | 'rx_explained'
  | 'contacts_converted'
  | 'consent_choice';

type Params = Record<string, string | number | boolean | undefined>;

const RESERVED = new Set(['source', 'medium', 'campaign', 'term', 'content', 'campaign_id']);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(name: EventName, params: Params = {}): void {
  if (typeof window === 'undefined') return;
  const clean: Params = {};
  for (const [k, v] of Object.entries(params))
    // GA reads these keys as the session's traffic source and would overwrite e.g. "chatgpt.com".
    if (v !== undefined) clean[RESERVED.has(k) ? `${k}_value` : k] = v;
  if (typeof window.gtag === 'function') window.gtag('event', name, { ...clean, transport_type: 'beacon' });
  if (import.meta.env.DEV) console.debug('[analytics]', name, clean);
}
