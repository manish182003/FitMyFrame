/** Builds synthetic MediaPipe-style landmark sets (pixel space) for tests. */
import { LM, type Point } from '../../src/lib/measure/geometry';
import type { FaceRatios } from '../../src/lib/measure/faceShape';

const N = 478;

function rotate(points: Point[], angleDeg: number, origin: Point): Point[] {
  const a = (angleDeg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return points.map((p) => ({
    x: origin.x + (p.x - origin.x) * c - (p.y - origin.y) * s,
    y: origin.y + (p.x - origin.x) * s + (p.y - origin.y) * c,
    z: 0,
  }));
}

/** A face whose measured ratios equal `r`. Cheek width = `w` px, centred at (cx, cy). */
export function syntheticFace(r: FaceRatios, opts: { w?: number; rollDeg?: number } = {}): Point[] {
  const w = opts.w ?? 300;
  const cx = 640;
  const cy = 360;
  const pts: Point[] = Array.from({ length: N }, () => ({ x: cx, y: cy, z: 0 }));
  const set = (i: number, x: number, y: number) => (pts[i] = { x: cx + x, y: cy + y, z: 0 });
  const L = r.lengthRatio * w;
  set(LM.top, 0, -0.45 * L);
  set(LM.chin, 0, 0.55 * L);
  set(LM.cheekR, -w / 2, 0);
  set(LM.cheekL, w / 2, 0);
  set(LM.foreheadR, (-r.foreheadRatio * w) / 2, -0.32 * L);
  set(LM.foreheadL, (r.foreheadRatio * w) / 2, -0.32 * L);
  const jy = 0.3 * L;
  const jw = r.jawRatio * w;
  set(LM.jawR, -jw / 2, jy);
  set(LM.jawL, jw / 2, jy);
  set(LM.chinR, (-r.chinRatio * jw) / 2, 0.5 * L);
  set(LM.chinL, (r.chinRatio * jw) / 2, 0.5 * L);
  // Jaw angle: ramus straight up from the gonion; mandible rotated by the angle toward the chin.
  const a = (r.jawAngle * Math.PI) / 180;
  set(LM.ramusR, -jw / 2, jy - 40);
  set(LM.mandibleR, -jw / 2 + 40 * Math.sin(a), jy - 40 * Math.cos(a));
  set(LM.ramusL, jw / 2, jy - 40);
  set(LM.mandibleL, jw / 2 - 40 * Math.sin(a), jy - 40 * Math.cos(a));
  set(LM.outerEyeR, -0.33 * w, -0.08 * L);
  set(LM.outerEyeL, 0.33 * w, -0.08 * L);
  set(LM.innerEyeR, -0.11 * w, -0.08 * L);
  set(LM.innerEyeL, 0.11 * w, -0.08 * L);
  set(LM.noseTip, 0, 0.08 * L);
  return opts.rollDeg ? rotate(pts, opts.rollDeg, { x: cx, y: cy }) : pts;
}

/**
 * Landmarks with irises: pupils `pdPx` apart, iris diameter `irisPx`, bridge at `bridgeT`
 * along the pupil line (0.5 = centred).
 */
export function syntheticEyes(pdPx: number, irisPx: number, bridgeT = 0.5, rollDeg = 0): Point[] {
  const cx = 640;
  const cy = 360;
  const pts: Point[] = Array.from({ length: N }, () => ({ x: cx, y: cy, z: 0 }));
  const set = (i: number, x: number, y: number) => (pts[i] = { x: cx + x, y: cy + y, z: 0 });
  const rx = -pdPx / 2;
  const lx = pdPx / 2;
  const r = irisPx / 2;
  set(LM.rightIrisCenter, rx, 0);
  set(LM.leftIrisCenter, lx, 0);
  // ring order: [a, b, c, d] with a↔c and b↔d opposite
  set(469, rx + r, 0);
  set(470, rx, -r);
  set(471, rx - r, 0);
  set(472, rx, r);
  set(474, lx + r, 0);
  set(475, lx, -r);
  set(476, lx - r, 0);
  set(477, lx, r);
  set(LM.noseBridge, rx + bridgeT * pdPx, -5);
  // Inner eye corners, symmetric about the facial midline.
  set(LM.innerEyeR, rx + bridgeT * pdPx - 16, 1);
  set(LM.innerEyeL, rx + bridgeT * pdPx + 16, 1);
  return rollDeg ? rotate(pts, rollDeg, { x: cx, y: cy }) : pts;
}
