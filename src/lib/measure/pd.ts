/**
 * Pupillary distance from iris landmarks. Pure functions – see docs/decisions.md §3.2.
 */
import { LM, ceilTo, dist, median, mid, rejectOutliers, roundTo, stdDev, type Point } from './geometry';
import { correctForConvergence, estimateDistanceMm, nearPd } from './convergence';

/** Mean horizontal visible iris diameter (white-to-white), Rüfer et al. 2005. */
export const DEFAULT_IRIS_MM = 11.7;
/** Relative population SD of iris diameter (0.42 / 11.7). */
export const IRIS_REL_SD = 0.036;
export const CARD_REL_SD = 0.01;
export const MIN_FRAMES = 10;
export const TARGET_FRAMES = 24;

export type PdMode = 'adult' | 'child';
export type ScaleSource = 'iris' | 'card';

export const PD_PLAUSIBLE = {
  adult: { min: 50, max: 76 },
  child: { min: 40, max: 65 },
} as const;

/** Raw per-frame measurement in pixels. */
export interface PdPixelSample {
  pdPx: number;
  rightPx: number;
  leftPx: number;
  irisPx: number;
  /** |right − left| / mean iris diameter – high values mean a blink or occlusion. */
  irisAsymmetry: number;
  imageWidth: number;
}

export function irisDiameterPx(px: readonly Point[], ring: readonly number[]): number {
  const [a, b, c, d] = ring as [number, number, number, number];
  return (dist(px[a]!, px[c]!) + dist(px[b]!, px[d]!)) / 2;
}

/** Extracts the pixel-space PD sample from one frame of landmarks (already in pixels). */
export function samplePdFrame(px: readonly Point[], imageWidth: number): PdPixelSample | null {
  if (px.length < 478) return null;
  const R = px[LM.rightIrisCenter]!;
  const L = px[LM.leftIrisCenter]!;
  const rD = irisDiameterPx(px, LM.rightIris);
  const lD = irisDiameterPx(px, LM.leftIris);
  const irisPx = (rD + lD) / 2;
  if (!(irisPx > 0)) return null;
  const pdPx = dist(R, L);
  // Split PD into right/left at the facial midline: the midpoint of the inner eye corners,
  // projected onto the pupil line. The nose bridge (168) sits well in front of the eyes, so a
  // small head turn moves it sideways (measured: ~1% of PD per degree, ±5 mm at 8°); the eye
  // corners are near the pupils' depth and stay put (well under 0.2% per degree).
  const B = mid(px[LM.innerEyeR]!, px[LM.innerEyeL]!);
  const ux = L.x - R.x;
  const uy = L.y - R.y;
  const t = ((B.x - R.x) * ux + (B.y - R.y) * uy) / (ux * ux + uy * uy || 1);
  const tc = Math.min(0.65, Math.max(0.35, t));
  return {
    pdPx,
    rightPx: tc * pdPx,
    leftPx: (1 - tc) * pdPx,
    irisPx,
    irisAsymmetry: Math.abs(rD - lD) / irisPx,
    imageWidth,
  };
}

export interface PdScale {
  source: ScaleSource;
  /** Iris diameter in mm used as the scale (default 11.7, or personal value from card mode). */
  irisMm: number;
  hfovDeg?: number;
}

export interface PdFrameMm {
  pd: number;
  right: number;
  left: number;
  distanceMm: number;
}

/** Converts one pixel sample to millimetres and applies the convergence correction. */
export function frameToMm(s: PdPixelSample, scale: PdScale): PdFrameMm {
  const mmPerPx = scale.irisMm / s.irisPx;
  const measured = s.pdPx * mmPerPx;
  const distanceMm = estimateDistanceMm(scale.irisMm, s.irisPx, s.imageWidth, scale.hfovDeg ?? 60);
  const pd = correctForConvergence(measured, distanceMm);
  const k = pd / measured;
  return { pd, right: s.rightPx * mmPerPx * k, left: s.leftPx * mmPerPx * k, distanceMm };
}

export type PdConfidence = 'high' | 'medium' | 'low';
export type PdWarning = 'implausible' | 'few-frames' | 'unsteady' | 'too-far' | 'too-close' | 'child';

export interface PdResult {
  pd: number;
  rightPd: number;
  leftPd: number;
  nearPd: number;
  rangeMm: number;
  confidence: PdConfidence;
  framesUsed: number;
  framesTotal: number;
  distanceMm: number;
  source: ScaleSource;
  mode: PdMode;
  warnings: PdWarning[];
}

export interface AggregateOptions {
  source: ScaleSource;
  mode?: PdMode;
  workingDistanceMm?: number;
}

/** Standard error of the median (mm) above which a scan counts as unsteady. */
export const UNSTEADY_SE_MM = 0.75;

/** Robust aggregation over many frames: outlier removal, medians, ± range and confidence. */
export function aggregatePd(frames: readonly PdFrameMm[], opts: AggregateOptions): PdResult | null {
  const mode = opts.mode ?? 'adult';
  if (frames.length < MIN_FRAMES) return null;
  const pdValues = frames.map((f) => f.pd);
  const kept = rejectOutliers(pdValues);
  const lo = Math.min(...kept);
  const hi = Math.max(...kept);
  const keptFrames = frames.filter((f) => f.pd >= lo && f.pd <= hi);
  const pd = median(kept);
  const rRaw = median(keptFrames.map((f) => f.right));
  const lRaw = median(keptFrames.map((f) => f.left));
  const k = pd / (rRaw + lRaw);
  const sd = stdDev(kept);
  // Standard error of the median ≈ 1.253 σ/√n
  const seStat = (1.253 * sd) / Math.sqrt(kept.length);
  const rel = opts.source === 'card' ? CARD_REL_SD : IRIS_REL_SD;
  const range = Math.max(1, ceilTo(Math.hypot(1.96 * seStat, rel * pd), 0.5));
  const distanceMm = median(keptFrames.map((f) => f.distanceMm));

  const warnings: PdWarning[] = [];
  const plaus = PD_PLAUSIBLE[mode];
  if (pd < plaus.min || pd > plaus.max) warnings.push('implausible');
  if (kept.length < 20) warnings.push('few-frames');
  // Judge steadiness by the uncertainty of the median, not single-frame spread: at a normal
  // laptop distance the iris is ~22 px across and jitters ~0.5 px frame to frame, so single
  // frames scatter by ~1.7 mm even when the head is perfectly still (measured on a real face).
  if (seStat > UNSTEADY_SE_MM || sd > 4) warnings.push('unsteady');
  if (distanceMm > 750) warnings.push('too-far');
  if (distanceMm < 250) warnings.push('too-close');
  if (mode === 'child') warnings.push('child');

  let confidence: PdConfidence = 'low';
  const steady = !warnings.includes('unsteady');
  if (kept.length >= 20 && steady && seStat <= 0.4 && opts.source === 'card') confidence = 'high';
  else if (kept.length >= 20 && steady) confidence = 'medium';
  if (warnings.includes('implausible')) confidence = 'low';

  return {
    pd: roundTo(pd, 0.5),
    rightPd: roundTo(rRaw * k, 0.5),
    leftPd: roundTo(lRaw * k, 0.5),
    nearPd: roundTo(nearPd(pd, opts.workingDistanceMm ?? 400), 0.5),
    rangeMm: range,
    confidence,
    framesUsed: kept.length,
    framesTotal: frames.length,
    distanceMm: Math.round(distanceMm),
    source: opts.source,
    mode,
    warnings,
  };
}

/** Coarse bucket for analytics – never send the exact value. */
export function pdBucket(pd: number): string {
  const lo = Math.floor(pd / 3) * 3;
  return `${lo}-${lo + 2}`;
}
