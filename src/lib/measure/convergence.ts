/**
 * Convergence and near-PD geometry. See docs/decisions.md §3.2 for the derivation.
 *
 * When you look at a camera at distance D, both eyes rotate inward about their centres of
 * rotation, so the pupils sit closer together than when you look far away.
 */

/** Distance from corneal apex to the eye's centre of rotation (mm). */
export const CENTER_OF_ROTATION_MM = 13.5;
/** Distance from the centre of rotation to the entrance pupil (mm). */
export const PUPIL_RADIUS_MM = 10.5;
/** Typical back vertex distance – lens to cornea (mm). */
export const VERTEX_MM = 12;

/**
 * Corrects a PD measured while fixating a target at `distanceMm` (from the corneal plane)
 * to the distance (far) PD. Fixed-point iteration converges in a few steps.
 */
export function correctForConvergence(measuredPd: number, distanceMm: number): number {
  if (!Number.isFinite(distanceMm) || distanceMm <= 0) return measuredPd;
  let pd = measuredPd;
  for (let i = 0; i < 6; i++) {
    const theta = Math.atan(pd / 2 / (distanceMm + CENTER_OF_ROTATION_MM));
    pd = measuredPd + 2 * PUPIL_RADIUS_MM * Math.sin(theta);
  }
  return pd;
}

/** Near PD at the spectacle plane for a reading distance (mm, measured from the spectacle plane). */
export function nearPd(distancePd: number, workingDistanceMm = 400): number {
  const toCentre = VERTEX_MM + CENTER_OF_ROTATION_MM;
  return (distancePd * workingDistanceMm) / (workingDistanceMm + toCentre);
}

/**
 * Estimated camera-to-face distance (mm) from a known object size (iris or card), its size in
 * pixels, the image width and the camera's horizontal field of view.
 */
export function estimateDistanceMm(
  objectMm: number,
  objectPx: number,
  imageWidthPx: number,
  hfovDeg = 60,
): number {
  if (objectPx <= 0 || imageWidthPx <= 0) return NaN;
  const fPx = imageWidthPx / 2 / Math.tan((hfovDeg * Math.PI) / 360);
  return (fPx * objectMm) / objectPx;
}
