/**
 * Frame-size recommendations (ISO 8624 boxing system: lens width "A", bridge "DBL", temple).
 * Pure; formulas documented in docs/decisions.md §3.4. These are heuristics, not standards.
 */
import { clamp } from './geometry';

export type SizeClass = 'S' | 'M' | 'L';

export interface Range {
  min: number;
  max: number;
  target: number;
}

export interface FrameSizeRecommendation {
  total: Range;
  lens: Range;
  bridge: Range;
  temple: Range;
  size: SizeClass;
  /** Minimum lens + bridge so the pupils sit inside the lens centres. */
  framePdMin?: number;
}

export interface FrameSizeInput {
  faceWidthMm: number;
  pdMm?: number;
  innerCanthalMm?: number;
}

/** Approximate total width of both endpieces/hinges (mm). */
export const ENDPIECES_MM = 10;

export const SIZE_BOUNDS = { smallMax: 129, largeMin: 140 } as const;

export function sizeClass(totalWidthMm: number): SizeClass {
  if (totalWidthMm <= SIZE_BOUNDS.smallMax) return 'S';
  if (totalWidthMm >= SIZE_BOUNDS.largeMin) return 'L';
  return 'M';
}

const range = (target: number, half: number): Range => ({
  target: Math.round(target),
  min: Math.round(target - half),
  max: Math.round(target + half),
});

export function recommendFrameSize(input: FrameSizeInput): FrameSizeRecommendation {
  const { faceWidthMm, pdMm, innerCanthalMm } = input;
  const total = faceWidthMm - 3;
  const bridge = innerCanthalMm && innerCanthalMm > 0 ? clamp(Math.round(0.58 * innerCanthalMm), 14, 22) : 18;
  let lens = (total - ENDPIECES_MM - bridge) / 2;
  let framePdMin: number | undefined;
  if (pdMm && pdMm > 0) {
    framePdMin = Math.round(pdMm + 2);
    if (lens + bridge < framePdMin) lens = framePdMin - bridge;
  }
  lens = clamp(lens, 40, 62);
  const temple = faceWidthMm < 128 ? 135 : faceWidthMm >= 145 ? 145 : 140;
  return {
    total: range(total, 4),
    lens: range(lens, 2),
    bridge: range(bridge, 2),
    temple: range(temple, 5),
    size: sizeClass(total),
    framePdMin,
  };
}

export interface FrameNumbers {
  lens: number;
  bridge: number;
  temple?: number;
}

/**
 * Parses the numbers printed on a temple arm, e.g. "52-18-140", "52□18 140", "52 18 145",
 * "52/18/140". Returns null if they are not plausible frame measurements.
 */
export function parseFrameNumbers(text: string): FrameNumbers | null {
  const nums = (text.match(/\d{2,3}/g) ?? []).map(Number);
  if (nums.length < 2) return null;
  const [lens, bridge, temple] = nums as [number, number, number | undefined];
  if (lens < 30 || lens > 66) return null;
  if (bridge < 10 || bridge > 28) return null;
  if (temple !== undefined && (temple < 110 || temple > 160)) return null;
  return { lens, bridge, temple };
}

export interface FrameNumbersAnalysis {
  totalEstimate: Range;
  framePd: number;
  size: SizeClass;
  /** Per-eye lens decentration needed (mm, positive = inward), when PD is known. */
  decentrationPerEye?: number;
}

export function analyzeFrameNumbers(n: FrameNumbers, pdMm?: number): FrameNumbersAnalysis {
  const total = 2 * n.lens + n.bridge + ENDPIECES_MM;
  const framePd = n.lens + n.bridge;
  return {
    totalEstimate: range(total, 4),
    framePd,
    size: sizeClass(total),
    decentrationPerEye: pdMm ? Math.round(((framePd - pdMm) / 2) * 10) / 10 : undefined,
  };
}

export interface FrameDims {
  lens_width: number;
  bridge: number;
  temple: number;
  total_width?: number | null;
}

export interface FitCheck {
  fits: boolean;
  /** 0–1, higher is closer to the targets */
  score: number;
  reasons: string[];
}

/** Compares a catalog frame with a recommendation. `tolerance` widens every range (mm). */
export function checkFrameFit(frame: FrameDims, rec: FrameSizeRecommendation, tolerance = 0): FitCheck {
  const total = frame.total_width ?? 2 * frame.lens_width + frame.bridge + ENDPIECES_MM;
  const within = (v: number, r: Range) => v >= r.min - tolerance && v <= r.max + tolerance;
  const okTotal = within(total, rec.total);
  const okLens = within(frame.lens_width, rec.lens);
  const okBridge = within(frame.bridge, rec.bridge);
  const okTemple = within(frame.temple, rec.temple);
  const reasons: string[] = [];
  const inRange = (v: number, r: Range) => v >= r.min && v <= r.max;
  if (okTotal)
    reasons.push(
      inRange(total, rec.total)
        ? `${Math.round(total)} mm wide – inside your ${rec.total.min}–${rec.total.max} mm frame width`
        : `${Math.round(total)} mm wide – within ${tolerance} mm of your ${rec.total.min}–${rec.total.max} mm frame width`,
    );
  if (okLens && okBridge) reasons.push(`${frame.lens_width}-${frame.bridge} lens/bridge is in your range`);
  if (rec.framePdMin && frame.lens_width + frame.bridge >= rec.framePdMin)
    reasons.push('lens centers suit your PD');
  const dev =
    Math.abs(total - rec.total.target) / 8 +
    Math.abs(frame.lens_width - rec.lens.target) / 4 +
    Math.abs(frame.bridge - rec.bridge.target) / 4 +
    Math.abs(frame.temple - rec.temple.target) / 10;
  return { fits: okTotal && okLens && okBridge && okTemple, score: 1 / (1 + dev), reasons };
}
