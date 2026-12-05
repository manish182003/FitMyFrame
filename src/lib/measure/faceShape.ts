/**
 * Face-shape measurement and scoring. Pure; see docs/decisions.md §3.3 for the rules.
 * The prototype values are first-pass heuristics, not a calibrated model.
 */
import { LM, angleAt, derotate, dist, median, mid, type Point } from './geometry';

export const SHAPES = ['oval', 'round', 'square', 'oblong', 'heart', 'diamond', 'triangle'] as const;
export type FaceShape = (typeof SHAPES)[number];

export const SHAPE_LABELS: Record<FaceShape, string> = {
  oval: 'Oval',
  round: 'Round',
  square: 'Square',
  oblong: 'Oblong',
  heart: 'Heart',
  diamond: 'Diamond',
  triangle: 'Triangle',
};

export interface FaceRatios {
  /** face length / cheekbone width */
  lengthRatio: number;
  /** forehead width / cheekbone width */
  foreheadRatio: number;
  /** jaw width / cheekbone width */
  jawRatio: number;
  /** chin width / jaw width */
  chinRatio: number;
  /** mean jaw angle in degrees (smaller = more angular) */
  jawAngle: number;
}

export interface FaceMeasurements extends FaceRatios {
  lengthPx: number;
  cheekPx: number;
  foreheadPx: number;
  jawPx: number;
  chinPx: number;
  innerCanthalPx: number;
}

/** Measures one frame (pixel-space landmarks). Corrects head roll first. */
export function measureFace(pxRaw: readonly Point[]): FaceMeasurements {
  const eR = pxRaw[LM.outerEyeR]!;
  const eL = pxRaw[LM.outerEyeL]!;
  const angle = Math.atan2(eL.y - eR.y, eL.x - eR.x);
  const px = derotate(pxRaw, mid(eR, eL), angle);
  const p = (i: number) => px[i]!;

  const lengthPx = Math.abs(p(LM.chin).y - p(LM.top).y);
  const cheekPx = Math.abs(p(LM.cheekL).x - p(LM.cheekR).x);
  const foreheadPx = Math.abs(p(LM.foreheadL).x - p(LM.foreheadR).x);
  const jawPx = Math.abs(p(LM.jawL).x - p(LM.jawR).x);
  const chinPx = Math.abs(p(LM.chinL).x - p(LM.chinR).x);
  const innerCanthalPx = dist(p(LM.innerEyeR), p(LM.innerEyeL));
  const angR = angleAt(p(LM.ramusR), p(LM.jawR), p(LM.mandibleR));
  const angL = angleAt(p(LM.ramusL), p(LM.jawL), p(LM.mandibleL));

  return {
    lengthPx,
    cheekPx,
    foreheadPx,
    jawPx,
    chinPx,
    innerCanthalPx,
    lengthRatio: lengthPx / cheekPx,
    foreheadRatio: foreheadPx / cheekPx,
    jawRatio: jawPx / cheekPx,
    chinRatio: chinPx / jawPx,
    jawAngle: (angR + angL) / 2,
  };
}

/** Median of each field across frames. */
export function aggregateFace(list: readonly FaceMeasurements[]): FaceMeasurements | null {
  if (!list.length) return null;
  const keys = Object.keys(list[0]!) as (keyof FaceMeasurements)[];
  const out = {} as FaceMeasurements;
  for (const k of keys) out[k] = median(list.map((m) => m[k]));
  return out;
}

export const PROTOTYPES: Record<FaceShape, FaceRatios> = {
  oval: { lengthRatio: 1.3, foreheadRatio: 0.8, jawRatio: 0.74, chinRatio: 0.46, jawAngle: 132 },
  round: { lengthRatio: 1.12, foreheadRatio: 0.8, jawRatio: 0.8, chinRatio: 0.5, jawAngle: 141 },
  square: { lengthRatio: 1.12, foreheadRatio: 0.86, jawRatio: 0.87, chinRatio: 0.56, jawAngle: 120 },
  oblong: { lengthRatio: 1.46, foreheadRatio: 0.84, jawRatio: 0.82, chinRatio: 0.5, jawAngle: 126 },
  heart: { lengthRatio: 1.24, foreheadRatio: 0.9, jawRatio: 0.68, chinRatio: 0.38, jawAngle: 135 },
  diamond: { lengthRatio: 1.3, foreheadRatio: 0.72, jawRatio: 0.68, chinRatio: 0.4, jawAngle: 132 },
  triangle: { lengthRatio: 1.22, foreheadRatio: 0.72, jawRatio: 0.88, chinRatio: 0.52, jawAngle: 124 },
};

export const SPREAD: FaceRatios = {
  lengthRatio: 0.08,
  foreheadRatio: 0.05,
  jawRatio: 0.05,
  chinRatio: 0.07,
  jawAngle: 8,
};
export const WEIGHTS: FaceRatios = {
  lengthRatio: 1.2,
  foreheadRatio: 1,
  jawRatio: 1,
  chinRatio: 0.6,
  jawAngle: 0.8,
};

/**
 * Softens the scores. Face shape categories overlap and our ratios carry measurement noise
 * (beards, hair, camera angle), so a face between two prototypes should show both, not 97 / 2.
 * Ranking is unchanged; only the percentages are less extreme.
 */
export const SCORE_TEMPERATURE = 4;

export interface ShapeScore {
  shape: FaceShape;
  /** 0–100, all scores sum to ~100 */
  score: number;
}

export function classifyFace(m: FaceRatios): ShapeScore[] {
  const keys = Object.keys(SPREAD) as (keyof FaceRatios)[];
  const raw = SHAPES.map((shape) => {
    const p = PROTOTYPES[shape];
    let d2 = 0;
    for (const k of keys) d2 += WEIGHTS[k] * ((m[k] - p[k]) / SPREAD[k]) ** 2;
    return { shape, s: Math.exp((-0.5 * d2) / SCORE_TEMPERATURE) };
  });
  // If every shape is far away, fall back to relative distances so we still rank sensibly.
  const total = raw.reduce((a, r) => a + r.s, 0);
  let scored: ShapeScore[];
  if (total < 1e-12) {
    const dists = SHAPES.map((shape) => {
      const p = PROTOTYPES[shape];
      let d2 = 0;
      for (const k of keys) d2 += WEIGHTS[k] * ((m[k] - p[k]) / SPREAD[k]) ** 2;
      return { shape, d2 };
    });
    const minD = Math.min(...dists.map((d) => d.d2));
    const rel = dists.map((d) => ({
      shape: d.shape,
      s: Math.exp((-0.5 * (d.d2 - minD)) / SCORE_TEMPERATURE),
    }));
    const t2 = rel.reduce((a, r) => a + r.s, 0);
    scored = rel.map((r) => ({ shape: r.shape, score: (r.s / t2) * 100 }));
  } else {
    scored = raw.map((r) => ({ shape: r.shape, score: (r.s / total) * 100 }));
  }
  return scored.sort((a, b) => b.score - a.score);
}

/** Short, human explanation of the strongest signals behind a result. */
export function explainRatios(m: FaceRatios): string[] {
  const out: string[] = [];
  if (m.lengthRatio >= 1.38) out.push('Your face is clearly longer than it is wide.');
  else if (m.lengthRatio <= 1.18) out.push('Your face is almost as wide as it is long.');
  else out.push('Your face is a little longer than it is wide.');
  const fj = m.foreheadRatio - m.jawRatio;
  if (fj >= 0.12) out.push('Your forehead is noticeably wider than your jaw.');
  else if (fj <= -0.08) out.push('Your jaw is wider than your forehead.');
  else out.push('Your forehead and jaw are close in width.');
  if (m.foreheadRatio <= 0.75 && m.jawRatio <= 0.72)
    out.push('Your cheekbones are the widest part of your face.');
  if (m.jawAngle <= 124) out.push('Your jawline is fairly angular.');
  else if (m.jawAngle >= 138) out.push('Your jawline is soft and rounded.');
  if (m.chinRatio <= 0.38) out.push('Your chin is narrow or pointed.');
  return out;
}
