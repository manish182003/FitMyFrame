/**
 * Original, simplified hairstyle and beard illustrations drawn on the face outlines the detector
 * uses (faceOutline.ts). Parametric paths – no traced photos, no third-party art. Output is an SVG
 * string that uses currentColor, so it follows the light/dark theme.
 */
import { outlineFromRatios, type OutlineGeometry } from './faceOutline';
import { PROTOTYPES, type FaceShape } from '../measure/faceShape';

const f = (n: number) => n.toFixed(1);
const OX = 20; // face offset inside the 240×300 viewBox
const OY = 24;

interface Face extends OutlineGeometry {
  len: number;
  eyeY: number;
  mouthY: number;
  /** Half-width of the face outline at height y (piecewise linear approximation). */
  half: (y: number) => number;
}

function face(shape: FaceShape): Face {
  const g = outlineFromRatios(PROTOTYPES[shape]);
  const len = g.chin - g.top;
  const knots: [number, number][] = [
    [g.top, 0],
    [g.top + len * 0.03, g.forehead * 0.36],
    [g.foreheadY, g.forehead / 2],
    [g.cheekY, g.cheek / 2],
    [g.jawY, g.jaw / 2],
    [g.chin - len * 0.05, (g.jaw / 2) * 0.58],
    [g.chin, 0],
  ];
  const half = (y: number) => {
    if (y <= knots[0]![0]) return 0;
    for (let i = 1; i < knots.length; i++) {
      const [y1, w1] = knots[i]!;
      const [y0, w0] = knots[i - 1]!;
      if (y <= y1) return w0 + ((w1 - w0) * (y - y0)) / (y1 - y0);
    }
    return 0;
  };
  return { ...g, len, eyeY: g.top + len * 0.4, mouthY: g.top + len * 0.7, half };
}

// ---------------------------------------------------------------- hair

interface HairSpec {
  /** Height of the hair above the head top (mm-ish units). */
  vol: number;
  /** Horizontal offset of the highest point (quiffs lean forward/up on one side). */
  peak?: number;
  /** Extra width beside the face at temple level. */
  side: number;
  /** Where the side hair ends, as a fraction of face length from the top (0.2 = temples, 1 = chin). */
  length: number;
  /** Extra length below the chin when length ≥ 1. */
  below?: number;
  /** Fringe: none (hairline visible), straight, side-swept, curtain (center part). */
  fringe: 'none' | 'straight' | 'side' | 'curtain' | 'choppy';
  /** How low the fringe/hairline comes, as a fraction of face length. */
  fringeDepth: number;
  /** Wavy outer edge. */
  wavy?: boolean;
  /** Bun on top. */
  bun?: boolean;
  /** Hair pulled back (ponytail) – draws a tail behind one side. */
  tail?: boolean;
  /** Fade: very short sides drawn lighter. */
  fade?: boolean;
}

export const HAIR_LOOKS = {
  'textured-crop': { vol: 9, side: 3, length: 0.24, fringe: 'choppy', fringeDepth: 0.13 },
  'side-part': { vol: 12, side: 4, length: 0.27, fringe: 'side', fringeDepth: 0.07 },
  quiff: { vol: 26, peak: 8, side: 2, length: 0.24, fringe: 'none', fringeDepth: 0.05, fade: true },
  pompadour: { vol: 32, peak: 2, side: 2, length: 0.25, fringe: 'none', fringeDepth: 0.04, fade: true },
  'buzz-cut': { vol: 3, side: 1, length: 0.22, fringe: 'none', fringeDepth: 0.06 },
  'crew-cut': { vol: 8, side: 1, length: 0.22, fringe: 'none', fringeDepth: 0.06, fade: true },
  'slick-back': { vol: 14, side: 3, length: 0.26, fringe: 'none', fringeDepth: 0.03 },
  'messy-fringe': { vol: 14, side: 6, length: 0.32, fringe: 'choppy', fringeDepth: 0.16 },
  'medium-length': { vol: 14, side: 10, length: 0.6, fringe: 'side', fringeDepth: 0.1 },
  'curtain-bangs': { vol: 12, side: 10, length: 1, below: 40, fringe: 'curtain', fringeDepth: 0.2 },
  'long-layers': { vol: 14, side: 14, length: 1, below: 50, fringe: 'side', fringeDepth: 0.1 },
  'long-waves': { vol: 16, side: 18, length: 1, below: 48, fringe: 'curtain', fringeDepth: 0.08, wavy: true },
  bob: { vol: 12, side: 12, length: 0.82, fringe: 'side', fringeDepth: 0.08 },
  'blunt-bob': { vol: 10, side: 12, length: 0.78, fringe: 'straight', fringeDepth: 0.2 },
  lob: { vol: 12, side: 12, length: 1, below: 16, fringe: 'side', fringeDepth: 0.08 },
  pixie: { vol: 10, side: 4, length: 0.32, fringe: 'side', fringeDepth: 0.16 },
  shag: { vol: 18, side: 16, length: 1, below: 20, fringe: 'choppy', fringeDepth: 0.16, wavy: true },
  'side-swept-bangs': { vol: 12, side: 12, length: 1, below: 44, fringe: 'side', fringeDepth: 0.22 },
  'high-ponytail': { vol: 8, side: 1, length: 0.22, fringe: 'none', fringeDepth: 0.03, tail: true },
  'top-knot': { vol: 6, side: 1, length: 0.22, fringe: 'none', fringeDepth: 0.03, bun: true },
} satisfies Record<string, HairSpec>;
export type HairLookId = keyof typeof HAIR_LOOKS;

function hairPath(F: Face, s: HairSpec): string {
  const { cx, top, len } = F;
  const tw = F.forehead / 2 + s.side; // half-width at the temples
  const endY = s.length >= 1 ? F.chin + (s.below ?? 0) : top + len * s.length;
  const endHalf = s.length >= 1 ? Math.max(F.jaw / 2, F.cheek / 2) + s.side * 0.9 : F.half(endY) + s.side;
  const crown = top - s.vol;
  const px = cx + (s.peak ?? 0);
  // Outer contour, left bottom → over the top → right bottom.
  let outer = `M${f(cx - endHalf)},${f(endY)}`;
  if (s.wavy && s.length >= 0.6) {
    const steps = 4;
    for (let i = steps; i >= 1; i--) {
      const y0 = F.cheekY - 10 + ((endY - F.cheekY + 10) * (i - 1)) / steps;
      const w = tw + (endHalf - tw) * ((i - 1) / steps);
      outer += ` Q${f(cx - w - 8 * (i % 2 ? 1 : -1))},${f(y0 + (endY - F.cheekY) / steps / 2)} ${f(cx - w)},${f(y0)}`;
    }
  } else
    outer += ` C${f(cx - endHalf - 2)},${f((endY + F.foreheadY) / 2)} ${f(cx - tw - 2)},${f(F.foreheadY + 10)} ${f(cx - tw)},${f(F.foreheadY)}`;
  outer += ` C${f(cx - tw)},${f(top - s.vol * 0.4)} ${f(px - tw * 0.6)},${f(crown)} ${f(px)},${f(crown)}`;
  outer += ` C${f(px + tw * 0.6)},${f(crown)} ${f(cx + tw)},${f(top - s.vol * 0.4)} ${f(cx + tw)},${f(F.foreheadY)}`;
  if (s.wavy && s.length >= 0.6) {
    const steps = 4;
    for (let i = 1; i <= steps; i++) {
      const y1 = F.cheekY - 10 + ((endY - F.cheekY + 10) * i) / steps;
      const w = tw + (endHalf - tw) * (i / steps);
      outer += ` Q${f(cx + w + 8 * (i % 2 ? 1 : -1))},${f(y1 - (endY - F.cheekY) / steps / 2)} ${f(cx + w)},${f(y1)}`;
    }
  } else
    outer += ` C${f(cx + tw + 2)},${f(F.foreheadY + 10)} ${f(cx + endHalf + 2)},${f((endY + F.foreheadY) / 2)} ${f(cx + endHalf)},${f(endY)}`;
  // Inner contour back up the right side of the face, across the hairline/fringe, down the left.
  const fy = top + len * s.fringeDepth;
  const inY = Math.min(endY, F.foreheadY + 4);
  const innerHalf = (y: number) => Math.max(0, F.half(y) - 3);
  let inner = '';
  if (s.length > 0.3) {
    const y = Math.min(endY, F.jawY);
    inner += ` L${f(cx + innerHalf(y) - 4)},${f(endY)} L${f(cx + innerHalf(y) - 2)},${f(y)} L${f(cx + innerHalf(F.cheekY))},${f(F.cheekY)}`;
  } else inner += ` L${f(cx + innerHalf(endY) + 1)},${f(endY)}`;
  inner += ` L${f(cx + innerHalf(inY))},${f(inY)}`;
  const hw = F.forehead / 2 - 2;
  switch (s.fringe) {
    case 'straight':
      inner += ` L${f(cx + hw)},${f(fy)} L${f(cx - hw)},${f(fy)}`;
      break;
    case 'side':
      inner += ` Q${f(cx + hw * 0.6)},${f(fy - 2)} ${f(cx - hw * 0.25)},${f(top + len * 0.06)} Q${f(cx - hw * 0.8)},${f(fy * 0.5 + (top + len * 0.06) * 0.5)} ${f(cx - hw)},${f(fy)}`;
      break;
    case 'curtain':
      inner += ` Q${f(cx + hw * 0.5)},${f(fy - 4)} ${f(cx + 3)},${f(top + len * 0.05)} L${f(cx - 3)},${f(top + len * 0.05)} Q${f(cx - hw * 0.5)},${f(fy - 4)} ${f(cx - hw)},${f(fy)}`;
      break;
    case 'choppy': {
      const n = 7;
      for (let i = 0; i <= n; i++) {
        const x = cx + hw - (2 * hw * i) / n;
        inner += ` L${f(x)},${f(fy - (i % 2 ? 6 : 0))}`;
      }
      break;
    }
    default:
      inner += ` Q${f(cx + hw * 0.7)},${f(fy)} ${f(cx)},${f(fy)} Q${f(cx - hw * 0.7)},${f(fy)} ${f(cx - hw)},${f(inY - 2)}`;
  }
  inner += ` L${f(cx - innerHalf(inY))},${f(inY)}`;
  if (s.length > 0.3) {
    const y = Math.min(endY, F.jawY);
    inner += ` L${f(cx - innerHalf(F.cheekY))},${f(F.cheekY)} L${f(cx - innerHalf(y) + 2)},${f(y)} L${f(cx - innerHalf(y) + 4)},${f(endY)}`;
  } else inner += ` L${f(cx - innerHalf(endY) - 1)},${f(endY)}`;
  return `${outer}${inner} Z`;
}

function hairExtras(F: Face, s: HairSpec): string {
  let out = '';
  if (s.bun) out += `<ellipse cx="${f(F.cx)}" cy="${f(F.top - s.vol - 14)}" rx="20" ry="15" />`;
  if (s.tail)
    out += `<path d="M${f(F.cx + 8)},${f(F.top - s.vol + 2)} C${f(F.cx + 50)},${f(F.top - 30)} ${f(F.cx + F.cheek / 2 + 30)},${f(F.foreheadY)} ${f(F.cx + F.cheek / 2 + 16)},${f(F.jawY)} C${f(F.cx + F.cheek / 2 + 4)},${f(F.foreheadY + 10)} ${f(F.cx + 40)},${f(F.top - 4)} ${f(F.cx + 6)},${f(F.top - s.vol + 10)} Z" />`;
  return out;
}

// ---------------------------------------------------------------- beards

interface BeardSpec {
  /** Where the beard starts on the side of the face (fraction of face length from the top). */
  start: number;
  /** Extension below the chin. */
  below: number;
  /** Bottom shape. */
  bottom: 'round' | 'square' | 'point';
  /** Cheek coverage: full (connects to sideburns), jaw (thin strap), chin (chin area only), none. */
  cover: 'full' | 'strap' | 'chin' | 'none';
  /** Width of a chin-only beard relative to the mouth. */
  chinWidth?: number;
  mustache: 'none' | 'joined' | 'separate';
  opacity?: number;
}

export const BEARD_LOOKS = {
  stubble: { start: 0.42, below: 0, bottom: 'round', cover: 'full', mustache: 'joined', opacity: 0.28 },
  'short-boxed': { start: 0.42, below: 5, bottom: 'square', cover: 'full', mustache: 'joined' },
  'full-beard': { start: 0.4, below: 22, bottom: 'round', cover: 'full', mustache: 'joined' },
  'square-full-beard': { start: 0.4, below: 18, bottom: 'square', cover: 'full', mustache: 'joined' },
  'rounded-full-beard': { start: 0.42, below: 28, bottom: 'round', cover: 'full', mustache: 'joined' },
  ducktail: { start: 0.42, below: 28, bottom: 'point', cover: 'full', mustache: 'joined' },
  'chin-strap': { start: 0.4, below: 3, bottom: 'round', cover: 'strap', mustache: 'none' },
  goatee: { start: 0.66, below: 8, bottom: 'round', cover: 'chin', chinWidth: 1, mustache: 'none' },
  'circle-beard': {
    start: 0.66,
    below: 6,
    bottom: 'round',
    cover: 'chin',
    chinWidth: 1.2,
    mustache: 'joined',
  },
  'van-dyke': {
    start: 0.66,
    below: 16,
    bottom: 'point',
    cover: 'chin',
    chinWidth: 0.8,
    mustache: 'separate',
  },
  anchor: { start: 0.66, below: 12, bottom: 'point', cover: 'chin', chinWidth: 1.5, mustache: 'separate' },
  balbo: { start: 0.66, below: 8, bottom: 'square', cover: 'chin', chinWidth: 1.7, mustache: 'separate' },
  mustache: { start: 0.66, below: 0, bottom: 'round', cover: 'none', mustache: 'separate' },
  'clean-shaven': { start: 0.66, below: 0, bottom: 'round', cover: 'none', mustache: 'none' },
} satisfies Record<string, BeardSpec>;
export type BeardLookId = keyof typeof BEARD_LOOKS;

function beardPaths(F: Face, s: BeardSpec): string {
  const { cx, chin, len, mouthY } = F;
  const parts: string[] = [];
  const ext = (y: number) => {
    // How far the beard extends outside the face edge at height y.
    const t = Math.max(0, Math.min(1, (y - F.jawY) / (chin - F.jawY)));
    return 1.5 + t * 3;
  };
  const bottomY = chin + s.below;
  const mw = 14; // half mouth width
  if (s.cover === 'full' || s.cover === 'strap') {
    const y0 = F.top + len * s.start;
    const ys = [y0, F.cheekY + 6, F.jawY, chin - len * 0.05];
    let d = `M${f(cx - F.half(y0))},${f(y0)}`;
    for (const y of ys.slice(1)) d += ` L${f(cx - F.half(y) - ext(y))},${f(y)}`;
    // bottom
    const bw = Math.max((F.jaw / 2) * 0.58, 16) + 3;
    if (s.bottom === 'square') {
      const sw = Math.max(bw, (F.jaw / 2) * 0.78);
      d += ` L${f(cx - sw)},${f(bottomY)} L${f(cx + sw)},${f(bottomY)}`;
    } else if (s.bottom === 'point')
      d += ` Q${f(cx - bw)},${f(bottomY - 4)} ${f(cx)},${f(bottomY + 6)} Q${f(cx + bw)},${f(bottomY - 4)} ${f(cx + bw)},${f(chin - len * 0.05)}`;
    else
      d += ` Q${f(cx - bw)},${f(bottomY + 4)} ${f(cx)},${f(bottomY + 4)} Q${f(cx + bw)},${f(bottomY + 4)} ${f(cx + bw)},${f(chin - len * 0.05)}`;
    for (const y of ys.slice(1).reverse()) d += ` L${f(cx + F.half(y) + ext(y))},${f(y)}`;
    d += ` L${f(cx + F.half(y0))},${f(y0)}`;
    if (s.cover === 'strap') {
      // inner edge follows the jaw about 7 units inside
      for (const y of [F.jawY, chin - len * 0.05]) d += ` L${f(cx + F.half(y) - 7)},${f(y + 2)}`;
      d += ` Q${f(cx)},${f(chin - 4)} ${f(cx - F.half(chin - len * 0.05) + 7)},${f(chin - len * 0.05 + 2)}`;
      d += ` L${f(cx - F.half(F.jawY) + 7)},${f(F.jawY + 2)} L${f(cx - F.half(y0) + 6)},${f(y0)}`;
    } else {
      // cheek line down to the mouth, under the lower lip and back
      const cy = F.cheekY + len * 0.06;
      d += ` L${f(cx + F.half(y0) - 6)},${f(y0 + 4)} L${f(cx + F.half(cy) - 9)},${f(cy)}`;
      d += ` Q${f(cx + mw + 14)},${f(mouthY - 14)} ${f(cx + mw + 5)},${f(mouthY - 6)}`;
      d += ` L${f(cx + mw + 3)},${f(mouthY + 2)} Q${f(cx)},${f(mouthY + 12)} ${f(cx - mw - 3)},${f(mouthY + 2)}`;
      d += ` L${f(cx - mw - 5)},${f(mouthY - 6)} Q${f(cx - mw - 14)},${f(mouthY - 14)} ${f(cx - F.half(cy) + 9)},${f(cy)}`;
      d += ` L${f(cx - F.half(y0) + 6)},${f(y0 + 4)}`;
    }
    parts.push(`${d} Z`);
  } else if (s.cover === 'chin') {
    const w = mw * (s.chinWidth ?? 1);
    let d = `M${f(cx - w)},${f(mouthY + 4)}`;
    if (s.bottom === 'point')
      d += ` Q${f(cx - w)},${f(bottomY - 2)} ${f(cx)},${f(bottomY + 6)} Q${f(cx + w)},${f(bottomY - 2)} ${f(cx + w)},${f(mouthY + 4)}`;
    else if (s.bottom === 'square')
      d += ` L${f(cx - w + 2)},${f(bottomY)} L${f(cx + w - 2)},${f(bottomY)} L${f(cx + w)},${f(mouthY + 4)}`;
    else
      d += ` Q${f(cx - w)},${f(bottomY + 4)} ${f(cx)},${f(bottomY + 4)} Q${f(cx + w)},${f(bottomY + 4)} ${f(cx + w)},${f(mouthY + 4)}`;
    d += ` L${f(cx + mw - 2)},${f(mouthY + 4)} Q${f(cx)},${f(mouthY + 12)} ${f(cx - mw + 2)},${f(mouthY + 4)} Z`;
    parts.push(d);
    if (s.mustache === 'joined') {
      // connect the mustache down the mouth corners
      parts.push(
        `M${f(cx - mw - 4)},${f(mouthY - 8)} L${f(cx - mw - 1)},${f(mouthY - 8)} L${f(cx - mw + 1)},${f(mouthY + 6)} L${f(cx - mw - 4)},${f(mouthY + 6)} Z`,
        `M${f(cx + mw + 4)},${f(mouthY - 8)} L${f(cx + mw + 1)},${f(mouthY - 8)} L${f(cx + mw - 1)},${f(mouthY + 6)} L${f(cx + mw + 4)},${f(mouthY + 6)} Z`,
      );
    }
  }
  if (s.mustache !== 'none') {
    const my = mouthY - 7;
    parts.push(
      `M${f(cx - mw - 4)},${f(my + 4)} Q${f(cx - mw)},${f(my - 7)} ${f(cx)},${f(my - 5)} Q${f(cx + mw)},${f(my - 7)} ${f(cx + mw + 4)},${f(my + 4)} Q${f(cx)},${f(my - 1)} ${f(cx - mw - 4)},${f(my + 4)} Z`,
    );
  }
  return parts.map((d) => `<path d="${d}" />`).join('');
}

// ---------------------------------------------------------------- figure

function features(F: Face, opts: { mouth: boolean }): string {
  const pupil = (31.5 * F.cheek) / 138;
  const { cx, eyeY, len, mouthY } = F;
  return `<g fill="currentColor" opacity="0.75"><circle cx="${f(cx - pupil)}" cy="${f(eyeY)}" r="3.2"/><circle cx="${f(cx + pupil)}" cy="${f(eyeY)}" r="3.2"/></g>
<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.55"><path d="M${f(cx - pupil - 13)},${f(eyeY - 15)} q13,-6 26,0"/><path d="M${f(cx + pupil - 13)},${f(eyeY - 15)} q13,-6 26,0"/><path d="M${f(cx)},${f(eyeY + 10)} l-5,${f(len * 0.17)} h9"/>${opts.mouth ? `<path d="M${f(cx - 12)},${f(mouthY)} q12,6 24,0"/>` : ''}</g>`;
}

let count = 0;

/** A face of `shape` wearing a hairstyle or beard look. Returns a complete <svg> string. */
export function lookSvg(
  shape: FaceShape,
  kind: 'hair' | 'beard',
  id: string,
  opts: { title: string; className?: string },
): string {
  const F = face(shape);
  const tid = `look-${shape}-${id}-${++count}`;
  let layer: string;
  let base = '';
  if (kind === 'hair') {
    const s = HAIR_LOOKS[id as HairLookId] as HairSpec | undefined;
    if (!s) throw new Error(`Unknown hair look "${id}" (src/lib/art/hairArt.ts)`);
    layer = `<g fill="currentColor" opacity="${s.fade ? 0.78 : 0.82}"><path d="${hairPath(F, s)}"/>${hairExtras(F, s)}</g>`;
    if (s.fade)
      layer += `<g fill="currentColor" opacity="0.25"><path d="M${f(F.cx - F.forehead / 2 - 2)},${f(F.foreheadY)} L${f(F.cx - F.half(F.cheekY - 14) - 1)},${f(F.cheekY - 14)} L${f(F.cx - F.half(F.cheekY - 14) + 4)},${f(F.cheekY - 14)} L${f(F.cx - F.forehead / 2 + 4)},${f(F.foreheadY)} Z"/><path d="M${f(F.cx + F.forehead / 2 + 2)},${f(F.foreheadY)} L${f(F.cx + F.half(F.cheekY - 14) + 1)},${f(F.cheekY - 14)} L${f(F.cx + F.half(F.cheekY - 14) - 4)},${f(F.cheekY - 14)} L${f(F.cx + F.forehead / 2 - 4)},${f(F.foreheadY)} Z"/></g>`;
  } else {
    const s = BEARD_LOOKS[id as BeardLookId] as BeardSpec | undefined;
    if (!s) throw new Error(`Unknown beard look "${id}" (src/lib/art/hairArt.ts)`);
    layer = `<g fill="currentColor" opacity="${s.opacity ?? 0.8}">${beardPaths(F, s)}</g>`;
    // a neutral short cut so the head reads as a person
    base = `<g fill="currentColor" opacity="0.35"><path d="${hairPath(F, HAIR_LOOKS['side-part'])}"/></g>`;
  }
  return `<svg viewBox="0 0 240 300" role="img" aria-labelledby="${tid}" class="${opts.className ?? ''}" xmlns="http://www.w3.org/2000/svg"><title id="${tid}">${opts.title}</title><g transform="translate(${OX} ${OY})"><path d="${F.path}" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="2"/>${features(F, { mouth: true })}${base}${layer}</g></svg>`;
}

export const isHairLook = (id: string): id is HairLookId => id in HAIR_LOOKS;
export const isBeardLook = (id: string): id is BeardLookId => id in BEARD_LOOKS;
