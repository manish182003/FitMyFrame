/**
 * Bank/ID card calibration. ISO/IEC 7810 ID-1 cards measure 85.60 × 53.98 mm.
 * The user marks the card's left and right edges on a still frame; the card is held flat
 * against the forehead, about 12 mm in front of the eye plane.
 */
export const CARD_WIDTH_MM = 85.6;
export const CARD_HEIGHT_MM = 53.98;
/** How far the card sits in front of the pupils when held against the brow (mm). */
export const CARD_TO_EYE_PLANE_MM = 12;

export interface CardCalibration {
  /** mm per pixel at the plane of the pupils. */
  mmPerPxEye: number;
  /** Personal iris diameter derived from the card (mm), reused for live frames. */
  irisMm: number;
}

/**
 * @param cardWidthPx  card width in image pixels (between the two marked edges)
 * @param irisPx       iris diameter in pixels on the same still frame
 * @param cameraDistanceMm estimated distance from camera to the card plane
 */
export function calibrateWithCard(
  cardWidthPx: number,
  irisPx: number,
  cameraDistanceMm: number,
): CardCalibration {
  if (cardWidthPx <= 0) throw new Error('Card width must be positive');
  const mmPerPxCard = CARD_WIDTH_MM / cardWidthPx;
  const d = Number.isFinite(cameraDistanceMm) && cameraDistanceMm > 0 ? cameraDistanceMm : 400;
  // The eyes are further away than the card, so each pixel covers more millimetres there.
  const mmPerPxEye = mmPerPxCard * ((d + CARD_TO_EYE_PLANE_MM) / d);
  return { mmPerPxEye, irisMm: irisPx * mmPerPxEye };
}

/** Plausible human iris diameter range (mm) – used to reject bad card marks. */
export const IRIS_PLAUSIBLE_MM = { min: 10.0, max: 13.2 } as const;

export function isPlausibleIris(irisMm: number): boolean {
  return irisMm >= IRIS_PLAUSIBLE_MM.min && irisMm <= IRIS_PLAUSIBLE_MM.max;
}
