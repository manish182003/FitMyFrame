/**
 * Try-on assets. A frame can be tried on in two ways:
 *  1. A product image (front view, transparent PNG or SVG) with metadata – only when the
 *     metadata says `tryOnReady: true` (clean, straight-on, background removed).
 *  2. Otherwise the closest built-in drawn style, at the catalog frame's own size
 *     ("Try a similar style").
 * Format documented in docs/try-on-assets.md.
 */
import type { FrameStyle } from '../../data/shapeAdvice';
import { buildFrame, styleForCatalogShape, type FrameGeometry, type Pt, type TryOnStyleId } from './styles';

/** Metadata for a product image (image pixel coordinates, origin top-left). */
export interface TryOnAssetMeta {
  frameId: string;
  totalWidthMm: number;
  lensWidthMm: number;
  bridgeMm: number;
  lensHeightMm: number;
  bridgeAnchor: Pt;
  lensCenters: [Pt, Pt];
  templeAnchors: [Pt, Pt];
  tryOnReady: boolean;
  /** Same-origin image URL (PNG with alpha, or SVG) */
  image: string;
  imageWidthPx: number;
  imageHeightPx: number;
}

/** A product image converted to frame millimeters, ready for placement. */
export interface ImageAsset {
  kind: 'image';
  frameId: string;
  image: string;
  totalWidthMm: number;
  lensHeightMm: number;
  lensCenters: [Pt, Pt];
  templeAnchors: [Pt, Pt];
  /** Where to draw the image in frame mm */
  rect: { x: number; y: number; w: number; h: number };
}

export interface DrawnAsset {
  kind: 'drawn';
  geometry: FrameGeometry;
}

export type TryOnAsset = ImageAsset | DrawnAsset;

export interface MetaProblem {
  field: string;
  message: string;
}

/** Validates product-image metadata. An empty list means it can be used for try-on. */
export function validateAssetMeta(m: TryOnAssetMeta): MetaProblem[] {
  const out: MetaProblem[] = [];
  if (!m.tryOnReady) out.push({ field: 'tryOnReady', message: 'not marked as try-on ready' });
  if (!m.image) out.push({ field: 'image', message: 'missing image' });
  if (!(m.totalWidthMm >= 100 && m.totalWidthMm <= 170))
    out.push({ field: 'totalWidthMm', message: 'must be 100–170 mm' });
  if (!(m.lensHeightMm >= 20 && m.lensHeightMm <= 65))
    out.push({ field: 'lensHeightMm', message: 'must be 20–65 mm' });
  const [tl, tr] = m.templeAnchors;
  if (!(tr.x > tl.x))
    out.push({ field: 'templeAnchors', message: 'right hinge must be right of left hinge' });
  const [cl, cr] = m.lensCenters;
  if (!(cl.x < m.bridgeAnchor.x && m.bridgeAnchor.x < cr.x))
    out.push({ field: 'bridgeAnchor', message: 'must sit between the lens centers' });
  for (const p of [m.bridgeAnchor, ...m.lensCenters, ...m.templeAnchors])
    if (p.x < 0 || p.y < 0 || p.x > m.imageWidthPx || p.y > m.imageHeightPx)
      out.push({ field: 'anchors', message: 'anchor outside the image' });
  return out;
}

/** Converts image-pixel metadata to frame millimeters (origin at the bridge anchor). */
export function imageAssetFromMeta(m: TryOnAssetMeta): ImageAsset | null {
  if (validateAssetMeta(m).length) return null;
  // The hinge-to-hinge distance in the image equals the frame's total front width.
  const mmPerImgPx = m.totalWidthMm / (m.templeAnchors[1].x - m.templeAnchors[0].x);
  const toMm = (p: Pt): Pt => ({
    x: (p.x - m.bridgeAnchor.x) * mmPerImgPx,
    y: (p.y - m.bridgeAnchor.y) * mmPerImgPx,
  });
  return {
    kind: 'image',
    frameId: m.frameId,
    image: m.image,
    totalWidthMm: m.totalWidthMm,
    lensHeightMm: m.lensHeightMm,
    lensCenters: [toMm(m.lensCenters[0]), toMm(m.lensCenters[1])],
    templeAnchors: [toMm(m.templeAnchors[0]), toMm(m.templeAnchors[1])],
    rect: {
      x: -m.bridgeAnchor.x * mmPerImgPx,
      y: -m.bridgeAnchor.y * mmPerImgPx,
      w: m.imageWidthPx * mmPerImgPx,
      h: m.imageHeightPx * mmPerImgPx,
    },
  };
}

/** The catalog fields try-on needs (src/content/frames/frames.json). */
export interface CatalogFrameLike {
  id: string;
  name: string;
  shape: FrameStyle;
  lens_width: number;
  bridge: number;
  lens_height: number | null;
  try_on?: Omit<
    TryOnAssetMeta,
    'frameId' | 'totalWidthMm' | 'lensWidthMm' | 'bridgeMm' | 'lensHeightMm'
  > | null;
  total_width: number | null;
}

export interface CatalogTryOn {
  frameId: string;
  name: string;
  /** true = the real product image is used; false = a similar drawn style */
  exact: boolean;
  style: TryOnStyleId;
  asset: TryOnAsset;
  totalWidthMm: number;
}

/** Picks the product image when it is try-on ready, otherwise the closest drawn style at the same size. */
export function tryOnForCatalogFrame(f: CatalogFrameLike): CatalogTryOn {
  const style = styleForCatalogShape(f.shape);
  const total = f.total_width ?? 2 * f.lens_width + f.bridge + 10;
  if (f.try_on?.tryOnReady && f.lens_height) {
    const img = imageAssetFromMeta({
      ...f.try_on,
      frameId: f.id,
      totalWidthMm: total,
      lensWidthMm: f.lens_width,
      bridgeMm: f.bridge,
      lensHeightMm: f.lens_height,
    });
    if (img) return { frameId: f.id, name: f.name, exact: true, style, asset: img, totalWidthMm: total };
  }
  const geometry = buildFrame(style, {
    lens: f.lens_width,
    bridge: f.bridge,
    ...(f.lens_height ? { height: f.lens_height } : {}),
  });
  return {
    frameId: f.id,
    name: f.name,
    exact: false,
    style,
    asset: { kind: 'drawn', geometry },
    totalWidthMm: geometry.totalWidthMm,
  };
}
