/** Styling guidance per face shape – shared by tools, shape pages and the frames finder. */
import type { FaceShape } from '../lib/measure/faceShape';

export type FrameStyle =
  | 'rectangle'
  | 'square'
  | 'round'
  | 'oval'
  | 'cat-eye'
  | 'aviator'
  | 'browline'
  | 'geometric'
  | 'wayfarer'
  | 'rimless';

export const FRAME_STYLE_LABELS: Record<FrameStyle, string> = {
  rectangle: 'Rectangle',
  square: 'Square',
  round: 'Round',
  oval: 'Oval',
  'cat-eye': 'Cat-eye',
  aviator: 'Aviator',
  browline: 'Browline',
  geometric: 'Geometric',
  wayfarer: 'Wayfarer',
  rimless: 'Rimless',
};

export interface ShapeAdvice {
  label: string;
  summary: string;
  best: FrameStyle[];
  avoid: FrameStyle[];
  why: string;
}

export const SHAPE_ADVICE: Record<FaceShape, ShapeAdvice> = {
  oval: {
    label: 'Oval',
    summary: 'Longer than wide, with a forehead slightly wider than a softly rounded jaw.',
    best: ['rectangle', 'wayfarer', 'square', 'browline', 'aviator', 'geometric'],
    avoid: [],
    why: 'Balanced proportions suit most styles. Keep the frame about as wide as the widest part of your face.',
  },
  round: {
    label: 'Round',
    summary: 'Length and width are close, with full cheeks and a soft, rounded jaw.',
    best: ['rectangle', 'square', 'wayfarer', 'browline', 'geometric'],
    avoid: ['round', 'oval'],
    why: 'Straight lines and corners add definition and make the face look a little longer.',
  },
  square: {
    label: 'Square',
    summary: 'Length and width are close, with a broad forehead and a strong, angular jaw.',
    best: ['round', 'oval', 'aviator', 'cat-eye', 'rimless'],
    avoid: ['square', 'rectangle'],
    why: 'Curved frames soften the strong angles of the jaw and forehead.',
  },
  oblong: {
    label: 'Oblong',
    summary: 'Clearly longer than wide, with fairly straight cheeks and similar forehead and jaw widths.',
    best: ['square', 'wayfarer', 'aviator', 'browline', 'round'],
    avoid: ['rimless'],
    why: 'Deep (tall) lenses and strong temples break up length and add width.',
  },
  heart: {
    label: 'Heart',
    summary: 'A wide forehead and cheekbones that taper to a narrow jaw and pointed chin.',
    best: ['oval', 'round', 'aviator', 'rimless'],
    avoid: ['browline', 'cat-eye'],
    why: 'Light or bottom-heavy frames balance a wider upper face; avoid heavy brow lines.',
  },
  diamond: {
    label: 'Diamond',
    summary: 'Cheekbones are the widest point, with a narrower forehead and a narrow jaw.',
    best: ['browline', 'cat-eye', 'oval', 'rimless'],
    avoid: ['geometric'],
    why: 'Frames with detail along the top widen the forehead and soften the cheekbones.',
  },
  triangle: {
    label: 'Triangle',
    summary: 'The jaw is wider than the forehead (sometimes called pear-shaped).',
    best: ['browline', 'cat-eye', 'aviator', 'wayfarer'],
    avoid: ['rimless', 'oval'],
    why: 'Top-heavy frames add width at the brow to balance a wider jaw.',
  },
};
