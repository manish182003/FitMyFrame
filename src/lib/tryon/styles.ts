/**
 * The 12 built-in try-on frame styles: original, generic drawings (no brand designs, no
 * trademarked names). Geometry is in millimeters so the same data drives the server-side SVG
 * thumbnails and the live canvas renderer (Path2D accepts the same path strings).
 *
 * Frame coordinate system: x to the right of the image, y down, origin at the bridge center
 * on the line through both lens centers. The image-left lens is the wearer's right lens.
 */
import type { FrameStyle } from '../../data/shapeAdvice';

export const TRYON_STYLES = [
  'rectangle',
  'square',
  'round',
  'oval',
  'cat-eye',
  'aviator',
  'browline',
  'geometric',
  'oversized-square',
  'rimless',
  'd-frame',
  'butterfly',
] as const;
export type TryOnStyleId = (typeof TRYON_STYLES)[number];

export type FrameKind = 'acetate' | 'metal' | 'rimless';

interface StyleDef {
  label: string;
  description: string;
  kind: FrameKind;
  /** Default lens width, bridge and lens height (mm) – a typical medium size. */
  lens: number;
  bridge: number;
  height: number;
  /** Rim thickness (mm) */
  rim: number;
  /** Closest catalog frame shape (src/content.config.ts FRAME_SHAPES) */
  catalogShape: FrameStyle;
  defaultColor: TryOnColorId;
  lensPath: LensPath;
  bridgeKind: 'keyhole' | 'saddle' | 'double' | 'bar';
}

/** Maps local lens coordinates (x: negative = outer/temple side) to a path point string. */
type P = (x: number, y: number) => string;
type LensPath = (w: number, h: number, p: P) => string;

const K = 0.5523; // cubic Bézier circle constant

const ellipse: LensPath = (w, h, p) => {
  const a = w / 2;
  const b = h / 2;
  return [
    `M${p(-a, 0)}`,
    `C${p(-a, -b * K)} ${p(-a * K, -b)} ${p(0, -b)}`,
    `C${p(a * K, -b)} ${p(a, -b * K)} ${p(a, 0)}`,
    `C${p(a, b * K)} ${p(a * K, b)} ${p(0, b)}`,
    `C${p(-a * K, b)} ${p(-a, b * K)} ${p(-a, 0)}Z`,
  ].join('');
};

const roundedRect =
  (rFactor: number): LensPath =>
  (w, h, p) => {
    const a = w / 2;
    const b = h / 2;
    const r = Math.min(a, b) * rFactor;
    const k = r * (1 - K);
    return [
      `M${p(-a + r, -b)}`,
      `L${p(a - r, -b)}`,
      `C${p(a - k, -b)} ${p(a, -b + k)} ${p(a, -b + r)}`,
      `L${p(a, b - r)}`,
      `C${p(a, b - k)} ${p(a - k, b)} ${p(a - r, b)}`,
      `L${p(-a + r, b)}`,
      `C${p(-a + k, b)} ${p(-a, b - k)} ${p(-a, b - r)}`,
      `L${p(-a, -b + r)}`,
      `C${p(-a, -b + k)} ${p(-a + k, -b)} ${p(-a + r, -b)}Z`,
    ].join('');
  };

const catEye: LensPath = (w, h, p) =>
  [
    `M${p(w * 0.5, -h * 0.34)}`,
    `C${p(w * 0.2, -h * 0.5)} ${p(-w * 0.26, -h * 0.5)} ${p(-w * 0.5, -h * 0.62)}`,
    `C${p(-w * 0.54, -h * 0.12)} ${p(-w * 0.4, h * 0.5)} ${p(-w * 0.02, h * 0.5)}`,
    `C${p(w * 0.34, h * 0.5)} ${p(w * 0.52, h * 0.18)} ${p(w * 0.5, -h * 0.34)}Z`,
  ].join('');

const butterfly: LensPath = (w, h, p) =>
  [
    `M${p(w * 0.48, -h * 0.3)}`,
    `C${p(w * 0.12, -h * 0.54)} ${p(-w * 0.34, -h * 0.64)} ${p(-w * 0.52, -h * 0.52)}`,
    `C${p(-w * 0.56, -h * 0.02)} ${p(-w * 0.44, h * 0.5)} ${p(-w * 0.1, h * 0.5)}`,
    `C${p(w * 0.26, h * 0.52)} ${p(w * 0.5, h * 0.24)} ${p(w * 0.48, -h * 0.3)}Z`,
  ].join('');

/** Teardrop: flat-ish top, deepest point toward the nose side. */
const aviator: LensPath = (w, h, p) =>
  [
    `M${p(-w * 0.5, -h * 0.4)}`,
    `C${p(-w * 0.2, -h * 0.52)} ${p(w * 0.3, -h * 0.52)} ${p(w * 0.5, -h * 0.42)}`,
    `C${p(w * 0.56, -h * 0.02)} ${p(w * 0.4, h * 0.5)} ${p(w * 0.08, h * 0.5)}`,
    `C${p(-w * 0.32, h * 0.5)} ${p(-w * 0.56, h * 0.06)} ${p(-w * 0.5, -h * 0.4)}Z`,
  ].join('');

/** Flat top, rounded bottom (browline lower rim and the classic D-frame). */
const dShape: LensPath = (w, h, p) => {
  const a = w / 2;
  const b = h / 2;
  return [
    `M${p(-a, -b + 3)}`,
    `C${p(-a, -b + 1)} ${p(-a + 1, -b)} ${p(-a + 3, -b)}`,
    `L${p(a - 3, -b)}`,
    `C${p(a - 1, -b)} ${p(a, -b + 1)} ${p(a, -b + 3)}`,
    `C${p(a, b * 0.3)} ${p(a * 0.55, b)} ${p(-a * 0.05, b)}`,
    `C${p(-a * 0.7, b)} ${p(-a, b * 0.55)} ${p(-a, -b + 3)}Z`,
  ].join('');
};

/** Flat-sided octagon with softened joins. */
const geometric: LensPath = (w, h, p) => {
  const a = w / 2;
  const b = h / 2;
  return [
    `M${p(-a * 0.42, -b)}`,
    `L${p(a * 0.42, -b)}`,
    `L${p(a, -b * 0.4)}`,
    `L${p(a, b * 0.3)}`,
    `L${p(a * 0.5, b)}`,
    `L${p(-a * 0.5, b)}`,
    `L${p(-a, b * 0.3)}`,
    `L${p(-a, -b * 0.4)}Z`,
  ].join('');
};

export const STYLE_DEFS: Record<TryOnStyleId, StyleDef> = {
  rectangle: {
    label: 'Rectangle',
    description: 'Wider than deep with softened corners – a straight, structured line.',
    kind: 'acetate',
    lens: 53,
    bridge: 18,
    height: 36,
    rim: 3.2,
    catalogShape: 'rectangle',
    defaultColor: 'black',
    lensPath: roundedRect(0.38),
    bridgeKind: 'keyhole',
  },
  square: {
    label: 'Square',
    description: 'Nearly as deep as wide, with defined corners.',
    kind: 'acetate',
    lens: 51,
    bridge: 19,
    height: 44,
    rim: 3.4,
    catalogShape: 'square',
    defaultColor: 'tortoise',
    lensPath: roundedRect(0.3),
    bridgeKind: 'keyhole',
  },
  round: {
    label: 'Round',
    description: 'Circular lenses with a light, often metal rim.',
    kind: 'metal',
    lens: 48,
    bridge: 21,
    height: 45,
    rim: 1.4,
    catalogShape: 'round',
    defaultColor: 'gold',
    lensPath: ellipse,
    bridgeKind: 'saddle',
  },
  oval: {
    label: 'Oval',
    description: 'Soft, curved lenses that are wider than they are deep.',
    kind: 'acetate',
    lens: 52,
    bridge: 19,
    height: 37,
    rim: 2.8,
    catalogShape: 'oval',
    defaultColor: 'burgundy',
    lensPath: ellipse,
    bridgeKind: 'keyhole',
  },
  'cat-eye': {
    label: 'Cat-eye',
    description: 'The outer top corners sweep upward.',
    kind: 'acetate',
    lens: 52,
    bridge: 18,
    height: 38,
    rim: 3.4,
    catalogShape: 'cat-eye',
    defaultColor: 'black',
    lensPath: catEye,
    bridgeKind: 'keyhole',
  },
  aviator: {
    label: 'Aviator',
    description: 'Teardrop lenses with a double bridge on a thin metal frame.',
    kind: 'metal',
    lens: 56,
    bridge: 15,
    height: 47,
    rim: 1.2,
    catalogShape: 'aviator',
    defaultColor: 'gold',
    lensPath: aviator,
    bridgeKind: 'double',
  },
  browline: {
    label: 'Browline',
    description: 'A bold upper rim over a thin metal lower rim.',
    kind: 'metal',
    lens: 51,
    bridge: 20,
    height: 40,
    rim: 1.1,
    catalogShape: 'browline',
    defaultColor: 'black',
    lensPath: dShape,
    bridgeKind: 'bar',
  },
  geometric: {
    label: 'Geometric',
    description: 'Flat-sided, octagon-style lenses.',
    kind: 'metal',
    lens: 50,
    bridge: 20,
    height: 42,
    rim: 1.3,
    catalogShape: 'geometric',
    defaultColor: 'silver',
    lensPath: geometric,
    bridgeKind: 'saddle',
  },
  'oversized-square': {
    label: 'Oversized square',
    description: 'Big, deep square lenses with a thick rim.',
    kind: 'acetate',
    lens: 55,
    bridge: 18,
    height: 50,
    rim: 4,
    catalogShape: 'square',
    defaultColor: 'crystal',
    lensPath: roundedRect(0.34),
    bridgeKind: 'keyhole',
  },
  rimless: {
    label: 'Rimless',
    description: 'Lenses held only at the bridge and temples – barely there.',
    kind: 'rimless',
    lens: 52,
    bridge: 18,
    height: 34,
    rim: 0.9,
    catalogShape: 'rimless',
    defaultColor: 'silver',
    lensPath: roundedRect(0.6),
    bridgeKind: 'bar',
  },
  'd-frame': {
    label: 'Classic D-frame',
    description: 'A flat top line with a rounded lower edge – a timeless everyday shape.',
    kind: 'acetate',
    lens: 52,
    bridge: 19,
    height: 41,
    rim: 3.6,
    catalogShape: 'wayfarer',
    defaultColor: 'tortoise',
    lensPath: dShape,
    bridgeKind: 'keyhole',
  },
  butterfly: {
    label: 'Butterfly',
    description: 'Large lenses that flare up and out at the top – a bold, dramatic shape.',
    kind: 'acetate',
    lens: 55,
    bridge: 17,
    height: 46,
    rim: 3.4,
    catalogShape: 'cat-eye',
    defaultColor: 'burgundy',
    lensPath: butterfly,
    bridgeKind: 'keyhole',
  },
};

export const TRYON_COLORS = [
  { id: 'black', label: 'Black', rim: '#161616', metal: false },
  { id: 'tortoise', label: 'Tortoise', rim: '#5b3517', metal: false },
  { id: 'crystal', label: 'Clear crystal', rim: 'rgba(226,232,238,0.5)', metal: false },
  { id: 'navy', label: 'Navy', rim: '#1f2f55', metal: false },
  { id: 'burgundy', label: 'Burgundy', rim: '#6e1b2c', metal: false },
  { id: 'gold', label: 'Gold', rim: '#b8913b', metal: true },
  { id: 'silver', label: 'Silver', rim: '#9ba2a9', metal: true },
] as const;
export type TryOnColorId = (typeof TRYON_COLORS)[number]['id'];
export type TryOnColor = (typeof TRYON_COLORS)[number];

export const colorById = (id: string): TryOnColor => TRYON_COLORS.find((c) => c.id === id) ?? TRYON_COLORS[0];

export const isStyleId = (s: string | null | undefined): s is TryOnStyleId =>
  !!s && (TRYON_STYLES as readonly string[]).includes(s);

/** Closest drawn style for a catalog frame shape ("Try a similar style"). */
export function styleForCatalogShape(shape: FrameStyle): TryOnStyleId {
  if (shape === 'wayfarer') return 'd-frame';
  return isStyleId(shape) ? shape : 'rectangle';
}

/* ---------------------------------------------------------------------------------------- */

export interface Pt {
  x: number;
  y: number;
}

export type PartRole = 'lens' | 'rim' | 'bridge' | 'endpiece' | 'brow' | 'topbar';

export interface FramePart {
  role: PartRole;
  /** SVG path data in frame millimeters */
  d: string;
  /** Stroke width (mm); 0 for fill-only parts */
  width: number;
}

export interface FrameSize {
  lens: number;
  bridge: number;
  height: number;
}

/** Everything needed to place and draw one frame – also the shape of the try-on asset metadata. */
export interface FrameGeometry {
  style: TryOnStyleId;
  kind: FrameKind;
  totalWidthMm: number;
  lensWidthMm: number;
  bridgeMm: number;
  lensHeightMm: number;
  /** Where the bridge rests on the nose (frame mm) */
  bridgeAnchor: Pt;
  /** Boxed lens centers, image-left then image-right (frame mm) */
  lensCenters: [Pt, Pt];
  /** Hinge points where the temple arms start, image-left then image-right (frame mm) */
  templeAnchors: [Pt, Pt];
  /** Drawing bounds (frame mm) */
  bounds: { x: number; y: number; w: number; h: number };
  parts: FramePart[];
}

/** Total front width from the boxing numbers (same convention as the size calculator). */
export const totalWidthFor = (lens: number, bridge: number): number => 2 * lens + bridge + 10;

const f = (n: number) => (Math.round(n * 100) / 100).toString();

/** Builds the frame geometry for a style at a given size (defaults to the style's own size). */
export function buildFrame(style: TryOnStyleId, size?: Partial<FrameSize>): FrameGeometry {
  const def = STYLE_DEFS[style];
  const L = size?.lens ?? def.lens;
  const B = size?.bridge ?? def.bridge;
  // Keep the style's proportions when only the lens width changes.
  const H = size?.height ?? Math.round((def.height * L) / def.lens);
  const r = def.rim;
  const total = totalWidthFor(L, B);
  const cxL = -(B / 2 + L / 2);
  const cxR = B / 2 + L / 2;
  const parts: FramePart[] = [];

  for (const [cx, s] of [
    [cxL, -1],
    [cxR, 1],
  ] as const) {
    // Local x is negative toward the temple; mirror for the image-right lens.
    const p: P = (x, y) => `${f(cx - s * x)},${f(y)}`;
    const d = def.lensPath(L, H, p);
    parts.push({ role: 'lens', d, width: 0 });
    if (def.kind === 'rimless') {
      parts.push({ role: 'rim', d, width: 0.35 });
    } else if (style === 'browline') {
      parts.push({ role: 'rim', d, width: r });
      // Bold upper "brow" over the top edge, slightly lifted at the temple.
      const top = -H / 2;
      parts.push({
        role: 'brow',
        d: `M${p(-L / 2 - 1.5, top + 3.5)}C${p(-L / 2 - 1, top - 0.5)} ${p(-L / 4, top - 1.5)} ${p(0, top - 1)}C${p(L / 4, top - 0.8)} ${p(L / 2, top + 0.2)} ${p(L / 2 + 0.6, top + 2.2)}`,
        width: 5,
      });
    } else {
      parts.push({ role: 'rim', d, width: r });
    }
  }

  // Bridge
  const yb = -H * 0.24;
  const inner = B / 2 + (def.kind === 'acetate' ? r * 0.2 : 0.4);
  if (def.bridgeKind === 'keyhole') {
    parts.push({
      role: 'bridge',
      d: `M${f(-inner)},${f(yb)}C${f(-B / 4)},${f(yb - H * 0.16)} ${f(B / 4)},${f(yb - H * 0.16)} ${f(inner)},${f(yb)}`,
      width: r * 1.05,
    });
  } else if (def.bridgeKind === 'saddle') {
    parts.push({
      role: 'bridge',
      d: `M${f(-inner)},${f(yb + 1)}C${f(-B / 4)},${f(yb - H * 0.12)} ${f(B / 4)},${f(yb - H * 0.12)} ${f(inner)},${f(yb + 1)}`,
      width: Math.max(1.4, r),
    });
  } else if (def.bridgeKind === 'double') {
    parts.push({
      role: 'bridge',
      d: `M${f(-inner)},${f(yb)}C${f(-B / 4)},${f(yb - H * 0.1)} ${f(B / 4)},${f(yb - H * 0.1)} ${f(inner)},${f(yb)}`,
      width: 1.5,
    });
    const yt = -H * 0.49;
    parts.push({
      role: 'topbar',
      d: `M${f(-B / 2 - L * 0.18)},${f(yt)}C${f(-B / 4)},${f(yt - 1.2)} ${f(B / 4)},${f(yt - 1.2)} ${f(B / 2 + L * 0.18)},${f(yt)}`,
      width: 1.4,
    });
  } else {
    parts.push({
      role: 'bridge',
      d: `M${f(-inner)},${f(yb)}C${f(-B / 4)},${f(yb - H * 0.08)} ${f(B / 4)},${f(yb - H * 0.08)} ${f(inner)},${f(yb)}`,
      width: def.kind === 'rimless' ? 1.3 : 1.6,
    });
  }

  // Endpieces (lens edge → hinge)
  const yh = style === 'cat-eye' ? -H * 0.52 : style === 'butterfly' ? -H * 0.46 : -H * 0.3;
  const outer = B / 2 + L;
  const hinge = total / 2;
  const endW = def.kind === 'acetate' ? r * 1.1 : 1.6;
  for (const s of [-1, 1]) {
    parts.push({
      role: 'endpiece',
      d: `M${f(s * (outer - 1.5))},${f(yh)}L${f(s * hinge)},${f(yh)}`,
      width: endW,
    });
  }

  const pad = Math.max(r, 2.5) + 2;
  const flare = style === 'butterfly' || style === 'cat-eye' ? H * 0.14 : 0;
  return {
    style,
    kind: def.kind,
    totalWidthMm: total,
    lensWidthMm: L,
    bridgeMm: B,
    lensHeightMm: H,
    bridgeAnchor: { x: 0, y: yb },
    lensCenters: [
      { x: cxL, y: 0 },
      { x: cxR, y: 0 },
    ],
    templeAnchors: [
      { x: -hinge, y: yh },
      { x: hinge, y: yh },
    ],
    bounds: {
      x: -hinge - pad,
      y: -H / 2 - pad - flare - (style === 'browline' ? 3 : 0),
      w: total + 2 * pad,
      h: H + 2 * pad + flare + (style === 'browline' ? 3 : 0),
    },
    parts,
  };
}

let svgCount = 0;

/** Inner SVG markup (defs + paths, in frame mm) – embed in any SVG with a transform. */
export function frameGeometryMarkup(g: FrameGeometry, color: TryOnColor): string {
  const id = `tf-${g.style}-${color.id}-${++svgCount}`;
  const rimPaint = color.id === 'tortoise' ? `url(#${id}-tt)` : color.rim;
  const defs =
    color.id === 'tortoise'
      ? `<defs><pattern id="${id}-tt" patternUnits="userSpaceOnUse" width="9" height="7"><rect width="9" height="7" fill="#5b3517"/><circle cx="2" cy="2" r="1.6" fill="#a8692c"/><circle cx="6.5" cy="4.5" r="1.9" fill="#2a160a"/><circle cx="5" cy="1" r="0.8" fill="#c98a3d"/></pattern></defs>`
      : '';
  const browPaint = color.metal ? '#1d1d1d' : rimPaint;
  // Metal frames take the color (painted metal); "clear" is not a metal finish, so show silver.
  const metalPaint = color.id === 'crystal' ? '#9ba2a9' : rimPaint;
  const lowerRim = color.metal ? color.rim : '#9ba2a9';
  const body = g.parts
    .map((p) => {
      if (p.role === 'lens') return `<path d="${p.d}" fill="rgb(160 190 215 / 0.12)" stroke="none"/>`;
      const paint =
        p.role === 'brow'
          ? browPaint
          : g.style === 'browline' && p.role === 'rim'
            ? lowerRim
            : g.kind === 'rimless' && p.role === 'rim'
              ? 'rgb(120 130 140 / 0.7)'
              : g.kind === 'acetate'
                ? rimPaint
                : metalPaint;
      const line = `<path d="${p.d}" fill="none" stroke="${paint}" stroke-width="${f(p.width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      // Clear frames need a visible edge on light backgrounds.
      return color.id === 'crystal' && p.role === 'rim' && g.kind === 'acetate'
        ? `${line}<path d="${p.d}" fill="none" stroke="rgb(110 120 130 / 0.55)" stroke-width="0.35"/>`
        : line;
    })
    .join('');
  return defs + body;
}

/** Static SVG for thumbnails, cards and illustrations (server or client). */
export function frameGeometrySvg(
  g: FrameGeometry,
  color: TryOnColor,
  opts: { title?: string; className?: string } = {},
): string {
  const { x, y, w, h } = g.bounds;
  const inner = frameGeometryMarkup(g, color);
  const title = opts.title ? `<title>${opts.title}</title>` : '';
  const role = opts.title ? 'role="img"' : 'aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(x)} ${f(y)} ${f(w)} ${f(h)}" ${role} class="${opts.className ?? ''}">${title}${inner}</svg>`;
}
