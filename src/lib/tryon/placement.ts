/**
 * Try-on geometry: head pose and real-world scale from face landmarks, and the 2D affine
 * transform that places a frame (in millimeters) on the image. Pure functions, unit-tested.
 * See docs/try-on-assets.md for the conventions.
 */
import { LM, dist, mid, type Point } from '../measure/geometry';
import { DEFAULT_IRIS_MM, irisDiameterPx } from '../measure/pd';
import type { Range } from '../measure/frameSize';
import type { Pt } from './styles';

/** Landmarks at the side of the head, about eye level, where temple arms pass over the ears. */
export const EAR_LEFT_IMG = 127; // subject's right side (image left in an unmirrored image)
export const EAR_RIGHT_IMG = 356;

/** The frame front sits about 12 mm in front of the eyes (typical vertex distance). */
export const FRAME_DEPTH_MM = 12;
/** At a typical 40–60 cm camera distance the eyes converge; the pupils read ~1.5 mm narrower. */
export const CONVERGENCE_MM = 1.5;
/** Pupils sit a little above the boxed lens center (fraction of lens height). */
export const PUPIL_RAISE = 0.06;
/** Above this yaw (radians, ~6°) the far temple arm is hidden and the near one is drawn. */
export const ARM_YAW = 0.1;

/**
 * The head's own axes, projected into the image (orthographic): each is the image-space
 * displacement of a 1-unit step along that head axis. `x` points to image right along the eye
 * line, `y` points down the face, `f` points forward out of the face (toward the camera).
 * A frontal, level head gives x = (1, 0), y = (0, 1), f = (0, 0).
 */
export interface HeadAxes {
  x: Pt;
  y: Pt;
  f: Pt;
}

export interface FacePose {
  /** Midpoint between the pupils (image px) */
  mid: Pt;
  /** Rotation of the eye line (radians) */
  roll: number;
  /** Head turn (radians); positive = nose moves toward +x in the image */
  yaw: number;
  /** Head nod (radians); positive = looking down */
  pitch: number;
  axes: HeadAxes;
  /** Pupil distance in px */
  ipdPx: number;
  /** Mean visible iris diameter in px */
  irisPx: number;
  /** Cheekbone width (234↔454) in px */
  faceWidthPx: number;
  earLeft: Pt;
  earRight: Pt;
}

const clampN = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type V3 = [number, number, number];
const v3 = (p: Point): V3 => [p.x, p.y, p.z ?? 0];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const scaleV = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: V3): V3 => scaleV(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

/**
 * Head axes from 3D landmarks (MediaPipe gives x, y in px and z, depth, on the same scale as x;
 * larger z is farther from the camera). Returns null when the points carry no depth.
 */
export function headAxes3d(px: readonly Point[]): HeadAxes | null {
  const ids = [LM.outerEyeR, LM.outerEyeL, LM.cheekR, LM.cheekL, LM.top, LM.chin];
  if (ids.every((i) => Math.abs(px[i]?.z ?? 0) < 1e-9)) return null;
  const eA = v3(px[LM.outerEyeR]!);
  const eB = v3(px[LM.outerEyeL]!);
  const cA = v3(px[LM.cheekR]!);
  const cB = v3(px[LM.cheekL]!);
  // Eye line and cheek line together, pointing to image right.
  let x = add(sub(eB, eA), sub(cB, cA));
  if (x[0] < 0) x = scaleV(x, -1);
  x = norm(x);
  const down = sub(v3(px[LM.chin]!), v3(px[LM.top]!));
  const y = norm(sub(down, scaleV(x, dot(down, x))));
  // x right, y down, z away: x × y points away from the camera, so forward is its negative.
  const f = scaleV(cross(x, y), -1);
  return { x: { x: x[0], y: x[1] }, y: { x: y[0], y: y[1] }, f: { x: f[0], y: f[1] } };
}

/** Axes from 2D angles (photos without depth, synthetic tests). */
export function axesFromAngles(yaw: number, pitch: number, roll: number): HeadAxes {
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const cy = Math.cos(yaw);
  const cp = Math.cos(pitch);
  const fx = Math.sin(yaw);
  const fy = Math.sin(pitch);
  return {
    x: { x: cy * cr, y: cy * sr },
    y: { x: -cp * sr, y: cp * cr },
    f: { x: fx * cr - fy * sr, y: fx * sr + fy * cr },
  };
}

export function facePoseFromLandmarks(px: readonly Point[]): FacePose {
  const a = px[LM.rightIrisCenter]!;
  const b = px[LM.leftIrisCenter]!;
  // Order the pupils by image x so the code works for mirrored and unmirrored input.
  const [pl, pr] = a.x <= b.x ? [a, b] : [b, a];
  const edgeA = px[LM.cheekR]!;
  const edgeB = px[LM.cheekL]!;
  const [edgeL, edgeR] = edgeA.x <= edgeB.x ? [edgeA, edgeB] : [edgeB, edgeA];
  const e1 = px[EAR_LEFT_IMG]!;
  const e2 = px[EAR_RIGHT_IMG]!;
  const [earLeft, earRight] = e1.x <= e2.x ? [e1, e2] : [e2, e1];
  const irisPx = (irisDiameterPx(px, LM.rightIris) + irisDiameterPx(px, LM.leftIris)) / 2;

  let roll: number;
  let yaw: number;
  let pitch: number;
  let axes = headAxes3d(px);
  if (axes) {
    roll = Math.atan2(axes.x.y, axes.x.x);
    // Undo roll, then read turn and nod from the forward axis.
    const cr = Math.cos(-roll);
    const sr = Math.sin(-roll);
    yaw = Math.asin(clampN(axes.f.x * cr - axes.f.y * sr, -1, 1));
    pitch = Math.asin(clampN(axes.f.x * sr + axes.f.y * cr, -1, 1));
  } else {
    roll = Math.atan2(pr.y - pl.y, pr.x - pl.x);
    const nose = px[LM.noseTip]!;
    const dl = dist(nose, edgeL);
    const dr = dist(nose, edgeR);
    const asym = (dl - dr) / (dl + dr || 1);
    yaw = Math.asin(clampN(asym * 1.6, -1, 1));
    const up = dist(nose, px[LM.top]!);
    const down = dist(nose, px[LM.chin]!);
    const pitchDeg = ((up / (down || 1) - 1.15) / 1.15) * 60;
    pitch = clampN((pitchDeg * Math.PI) / 180, -0.6, 0.6);
    axes = axesFromAngles(yaw, pitch, roll);
  }
  return {
    mid: mid(pl, pr),
    roll,
    yaw,
    pitch,
    axes,
    ipdPx: dist(pl, pr),
    irisPx,
    faceWidthPx: dist(edgeL, edgeR),
    earLeft: { x: earLeft.x, y: earLeft.y },
    earRight: { x: earRight.x, y: earRight.y },
  };
}

export interface Scale {
  pxPerMm: number;
  source: 'pd' | 'iris';
}

/** Plausible adult PD range used to sanity-check the iris scale (Cleveland Clinic: about 50–70 mm). */
export const PD_SANE = { min: 54, max: 72 } as const;

/** Length of the projected eye-line axis: 1 when facing the camera, smaller when turned. */
const xLen = (pose: FacePose) => Math.max(0.5, Math.hypot(pose.axes.x.x, pose.axes.x.y));

/** The PD the iris scale implies for this frame (mm), before any clamping. */
export const irisImpliedPdMm = (pose: FacePose, irisMm = DEFAULT_IRIS_MM): number =>
  pose.ipdPx / xLen(pose) / (pose.irisPx / irisMm) + CONVERGENCE_MM;

/**
 * Real-world scale, always taken from the pupil distance so the frame stays locked to the eyes
 * as the head turns. The PD is the saved one when the user has measured it; otherwise
 * `irisPdMm` (a steady estimate from the iris, ~11.7 mm across, Rüfer et al. 2005), or this
 * frame's iris estimate, kept within a plausible adult range.
 */
export function scaleFromPose(
  pose: FacePose,
  opts: { pdMm?: number; irisPdMm?: number; irisMm?: number } = {},
): Scale {
  const fromPd = (pd: number) => pose.ipdPx / xLen(pose) / (pd - CONVERGENCE_MM);
  if (opts.pdMm && opts.pdMm > 40 && pose.ipdPx > 0) return { pxPerMm: fromPd(opts.pdMm), source: 'pd' };
  const pd = clampN(opts.irisPdMm ?? irisImpliedPdMm(pose, opts.irisMm), PD_SANE.min, PD_SANE.max);
  return { pxPerMm: fromPd(pd), source: 'iris' };
}

/** Face (cheekbone) width in mm, corrected for head turn. */
export const faceWidthMm = (pose: FacePose, s: Scale): number => pose.faceWidthPx / xLen(pose) / s.pxPerMm;

/** Canvas-style affine matrix [a, b, c, d, e, f]: x' = a·x + c·y + e, y' = b·x + d·y + f. */
export type Matrix = [number, number, number, number, number, number];

export const applyMatrix = (m: Matrix, p: Pt): Pt => ({
  x: m[0] * p.x + m[2] * p.y + m[4],
  y: m[1] * p.x + m[3] * p.y + m[5],
});

/** The parts of a frame asset that placement needs (drawn styles and product images alike). */
export interface PlaceableFrame {
  lensHeightMm: number;
  lensCenters: [Pt, Pt];
  templeAnchors: [Pt, Pt];
}

export interface Placement {
  matrix: Matrix;
  pxPerMm: number;
  /** Visible temple arms: [hinge, ear] in image px, or null when hidden */
  arms: { left: [Pt, Pt] | null; right: [Pt, Pt] | null };
}

/** The frame point that sits in front of the pupils' midpoint (frame mm). */
export function pupilPoint(g: PlaceableFrame): Pt {
  const [l, r] = g.lensCenters;
  return { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2 - PUPIL_RAISE * g.lensHeightMm };
}

/** Sine of the head turn above which only the near temple arm is drawn (~6°). */
const ARM_SIN = Math.sin(ARM_YAW);

export function placeFrame(g: PlaceableFrame, pose: FacePose, pxPerMm: number): Placement {
  const k = pxPerMm;
  const { x: X, y: Y, f: F } = pose.axes;
  // Orthographic projection of the frame plane: frame x along the head's eye line, frame y
  // down the face. This covers turn, nod and roll together.
  const a = k * X.x;
  const b = k * X.y;
  const c = k * Y.x;
  const d = k * Y.y;
  // The frame front sits in front of the eyes, so it moves with the forward axis.
  const shiftX = F.x * FRAME_DEPTH_MM * k;
  const shiftY = F.y * FRAME_DEPTH_MM * k;
  const f0 = pupilPoint(g);
  const e = pose.mid.x + shiftX - (a * f0.x + c * f0.y);
  const f = pose.mid.y + shiftY - (b * f0.x + d * f0.y);
  const matrix: Matrix = [a, b, c, d, e, f];
  const hingeL = applyMatrix(matrix, g.templeAnchors[0]);
  const hingeR = applyMatrix(matrix, g.templeAnchors[1]);
  // Forward component along the eye line: > 0 when the nose turns toward image right.
  const turn = (F.x * X.x + F.y * X.y) / (Math.hypot(X.x, X.y) || 1);
  return {
    matrix,
    pxPerMm: k,
    arms: {
      // Nose turned toward +x → the image-left side of the head faces the camera.
      left: turn > ARM_SIN ? [hingeL, pose.earLeft] : null,
      right: turn < -ARM_SIN ? [hingeR, pose.earRight] : null,
    },
  };
}

export interface FitHint {
  status: 'good' | 'wide' | 'narrow' | 'unknown';
  diffMm: number;
  text: string;
}

/** "This frame is 4 mm wider than your ideal size" – compares total front width to a range. */
export function fitHint(frameTotalMm: number, ideal: Pick<Range, 'min' | 'max'> | null): FitHint {
  if (!ideal) return { status: 'unknown', diffMm: 0, text: '' };
  const total = Math.round(frameTotalMm);
  const range = `${ideal.min}–${ideal.max} mm`;
  if (total > ideal.max) {
    const diff = total - ideal.max;
    return {
      status: 'wide',
      diffMm: diff,
      text: `This frame is ${diff} mm wider than your ideal size (${range}).`,
    };
  }
  if (total < ideal.min) {
    const diff = ideal.min - total;
    return {
      status: 'narrow',
      diffMm: diff,
      text: `This frame is ${diff} mm narrower than your ideal size (${range}).`,
    };
  }
  return { status: 'good', diffMm: 0, text: `This frame is within your ideal width (${range}).` };
}
