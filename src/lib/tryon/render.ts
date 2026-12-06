/**
 * Canvas renderer for the try-on (browser only). Draws the camera frame or photo, then the
 * temple arms and the frame front with the placement matrix. Nothing is uploaded or stored.
 */
import type { TryOnAsset } from './assets';
import type { Placement } from './placement';
import { STYLE_DEFS, type FrameGeometry, type FramePart, type Pt, type TryOnColor } from './styles';

let tortoise: CanvasPattern | null | undefined;

/**
 * Scene light (0 dark … 1 bright), sampled from a tiny copy of the camera frame every few
 * frames. Highlights and glare scale with it so the frame matches a dim webcam image instead
 * of looking pasted on.
 */
let sceneLight = 0.6;
let lightTick = 0;
let lightCanvas: HTMLCanvasElement | null = null;
function sampleLight(source: CanvasImageSource, w: number, h: number): void {
  if (lightTick++ % 12 !== 0) return;
  try {
    lightCanvas ??= document.createElement('canvas');
    lightCanvas.width = lightCanvas.height = 16;
    const g = lightCanvas.getContext('2d', { willReadFrequently: true });
    if (!g) return;
    // Center of the frame, where the face usually is.
    g.drawImage(source, w * 0.25, h * 0.2, w * 0.5, h * 0.6, 0, 0, 16, 16);
    const d = g.getImageData(0, 0, 16, 16).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;
    const now = sum / (d.length / 4) / 255;
    sceneLight += (now - sceneLight) * 0.5;
  } catch {
    /* tainted or not ready – keep the last value */
  }
}
const lightK = () => Math.min(1.1, Math.max(0.35, 0.25 + sceneLight * 1.1));

/** A small, seeded tortoiseshell texture (same look every time). */
function tortoisePattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (tortoise !== undefined) return tortoise;
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  if (!g) return (tortoise = null);
  g.fillStyle = '#5b3517';
  g.fillRect(0, 0, 96, 96);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tones = ['#2a160a', '#3b1f0c', '#8a5320', '#b5772f', '#d39a48'];
  for (let i = 0; i < 70; i++) {
    g.fillStyle = tones[Math.floor(rnd() * tones.length)]!;
    g.globalAlpha = 0.35 + rnd() * 0.5;
    g.beginPath();
    g.ellipse(rnd() * 96, rnd() * 96, 3 + rnd() * 12, 2 + rnd() * 7, rnd() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  tortoise = ctx.createPattern(c, 'repeat');
  // 96 px tile ≈ 12 mm on the frame
  tortoise?.setTransform(new DOMMatrix().scale(0.125));
  return tortoise;
}

const pathCache = new Map<string, Path2D>();
const path = (d: string): Path2D => {
  let p = pathCache.get(d);
  if (!p) {
    p = new Path2D(d);
    if (pathCache.size > 400) pathCache.clear();
    pathCache.set(d, p);
  }
  return p;
};

function rimPaint(ctx: CanvasRenderingContext2D, color: TryOnColor): string | CanvasPattern {
  if (color.id === 'tortoise') return tortoisePattern(ctx) ?? color.rim;
  return color.rim;
}

/** Contact shadow on the face below the frame, sized in millimeters (device px offsets). */
function setContactShadow(ctx: CanvasRenderingContext2D, pxPerMm: number, strength = 0.32): void {
  ctx.shadowColor = `rgba(0,0,0,${strength})`;
  ctx.shadowBlur = Math.max(2, 1.8 * pxPerMm);
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = Math.max(1, 2.2 * pxPerMm);
}

const noShadow = (ctx: CanvasRenderingContext2D) => {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
};

/** Glass: almost clear, slightly darker toward the edge, with one soft glare band. */
function drawLenses(ctx: CanvasRenderingContext2D, g: FrameGeometry, color: TryOnColor): void {
  const lenses = g.parts.filter((p) => p.role === 'lens');
  lenses.forEach((p, i) => {
    const c = g.lensCenters[i] ?? g.lensCenters[0];
    const w = g.lensWidthMm;
    const h = g.lensHeightMm;
    const lens = path(p.d);
    ctx.save();
    ctx.clip(lens);
    ctx.fillStyle = 'rgba(190, 210, 228, 0.06)';
    ctx.fill(lens);
    // Edge darkening: the lens edge is thicker and catches the rim's color.
    ctx.strokeStyle = color.id === 'tortoise' ? 'rgba(60,30,10,0.16)' : 'rgba(20,28,36,0.14)';
    ctx.lineWidth = 3.2;
    ctx.stroke(lens);
    // Diagonal glare band, top-left to bottom-right, on the upper half.
    const glare = ctx.createLinearGradient(c.x - w * 0.5, c.y - h * 0.5, c.x + w * 0.15, c.y + h * 0.2);
    glare.addColorStop(0, 'rgba(255,255,255,0)');
    glare.addColorStop(0.32, 'rgba(255,255,255,0)');
    const k = lightK();
    glare.addColorStop(0.42, `rgba(255,255,255,${(0.07 * k).toFixed(3)})`);
    glare.addColorStop(0.5, `rgba(255,255,255,${(0.025 * k).toFixed(3)})`);
    glare.addColorStop(0.58, `rgba(255,255,255,${(0.045 * k).toFixed(3)})`);
    glare.addColorStop(0.66, 'rgba(255,255,255,0)');
    ctx.fillStyle = glare;
    ctx.fill(lens);
    // Faint sheen near the top edge.
    const sheen = ctx.createLinearGradient(0, c.y - h / 2, 0, c.y);
    sheen.addColorStop(0, `rgba(255,255,255,${(0.06 * k).toFixed(3)})`);
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fill(lens);
    ctx.restore();
  });
}

/** Light from above: lighter top edge, darker underside – applied on top of any paint. */
function lightingGradient(ctx: CanvasRenderingContext2D, g: FrameGeometry, strong: boolean): CanvasGradient {
  const top = -g.lensHeightMm / 2 - 3;
  const bottom = g.lensHeightMm / 2 + 3;
  const grad = ctx.createLinearGradient(0, top, 0, bottom);
  const k = lightK();
  grad.addColorStop(0, `rgba(255,255,255,${((strong ? 0.32 : 0.18) * k).toFixed(3)})`);
  grad.addColorStop(0.3, 'rgba(255,255,255,0.04)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.06)');
  grad.addColorStop(1, `rgba(0,0,0,${strong ? 0.3 : 0.34})`);
  return grad;
}

function drawGeometry(
  ctx: CanvasRenderingContext2D,
  g: FrameGeometry,
  color: TryOnColor,
  pxPerMm: number,
): void {
  const acetate = g.kind === 'acetate';
  const rimless = g.kind === 'rimless';
  const metal = color.id === 'crystal' ? '#9ba2a9' : rimPaint(ctx, color);
  const lowerRim = color.metal ? color.rim : '#9ba2a9';
  const shiny = !acetate || color.metal;

  drawLenses(ctx, g, color);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const solid = g.parts.filter((p) => p.role !== 'lens');
  const paintOf = (p: FramePart): string | CanvasPattern => {
    if (p.role === 'brow') return color.metal ? '#1d1d1d' : rimPaint(ctx, color);
    if (rimless && p.role === 'rim') return 'rgba(120,130,140,0.55)';
    if (g.style === 'browline' && p.role === 'rim') return lowerRim;
    if (acetate) return rimPaint(ctx, color);
    return metal;
  };

  // 1. Groove: a thin dark line just inside each rim, where the lens sits in the frame.
  if (!rimless) {
    g.parts
      .filter((p) => p.role === 'lens')
      .forEach((p, i) => {
        const rim = solid.filter((q) => q.role === 'rim')[i];
        if (!rim) return;
        ctx.save();
        ctx.clip(path(p.d));
        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = rim.width + 0.7;
        ctx.stroke(path(p.d));
        ctx.restore();
      });
  }

  // 2. Base paint with a soft contact shadow on the face.
  setContactShadow(ctx, pxPerMm, rimless ? 0.18 : color.id === 'crystal' ? 0.2 : 0.32);
  for (const p of solid) {
    ctx.strokeStyle = paintOf(p);
    ctx.lineWidth = p.width;
    ctx.stroke(path(p.d));
  }
  noShadow(ctx);

  if (!rimless) {
    // 3. Lighting over the paint (works for solid colors and the tortoise pattern).
    ctx.strokeStyle = lightingGradient(ctx, g, shiny);
    for (const p of solid) {
      ctx.lineWidth = p.width;
      ctx.stroke(path(p.d));
    }
    // 4. Specular edge: a thin highlight on the upper half of each part.
    const spec = ctx.createLinearGradient(0, -g.lensHeightMm / 2 - 2, 0, 0);
    spec.addColorStop(0, `rgba(255,255,255,${((shiny ? 0.6 : 0.32) * lightK()).toFixed(3)})`);
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = spec;
    for (const p of solid) {
      const w = Math.max(0.18, p.width * (shiny ? 0.22 : 0.16));
      ctx.save();
      ctx.translate(0, -p.width * 0.22);
      ctx.lineWidth = w;
      ctx.stroke(path(p.d));
      ctx.restore();
    }
  }
  if (color.id === 'crystal' && acetate) {
    ctx.strokeStyle = 'rgba(80,90,100,0.5)';
    ctx.lineWidth = 0.3;
    for (const p of solid) if (p.role === 'rim') ctx.stroke(path(p.d));
  }

  // 5. Nose pads (metal and rimless frames rest on pads, not on the bridge).
  if (!acetate) {
    const B = g.bridgeMm;
    const H = g.lensHeightMm;
    for (const s of [-1, 1]) {
      const px = s * (B / 2 - 0.6);
      const py = H * 0.06;
      ctx.strokeStyle = 'rgba(150,155,160,0.9)';
      ctx.lineWidth = 0.45;
      ctx.beginPath();
      ctx.moveTo(s * (B / 2 + 0.8), -H * 0.2);
      ctx.quadraticCurveTo(s * (B / 2 - 0.2), -H * 0.08, px, py - 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(235,238,240,0.55)';
      ctx.strokeStyle = 'rgba(120,125,130,0.6)';
      ctx.lineWidth = 0.25;
      ctx.beginPath();
      ctx.ellipse(px, py, 1.3, 2.6, s * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 6. Hinge rivets on acetate fronts.
  if (acetate) {
    for (const a of g.templeAnchors) {
      const x = a.x - Math.sign(a.x) * 2.2;
      const grad = ctx.createRadialGradient(x - 0.2, a.y - 0.25, 0.05, x, a.y, 0.75);
      grad.addColorStop(0, '#f4f4f4');
      grad.addColorStop(0.6, '#a9adb2');
      grad.addColorStop(1, '#5d6166');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, a.y, 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A temple arm: tapers from the hinge and fades out where it passes behind the ear. */
function drawArm(
  ctx: CanvasRenderingContext2D,
  arm: [Pt, Pt],
  color: string,
  width: number,
  pxPerMm: number,
): void {
  const [h, e] = arm;
  const dx = e.x - h.x;
  const dy = e.y - h.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const nx = -dy / len;
  const ny = dx / len;
  const at = (t: number) => ({ x: h.x + dx * t, y: h.y + dy * t, w: (width / 2) * (1 - 0.65 * t) });
  const quad = (t0: number, t1: number) => {
    const p0 = at(t0);
    const p1 = at(t1);
    ctx.beginPath();
    ctx.moveTo(p0.x + nx * p0.w, p0.y + ny * p0.w);
    ctx.lineTo(p1.x + nx * p1.w, p1.y + ny * p1.w);
    ctx.lineTo(p1.x - nx * p1.w, p1.y - ny * p1.w);
    ctx.lineTo(p0.x - nx * p0.w, p0.y - ny * p0.w);
    ctx.closePath();
    ctx.fill();
  };
  ctx.save();
  ctx.fillStyle = color;
  setContactShadow(ctx, pxPerMm, 0.22);
  quad(0, 0.5);
  noShadow(ctx);
  // Fade out over the last half so the arm seems to pass along the head and behind the ear.
  const steps = 8;
  for (let i = 0; i < steps; i++) {
    ctx.globalAlpha = 0.9 * (1 - (i + 1) / (steps + 1));
    quad(0.5 + (0.4 * i) / steps, 0.5 + (0.4 * (i + 1)) / steps);
  }
  ctx.restore();
}

export interface SceneFrame {
  asset: TryOnAsset;
  color: TryOnColor;
  image?: HTMLImageElement | null;
}

export interface DrawOptions {
  mirror: boolean;
  placement: Placement | null;
  frame: SceneFrame;
}

/** Draws source + glasses onto `canvas` (resized to the source). */
export function drawScene(
  canvas: HTMLCanvasElement,
  source: CanvasImageSource,
  width: number,
  height: number,
  opts: DrawOptions,
): void {
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (opts.mirror) ctx.setTransform(-1, 0, 0, 1, width, 0);
  ctx.drawImage(source, 0, 0, width, height);
  const pl = opts.placement;
  if (!pl) return;
  sampleLight(source, width, height);
  // Match the camera's softness: webcam frames are never razor sharp, so neither is the frame.
  const soften = `blur(${Math.max(0.35, Math.min(1.1, width / 1100)).toFixed(2)}px)`;
  ctx.filter = soften;
  const { asset, color } = opts.frame;

  // Temple arms (image space), behind the front.
  const drawnAcetate = asset.kind === 'drawn' && asset.geometry.kind === 'acetate';
  const armColor =
    asset.kind !== 'drawn'
      ? '#2a2a2a'
      : color.id === 'tortoise'
        ? '#4a2a12'
        : color.id === 'crystal'
          ? drawnAcetate
            ? 'rgba(200,208,215,0.7)'
            : '#9ba2a9'
          : color.rim;
  const armWidth = Math.max(
    1.5,
    (asset.kind === 'drawn' ? Math.max(1.4, STYLE_DEFS[asset.geometry.style].rim) : 2.5) * pl.pxPerMm,
  );
  for (const arm of [pl.arms.left, pl.arms.right]) if (arm) drawArm(ctx, arm, armColor, armWidth, pl.pxPerMm);

  ctx.save();
  ctx.transform(...pl.matrix);
  if (asset.kind === 'drawn') drawGeometry(ctx, asset.geometry, color, pl.pxPerMm);
  else if (opts.frame.image?.complete && opts.frame.image.naturalWidth) {
    setContactShadow(ctx, pl.pxPerMm, 0.3);
    const r = asset.rect;
    ctx.drawImage(opts.frame.image, r.x, r.y, r.w, r.h);
  }
  ctx.restore();
  ctx.filter = 'none';
}
