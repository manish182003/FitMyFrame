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

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Plain-text version for "Copy" – the format people paste into store checkouts. */
const SIZE_NAME = { S: 'small', M: 'medium', L: 'large' } as const;

/** Short, shareable text: face shape and frame size only (no PD or other measurements). */
export function fitProfileShareText(p: FitProfile): string {
  const parts: string[] = [];
  if (p.faceShape) parts.push(`My face shape is ${p.faceShape.top}`);
  if (p.frame)
    parts.push(
      `${parts.length ? 'my' : 'My'} glasses size is ${SIZE_NAME[p.frame.size]} (${p.frame.total.min}–${p.frame.total.max} mm wide)`,
    );
  const head = parts.length ? `${parts.join(' and ')}.` : 'I checked my glasses fit.';
  return `${head} Measured privately in my browser with FitMyFrames – free, no upload.`;
}

export function fitProfileToText(p: FitProfile): string {
  const lines = ['My FitMyFrames Fit Profile (estimates – confirm with an optician if unsure)'];
  if (p.faceShape)
    lines.push(
      `Face shape: ${cap(p.faceShape.top)}${p.faceShape.runnerUp ? ` (runner-up: ${cap(p.faceShape.runnerUp)})` : ''}`,
    );
  if (p.pd) {
    lines.push(`PD (distance): ${p.pd.pd} mm ±${p.pd.rangeMm}`);
    lines.push(`Dual PD: R ${p.pd.rightPd} / L ${p.pd.leftPd} mm`);
    lines.push(`Near PD (reading, 40 cm): ${p.pd.nearPd} mm`);
  }
  if (p.faceWidthMm) lines.push(`Face width: ~${Math.round(p.faceWidthMm)} mm`);
  if (p.frame) {
    const f = p.frame;
    lines.push(`Frame size: ${f.size} – total width ${f.total.min}–${f.total.max} mm`);
    lines.push(
      `Lens ${f.lens.min}–${f.lens.max} · Bridge ${f.bridge.min}–${f.bridge.max} · Temple ${f.temple.min}–${f.temple.max} mm`,
    );
  }
  lines.push('https://fitmyframes.com/frames/');
  return lines.join('\n');
}
