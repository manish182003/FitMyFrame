/**
 * Client error logging. Off-site reporting is disabled: errors go to the browser console only.
 * To report to a service, set `provider` and `endpoint` (and add the endpoint's origin to
 * connect-src in astro.config.mjs). Reports never contain personal data: no images, no
 * measurements, no query strings, no user agent details beyond the browser family.
 */
export const errorLogging = {
  /** 'console' (default) | 'endpoint' (POST JSON to `endpoint`, e.g. a Sentry tunnel or a Worker). */
  provider: 'console' as 'console' | 'endpoint',
  endpoint: '',
  /** Share of errors to send when provider is 'endpoint' (0–1). */
  sampleRate: 1,
  /** At most this many reports per page view. */
  maxPerPage: 5,
};
