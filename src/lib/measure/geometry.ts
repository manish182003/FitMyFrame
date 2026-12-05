/** Small, dependency-free geometry + statistics helpers (pure, unit-tested). */

export interface Point {
  x: number;
  y: number;
  z?: number;
}

/** MediaPipe Face Landmarker indices used by the measurement modules (see docs/decisions.md §3.1). */
export const LM = {
  rightIrisCenter: 468,
  rightIris: [469, 470, 471, 472] as const,
  leftIrisCenter: 473,
  leftIris: [474, 475, 476, 477] as const,
  noseBridge: 168,
  noseTip: 1,
  top: 10,
  chin: 152,
  foreheadR: 54,
  foreheadL: 284,
  cheekR: 234,
  cheekL: 454,
  jawR: 172,
  jawL: 397,
  ramusR: 132,
  ramusL: 361,
  mandibleR: 149,
  mandibleL: 378,
  chinR: 176,
  chinL: 400,
  innerEyeR: 133,
  innerEyeL: 362,
  outerEyeR: 33,
  outerEyeL: 263,
} as const;

/** Face-oval outline (MediaPipe FACEMESH_FACE_OVAL order) for drawing. */
export const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176,
  149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
] as const;

export const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

export const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** Angle at vertex b between rays b→a and b→c, in degrees. */
export function angleAt(a: Point, b: Point, c: Point): number {
  const v1x = a.x - b.x;
  const v1y = a.y - b.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  const dot = v1x * v2x + v1y * v2y;
  const n = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y);
  if (n === 0) return 0;
  return (Math.acos(Math.min(1, Math.max(-1, dot / n))) * 180) / Math.PI;
}

/** Converts normalized [0..1] landmarks to pixel space (x by width, y by height). */
export function toPixels(landmarks: readonly Point[], width: number, height: number): Point[] {
  return landmarks.map((p) => ({ x: p.x * width, y: p.y * height, z: (p.z ?? 0) * width }));
}

/** Rotates all points about `origin` by -angle so that the given angle becomes horizontal. */
export function derotate(points: readonly Point[], origin: Point, angleRad: number): Point[] {
  const c = Math.cos(-angleRad);
  const s = Math.sin(-angleRad);
  return points.map((p) => {
    const dx = p.x - origin.x;
    const dy = p.y - origin.y;
    return { x: origin.x + dx * c - dy * s, y: origin.y + dx * s + dy * c, z: p.z };
  });
}

export function median(values: readonly number[]): number {
  if (values.length === 0) return NaN;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** Median absolute deviation (raw, not scaled). */
export function mad(values: readonly number[]): number {
  const m = median(values);
  return median(values.map((v) => Math.abs(v - m)));
}

export function mean(values: readonly number[]): number {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : NaN;
}

export function stdDev(values: readonly number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(values.reduce((a, v) => a + (v - m) ** 2, 0) / (values.length - 1));
}

/**
 * Robust outlier filter: keeps values within max(minAbs, k·1.4826·MAD) of the median.
 * Returns the kept values (order preserved).
 */
export function rejectOutliers(values: readonly number[], k = 3, minAbs = 0.6): number[] {
  if (values.length < 4) return [...values];
  const m = median(values);
  const tol = Math.max(minAbs, k * 1.4826 * mad(values));
  return values.filter((v) => Math.abs(v - m) <= tol);
}

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Rounds up to the next multiple of `step` (e.g. 0.5 mm). */
export const ceilTo = (v: number, step: number): number => Math.ceil(v / step - 1e-9) * step;
export const roundTo = (v: number, step: number): number => Math.round(v / step) * step;
