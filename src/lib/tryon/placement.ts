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

export interface FacePose {
  /** Midpoint between the pupils (image px) */
  mid: Pt;
  /** Rotation of the eye line (radians) */
  roll: number;
  /** Head turn (radians); positive = nose moves toward +x in the image */
  yaw: number;
  /** Head nod (radians); positive = looking down */
  pitch: number;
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

export function facePoseFromLandmarks(px: readonly Point[]): FacePose {
  const a = px[LM.rightIrisCenter]!;
  const b = px[LM.leftIrisCenter]!;
  // Order the pupils by image x so the code works for mirrored and unmirrored input.
  const [pl, pr] = a.x <= b.x ? [a, b] : [b, a];
  const roll = Math.atan2(pr.y - pl.y, pr.x - pl.x);
  const nose = px[LM.noseTip]!;
  const edgeA = px[LM.cheekR]!;
  const edgeB = px[LM.cheekL]!;
  const [edgeL, edgeR] = edgeA.x <= edgeB.x ? [edgeA, edgeB] : [edgeB, edgeA];
  const dl = dist(nose, edgeL);
  const dr = dist(nose, edgeR);
  const asym = (dl - dr) / (dl + dr || 1);
  const yaw = Math.asin(clampN(asym * 1.6, -1, 1));
  const up = dist(nose, px[LM.top]!);
  const down = dist(nose, px[LM.chin]!);
  const pitchDeg = ((up / (down || 1) - 1.15) / 1.15) * 60;
  const pitch = clampN((pitchDeg * Math.PI) / 180, -0.6, 0.6);
  const e1 = px[EAR_LEFT_IMG]!;
  const e2 = px[EAR_RIGHT_IMG]!;
  const [earLeft, earRight] = e1.x <= e2.x ? [e1, e2] : [e2, e1];
  const irisPx = (irisDiameterPx(px, LM.rightIris) + irisDiameterPx(px, LM.leftIris)) / 2;
  return {
    mid: mid(pl, pr),
    roll,
    yaw,
    pitch,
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

/**
 * Real-world scale. With a saved PD we use the pupil distance (corrected for head turn and
 * convergence); otherwise the iris (~11.7 mm across, Rüfer et al. 2005).
 */
export function scaleFromPose(pose: FacePose, opts: { pdMm?: number; irisMm?: number } = {}): Scale {
  const cosYaw = Math.max(0.6, Math.cos(pose.yaw));
  if (opts.pdMm && opts.pdMm > 40 && pose.ipdPx > 0)
    return { pxPerMm: pose.ipdPx / cosYaw / (opts.pdMm - CONVERGENCE_MM), source: 'pd' };
  return { pxPerMm: pose.irisPx / (opts.irisMm ?? DEFAULT_IRIS_MM), source: 'iris' };
}

/** Face (cheekbone) width in mm, corrected for head turn. */
export const faceWidthMm = (pose: FacePose, s: Scale): number =>
  pose.faceWidthPx / Math.max(0.6, Math.cos(pose.yaw)) / s.pxPerMm;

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

export function placeFrame(g: PlaceableFrame, pose: FacePose, pxPerMm: number): Placement {
  const k = pxPerMm;
  const cr = Math.cos(pose.roll);
  const sr = Math.sin(pose.roll);
  // Foreshortening for head turn (x) and nod (y), then roll.
  const sx = k * Math.cos(pose.yaw);
  const sy = k * Math.cos(pose.pitch);
  const a = sx * cr;
  const b = sx * sr;
  const c = -sy * sr;
  const d = sy * cr;
  // The frame plane is in front of the eyes, so it shifts with turn and nod.
  const shiftX = Math.sin(pose.yaw) * FRAME_DEPTH_MM * k;
  const shiftY = Math.sin(pose.pitch) * FRAME_DEPTH_MM * k;
  const f0 = pupilPoint(g);
  const e = pose.mid.x + shiftX * cr - shiftY * sr - (a * f0.x + c * f0.y);
  const f = pose.mid.y + shiftX * sr + shiftY * cr - (b * f0.x + d * f0.y);
  const matrix: Matrix = [a, b, c, d, e, f];
  const hingeL = applyMatrix(matrix, g.templeAnchors[0]);
  const hingeR = applyMatrix(matrix, g.templeAnchors[1]);
  return {
    matrix,
    pxPerMm: k,
    arms: {
      // Nose turned toward +x → the image-left side of the head faces the camera.
      left: pose.yaw > ARM_YAW ? [hingeL, pose.earLeft] : null,
      right: pose.yaw < -ARM_YAW ? [hingeR, pose.earRight] : null,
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
