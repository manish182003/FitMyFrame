import { LM, dist, type Point } from './geometry';

export interface HeadPose {
  /** Degrees. Positive/negative sign is not meaningful for our checks – we use magnitudes. */
  yaw: number;
  pitch: number;
  roll: number;
  source: 'matrix' | 'landmarks';
}

export const POSE_LIMITS = { yaw: 8, pitch: 12, roll: 10 } as const;

/**
 * Euler angles from MediaPipe's 4x4 facial transformation matrix (column-major `data`).
 * R = Rz(roll)·Ry(yaw)·Rx(pitch) convention.
 */
export function poseFromMatrix(data: ArrayLike<number>): HeadPose {
  const r = (row: number, col: number) => data[col * 4 + row] ?? 0;
  const r00 = r(0, 0);
  const r10 = r(1, 0);
  const r20 = r(2, 0);
  const r21 = r(2, 1);
  const r22 = r(2, 2);
  const deg = 180 / Math.PI;
  return {
    yaw: Math.asin(Math.max(-1, Math.min(1, -r20))) * deg,
    pitch: Math.atan2(r21, r22) * deg,
    roll: Math.atan2(r10, r00) * deg,
    source: 'matrix',
  };
}

/**
 * Landmark-only fallback (pixel-space points). Roll from the eye line; yaw from nose-tip
 * asymmetry between the cheek edges; pitch from the nose-tip position between forehead and chin.
 */
export function poseFromLandmarks(px: readonly Point[]): HeadPose {
  const eR = px[LM.outerEyeR]!;
  const eL = px[LM.outerEyeL]!;
  const roll = (Math.atan2(eL.y - eR.y, eL.x - eR.x) * 180) / Math.PI;
  const nose = px[LM.noseTip]!;
  const dR = dist(nose, px[LM.cheekR]!);
  const dL = dist(nose, px[LM.cheekL]!);
  const asym = (dL - dR) / (dL + dR); // ~ sin(yaw) for a roughly cylindrical face
  const yaw = (Math.asin(Math.max(-1, Math.min(1, asym * 1.6))) * 180) / Math.PI;
  const up = dist(nose, px[LM.top]!);
  const down = dist(nose, px[LM.chin]!);
  // Neutral ratio ≈ 1.15 for the canonical mesh; deviations approximate pitch.
  const pitch = ((up / down - 1.15) / 1.15) * 60;
  return { yaw, pitch, roll, source: 'landmarks' };
}

export interface PoseCheck {
  ok: boolean;
  issue: 'turn' | 'tilt' | 'nod' | null;
}

export function checkPose(p: HeadPose, limits = POSE_LIMITS): PoseCheck {
  if (Math.abs(p.yaw) > limits.yaw) return { ok: false, issue: 'turn' };
  if (Math.abs(p.roll) > limits.roll) return { ok: false, issue: 'tilt' };
  if (Math.abs(p.pitch) > limits.pitch) return { ok: false, issue: 'nod' };
  return { ok: true, issue: null };
}
