import { errorLogging } from '../../config/errors';

export interface ErrorReport {
  message: string;
  /** Page path without query string or hash (queries can carry shared measurements). */
  path: string;
  source?: string;
  line?: number;
  col?: number;
  kind: 'error' | 'unhandledrejection' | 'manual';
  lang: string;
  ts: string;
}

const NUM = /\b\d{2,3}(?:[.,]\d+)?\s?mm\b/gi;

/** Strips anything that could identify a person or carry their measurements. */
export function scrub(r: ErrorReport): ErrorReport {
  const clip = (s = '') =>
    s
      .replace(/[?#].*$/, '')
      .replace(NUM, '[mm]')
      .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]')
      .replace(/data:[^\s)]+/g, '[data-url]')
      .replace(/blob:[^\s)]+/g, '[blob-url]')
      .slice(0, 300);
  return {
    ...r,
    message: clip(r.message),
    path: clip(r.path),
    source: r.source ? clip(r.source) : undefined,
  };
}

let sent = 0;

/** Sends (or logs) one error report. Safe to call from anywhere in client code. */
export function reportError(
  err: unknown,
  kind: ErrorReport['kind'] = 'manual',
  extra: Partial<ErrorReport> = {},
): void {
  if (sent >= errorLogging.maxPerPage) return;
  sent++;
  const report = scrub({
    message: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    path: location.pathname,
    kind,
    lang: document.documentElement.dataset.lang ?? 'en',
    ts: new Date().toISOString(),
    ...extra,
  });
  if (
    errorLogging.provider === 'endpoint' &&
    errorLogging.endpoint &&
    Math.random() < errorLogging.sampleRate
  ) {
    const body = JSON.stringify(report);
    if (!navigator.sendBeacon?.(errorLogging.endpoint, body))
      void fetch(errorLogging.endpoint, { method: 'POST', body, keepalive: true }).catch(() => {});
    return;
  }
  console.error('[fmf:error]', report);
}

/** Installs global handlers once per page. */
export function installErrorLogging(): void {
  addEventListener('error', (e) =>
    reportError(e.error ?? e.message, 'error', { source: e.filename, line: e.lineno, col: e.colno }),
  );
  addEventListener('unhandledrejection', (e) => reportError(e.reason, 'unhandledrejection'));
}
