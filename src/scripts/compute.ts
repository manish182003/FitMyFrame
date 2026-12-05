/** Turns collected scan samples into results (pure-ish glue around src/lib/measure). */
import {
  aggregateFace,
  classifyFace,
  type FaceMeasurements,
  type ShapeScore,
} from '../lib/measure/faceShape';
import {
  DEFAULT_IRIS_MM,
  aggregatePd,
  frameToMm,
  type PdMode,
  type PdResult,
  type ScaleSource,
} from '../lib/measure/pd';
import { recommendFrameSize, type FrameSizeRecommendation } from '../lib/measure/frameSize';
import { median } from '../lib/measure/geometry';
import type { ScanOutcome } from './scanController';

export interface FitResult {
  face: FaceMeasurements | null;
  scores: ShapeScore[];
  pd: PdResult | null;
  faceWidthMm: number | null;
  innerCanthalMm: number | null;
  rec: FrameSizeRecommendation | null;
}

export function computeFit(
  o: ScanOutcome,
  scale: { source: ScaleSource; irisMm?: number; mode?: PdMode } = { source: 'iris' },
): FitResult {
  const irisMm = scale.irisMm ?? DEFAULT_IRIS_MM;
  const face = aggregateFace(o.faces);
  const scores = face ? classifyFace(face) : [];
  const irisPx = median(o.pdSamples.map((s) => s.irisPx));
  const mmPerPx = irisPx > 0 ? irisMm / irisPx : NaN;
  const faceWidthMm = face && Number.isFinite(mmPerPx) ? face.cheekPx * mmPerPx : null;
  const innerCanthalMm = face && Number.isFinite(mmPerPx) ? face.innerCanthalPx * mmPerPx : null;
  const pd =
    o.source === 'camera'
      ? aggregatePd(
          o.pdSamples.map((s) => frameToMm(s, { source: scale.source, irisMm })),
          { source: scale.source, mode: scale.mode ?? 'adult' },
        )
      : null;
  const rec = faceWidthMm
    ? recommendFrameSize({ faceWidthMm, pdMm: pd?.pd, innerCanthalMm: innerCanthalMm ?? undefined })
    : null;
  return { face, scores, pd, faceWidthMm, innerCanthalMm, rec };
}
