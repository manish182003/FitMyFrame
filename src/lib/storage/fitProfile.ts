/**
 * Fit Profile – saved only in this browser's localStorage. Never sent anywhere.
 */
import type { FaceShape, FaceRatios } from '../measure/faceShape';
import type { FrameSizeRecommendation } from '../measure/frameSize';

export const FIT_PROFILE_KEY = 'fmf.fitProfile.v1';
export const FIT_PROFILE_EVENT = 'fmf:fit-profile';

export interface FitProfile {
  version: 1;
  updatedAt: string;
  faceShape?: {
    top: FaceShape;
    runnerUp?: FaceShape;
    topScore: number;
    runnerUpScore?: number;
    ratios?: FaceRatios;
  };
  pd?: {
    pd: number;
    rightPd: number;
    leftPd: number;
    nearPd: number;
    rangeMm: number;
    source: 'iris' | 'card' | 'manual';
    confidence: 'high' | 'medium' | 'low';
  };
  faceWidthMm?: number;
  frame?: FrameSizeRecommendation;
  currentFrame?: { lens: number; bridge: number; temple?: number };
}

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadFitProfile(): FitProfile | null {
  const s = storage();
  if (!s) return null;
  try {
    const raw = s.getItem(FIT_PROFILE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as FitProfile;
    return data && data.version === 1 ? data : null;
  } catch {
    return null;
  }
}

/** Merges a partial update into the saved profile and notifies listeners on the page. */
export function saveFitProfile(update: Partial<Omit<FitProfile, 'version' | 'updatedAt'>>): FitProfile {
  const next: FitProfile = {
    ...(loadFitProfile() ?? { version: 1 }),
    ...update,
    version: 1,
    updatedAt: new Date().toISOString(),
  };
  const s = storage();
  try {
    s?.setItem(FIT_PROFILE_KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked – profile still returned for this page */
  }
  if (typeof window !== 'undefined')
    window.dispatchEvent(new CustomEvent(FIT_PROFILE_EVENT, { detail: next }));
  return next;
}

export function clearFitProfile(): void {
  storage()?.removeItem(FIT_PROFILE_KEY);
  if (typeof window !== 'undefined')
    window.dispatchEvent(new CustomEvent(FIT_PROFILE_EVENT, { detail: null }));
}

/**
 * Text for "Copy" and "Share" in the page's language. The browser passes the page dictionary;
 * tests and other callers get English.
 */
export interface ProfileText {
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** Face-shape name as used mid-sentence (e.g. "oval"). */
  shape: (s: FaceShape) => string;
  /** Absolute URL of the frames page in this language. */
  framesUrl: string;
}

const EN: Record<string, string> = {
  'c.share.both': 'My face shape is {shape} and my glasses size is {size} ({min}–{max} mm wide).',
  'c.share.shape': 'My face shape is {shape}.',
  'c.share.size': 'My glasses size is {size} ({min}–{max} mm wide).',
  'c.share.none': 'I checked my glasses fit.',
  'c.share.tail': 'Measured privately in my browser with FitMyFrames – free, no upload.',
  'c.sizeLower.S': 'small',
  'c.sizeLower.M': 'medium',
  'c.sizeLower.L': 'large',
  'c.txt.head': 'My FitMyFrames Fit Profile (estimates – confirm with an optician if unsure)',
  'c.txt.shape': 'Face shape: {shape}',
  'c.txt.runner': '(runner-up: {shape})',
  'c.txt.pd': 'PD (distance): {pd} mm ±{r}',
  'c.txt.dual': 'Dual PD: R {r} / L {l} mm',
  'c.txt.near': 'Near PD (reading, 40 cm): {v} mm',
  'c.txt.width': 'Face width: ~{v} mm',
  'c.txt.frame': 'Frame size: {size} – total width {min}–{max} mm',
  'c.txt.parts': 'Lens {l1}–{l2} · Bridge {b1}–{b2} · Temple {t1}–{t2} mm',
};
export const ENGLISH_PROFILE_TEXT: ProfileText = {
  t: (k, v = {}) => (EN[k] ?? k).replace(/\{(\w+)\}/g, (m, x: string) => (x in v ? String(v[x]) : m)),
  shape: (s) => s,
  framesUrl: 'https://fitmyframes.com/frames/',
};

/** Short, shareable text: face shape and frame size only (no PD or other measurements). */
export function fitProfileShareText(p: FitProfile, tx: ProfileText = ENGLISH_PROFILE_TEXT): string {
  const shape = p.faceShape ? tx.shape(p.faceShape.top) : '';
  const size = p.frame
    ? { size: tx.t(`c.sizeLower.${p.frame.size}`), min: p.frame.total.min, max: p.frame.total.max }
    : null;
  const head =
    shape && size
      ? tx.t('c.share.both', { shape, ...size })
      : shape
        ? tx.t('c.share.shape', { shape })
        : size
          ? tx.t('c.share.size', size)
          : tx.t('c.share.none');
  return `${head} ${tx.t('c.share.tail')}`;
}

/** Plain-text version for "Copy" – the format people paste into store checkouts. */
export function fitProfileToText(p: FitProfile, tx: ProfileText = ENGLISH_PROFILE_TEXT): string {
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const lines = [tx.t('c.txt.head')];
  if (p.faceShape)
    lines.push(
      tx.t('c.txt.shape', { shape: cap(tx.shape(p.faceShape.top)) }) +
        (p.faceShape.runnerUp ? ` ${tx.t('c.txt.runner', { shape: tx.shape(p.faceShape.runnerUp) })}` : ''),
    );
  if (p.pd) {
    lines.push(tx.t('c.txt.pd', { pd: p.pd.pd, r: p.pd.rangeMm }));
    lines.push(tx.t('c.txt.dual', { r: p.pd.rightPd, l: p.pd.leftPd }));
    lines.push(tx.t('c.txt.near', { v: p.pd.nearPd }));
  }
  if (p.faceWidthMm) lines.push(tx.t('c.txt.width', { v: Math.round(p.faceWidthMm) }));
  if (p.frame) {
    const f = p.frame;
    lines.push(tx.t('c.txt.frame', { size: f.size, min: f.total.min, max: f.total.max }));
    lines.push(
      tx.t('c.txt.parts', {
        l1: f.lens.min,
        l2: f.lens.max,
        b1: f.bridge.min,
        b2: f.bridge.max,
        t1: f.temple.min,
        t2: f.temple.max,
      }),
    );
  }
  lines.push(tx.framesUrl);
  return lines.join('\n');
}
