import { describe, expect, it } from 'vitest';
import { LM, type Point } from '../../src/lib/measure/geometry';
import { PROTOTYPES } from '../../src/lib/measure/faceShape';
import {
  ARM_YAW,
  EAR_LEFT_IMG,
  EAR_RIGHT_IMG,
  applyMatrix,
  facePoseFromLandmarks,
  axesFromAngles,
  headAxes3d,
  irisImpliedPdMm,
  faceWidthMm,
  fitHint,
  placeFrame,
  pupilPoint,
  scaleFromPose,
} from '../../src/lib/tryon/placement';
import {
  STYLE_DEFS,
  TRYON_STYLES,
  buildFrame,
  frameGeometrySvg,
  colorById,
  styleForCatalogShape,
} from '../../src/lib/tryon/styles';
import { imageAssetFromMeta, tryOnForCatalogFrame, validateAssetMeta } from '../../src/lib/tryon/assets';
import { OneEuroFilter } from '../../src/lib/tryon/oneEuro';
import { syntheticFace } from './synthetic';

const deg = (r: number) => (r * 180) / Math.PI;

/** A front-facing synthetic face with irises (pupils `ipd` px apart, iris `iris` px). */
function face(opts: { ipd?: number; iris?: number; rollDeg?: number; noseShift?: number } = {}): Point[] {
  const ipd = opts.ipd ?? 120;
  const iris = opts.iris ?? 22;
  const pts = syntheticFace(PROTOTYPES.oval, { w: 280 }).map((p) => ({ ...p }));
  const cx = 640;
  const cy = 330;
  const r = iris / 2;
  const set = (i: number, x: number, y: number) => (pts[i] = { x, y, z: 0 });
  const eyes: [number, number, readonly number[]][] = [
    [LM.rightIrisCenter, cx - ipd / 2, LM.rightIris],
    [LM.leftIrisCenter, cx + ipd / 2, LM.leftIris],
  ];
  for (const [c, x, ring] of eyes) {
    set(c, x, cy);
    set(ring[0]!, x + r, cy);
    set(ring[1]!, x, cy - r);
    set(ring[2]!, x - r, cy);
    set(ring[3]!, x, cy + r);
  }
  set(EAR_LEFT_IMG, cx - 140, cy);
  set(EAR_RIGHT_IMG, cx + 140, cy);
  if (opts.noseShift) pts[LM.noseTip] = { ...pts[LM.noseTip]!, x: pts[LM.noseTip]!.x + opts.noseShift };
  if (!opts.rollDeg) return pts;
  const a = (opts.rollDeg * Math.PI) / 180;
  return pts.map((p) => ({
    x: cx + (p.x - cx) * Math.cos(a) - (p.y - cy) * Math.sin(a),
    y: cy + (p.x - cx) * Math.sin(a) + (p.y - cy) * Math.cos(a),
    z: 0,
  }));
}

describe('facePoseFromLandmarks', () => {
  it('reads a level, front-facing head', () => {
    const p = facePoseFromLandmarks(face());
    expect(deg(p.roll)).toBeCloseTo(0, 5);
    expect(Math.abs(deg(p.yaw))).toBeLessThan(1);
    expect(p.ipdPx).toBeCloseTo(120, 5);
    expect(p.irisPx).toBeCloseTo(22, 5);
    expect(p.mid).toEqual({ x: 640, y: 330 });
  });

  it('measures roll from the eye line', () => {
    expect(deg(facePoseFromLandmarks(face({ rollDeg: 12 })).roll)).toBeCloseTo(12, 4);
    expect(deg(facePoseFromLandmarks(face({ rollDeg: -7 })).roll)).toBeCloseTo(-7, 4);
  });

  it('gives a positive yaw when the nose moves toward +x', () => {
    expect(facePoseFromLandmarks(face({ noseShift: 30 })).yaw).toBeGreaterThan(ARM_YAW);
    expect(facePoseFromLandmarks(face({ noseShift: -30 })).yaw).toBeLessThan(-ARM_YAW);
  });

  it('works on mirrored input (pupils ordered by image x)', () => {
    const mirrored = face({ rollDeg: 5 }).map((p) => ({ ...p, x: 1280 - p.x }));
    expect(deg(facePoseFromLandmarks(mirrored).roll)).toBeCloseTo(-5, 4);
  });
});

describe('scaleFromPose', () => {
  it('uses the 11.7 mm iris by default', () => {
    const s = scaleFromPose(facePoseFromLandmarks(face({ iris: 23.4 })));
    expect(s.source).toBe('iris');
    expect(s.pxPerMm).toBeCloseTo(2, 6);
  });

  it('prefers a saved PD, corrected for convergence', () => {
    const s = scaleFromPose(facePoseFromLandmarks(face({ ipd: 123 })), { pdMm: 63 });
    expect(s.source).toBe('pd');
    expect(s.pxPerMm).toBeCloseTo(123 / 61.5, 6);
  });

  it('turns cheekbone px into mm', () => {
    const pose = facePoseFromLandmarks(face({ iris: 23.4 }));
    expect(faceWidthMm(pose, { pxPerMm: 2, source: 'iris' })).toBeCloseTo(140, 3);
  });
});

describe('placeFrame', () => {
  const g = buildFrame('rectangle', { lens: 52, bridge: 18 });

  it('puts the pupil point on the pupils and keeps true scale', () => {
    // Synthetic faces are not calibrated for nod, so test with the head level.
    const base = facePoseFromLandmarks(face());
    const pose = { ...base, pitch: 0, axes: axesFromAngles(base.yaw, 0, base.roll) };
    const pl = placeFrame(g, pose, 2);
    const p = applyMatrix(pl.matrix, pupilPoint(g));
    expect(p.x).toBeCloseTo(640, 6);
    expect(p.y).toBeCloseTo(330, 6);
    const l = applyMatrix(pl.matrix, g.templeAnchors[0]);
    const r = applyMatrix(pl.matrix, g.templeAnchors[1]);
    // 132 mm frame at 2 px/mm = 264 px between the hinges
    expect(r.x - l.x).toBeCloseTo(g.totalWidthMm * 2, 6);
    expect(pl.arms.left).toBeNull();
    expect(pl.arms.right).toBeNull();
  });

  it('rotates with the head roll', () => {
    const pose = facePoseFromLandmarks(face({ rollDeg: 10 }));
    const pl = placeFrame(g, pose, 2);
    const l = applyMatrix(pl.matrix, g.templeAnchors[0]);
    const r = applyMatrix(pl.matrix, g.templeAnchors[1]);
    expect(deg(Math.atan2(r.y - l.y, r.x - l.x))).toBeCloseTo(10, 4);
  });

  it('narrows the front and shows only the near temple arm when the head turns', () => {
    const front = placeFrame(g, facePoseFromLandmarks(face()), 2);
    const turned = placeFrame(g, facePoseFromLandmarks(face({ noseShift: 30 })), 2);
    const width = (m: typeof front) =>
      applyMatrix(m.matrix, g.templeAnchors[1]).x - applyMatrix(m.matrix, g.templeAnchors[0]).x;
    expect(width(turned)).toBeLessThan(width(front));
    expect(turned.arms.left).not.toBeNull();
    expect(turned.arms.right).toBeNull();
    const other = placeFrame(g, facePoseFromLandmarks(face({ noseShift: -30 })), 2);
    expect(other.arms.right).not.toBeNull();
    expect(other.arms.left).toBeNull();
  });
});

describe('3D head axes', () => {
  // A level face rotated about the vertical axis by `deg`, with depth (z larger = farther).
  const turned3d = (deg: number) => {
    const t = (deg * Math.PI) / 180;
    return face().map((p) => {
      const x = p.x - 640;
      const z = 0;
      return { x: 640 + x * Math.cos(t) - z * Math.sin(t), y: p.y, z: x * Math.sin(t) + z * Math.cos(t) };
    });
  };

  it('reads a frontal face as facing the camera', () => {
    const ax = headAxes3d(turned3d(0.0001))!;
    expect(ax.x.x).toBeCloseTo(1, 4);
    expect(ax.y.y).toBeCloseTo(1, 4);
    expect(Math.abs(ax.f.x)).toBeLessThan(1e-3);
  });

  it('foreshortens the eye line and moves the forward axis toward the turn', () => {
    // Image-right side farther away → the nose points toward image right (+x).
    const pose = facePoseFromLandmarks(turned3d(25));
    expect(pose.axes.x.x).toBeCloseTo(Math.cos((25 * Math.PI) / 180), 3);
    expect(pose.axes.f.x).toBeCloseTo(Math.sin((25 * Math.PI) / 180), 3);
    expect((pose.yaw * 180) / Math.PI).toBeCloseTo(25, 2);
    expect(placeFrame(buildFrame('rectangle'), pose, 2).arms.left).not.toBeNull();
    expect(
      placeFrame(buildFrame('rectangle'), facePoseFromLandmarks(turned3d(-25)), 2).arms.right,
    ).not.toBeNull();
  });

  it('keeps the frame front locked to the pupils when the head turns', () => {
    const g = buildFrame('rectangle', { lens: 52, bridge: 18 });
    for (const deg of [0.0001, 15, 30]) {
      const pose = facePoseFromLandmarks(turned3d(deg));
      const s = scaleFromPose(pose, { pdMm: 63 });
      const pl = placeFrame(g, pose, s.pxPerMm);
      const l = applyMatrix(pl.matrix, g.lensCenters[0]);
      const r = applyMatrix(pl.matrix, g.lensCenters[1]);
      // Lens centers 70 mm apart vs a 61.5 mm effective PD: the projected ratio is constant.
      expect((r.x - l.x) / pose.ipdPx).toBeCloseTo(70 / 61.5, 3);
    }
  });

  it('keeps the iris-implied PD within a plausible range', () => {
    const pose = facePoseFromLandmarks(face({ iris: 10 })); // tiny iris → implausibly large PD
    expect(irisImpliedPdMm(pose)).toBeGreaterThan(72);
    const s = scaleFromPose(pose);
    expect(pose.ipdPx / s.pxPerMm + 1.5).toBeCloseTo(72, 6);
  });
});

describe('fitHint', () => {
  const ideal = { min: 129, max: 137 };
  it('flags wide, narrow and good fits in mm', () => {
    expect(fitHint(141, ideal)).toMatchObject({ status: 'wide', diffMm: 4 });
    expect(fitHint(141, ideal).text).toBe('This frame is 4 mm wider than your ideal size (129–137 mm).');
    expect(fitHint(126, ideal)).toMatchObject({ status: 'narrow', diffMm: 3 });
    expect(fitHint(133, ideal).status).toBe('good');
    expect(fitHint(133, null).status).toBe('unknown');
  });
});

describe('drawn styles', () => {
  it('has 12 original styles', () => {
    expect(TRYON_STYLES).toHaveLength(12);
  });

  it.each(TRYON_STYLES)('%s builds valid, symmetric geometry', (style) => {
    const g = buildFrame(style);
    const def = STYLE_DEFS[style];
    expect(g.totalWidthMm).toBe(2 * def.lens + def.bridge + 10);
    expect(g.lensCenters[0].x).toBeCloseTo(-g.lensCenters[1].x, 6);
    expect(g.templeAnchors[1].x - g.templeAnchors[0].x).toBeCloseTo(g.totalWidthMm, 6);
    for (const p of g.parts) expect(p.d).not.toMatch(/NaN|undefined/);
    expect(frameGeometrySvg(g, colorById(def.defaultColor), { title: style })).toContain('<path');
  });

  it('scales a style to a catalog size and keeps its proportions', () => {
    const g = buildFrame('round', { lens: 44, bridge: 22 });
    expect(g.totalWidthMm).toBe(120);
    expect(g.lensHeightMm).toBe(Math.round((45 * 44) / 48));
  });

  it('maps catalog shapes to the closest drawn style', () => {
    expect(styleForCatalogShape('wayfarer')).toBe('d-frame');
    expect(styleForCatalogShape('aviator')).toBe('aviator');
  });
});

describe('product image assets', () => {
  const meta = {
    frameId: 'x',
    totalWidthMm: 140,
    lensWidthMm: 54,
    bridgeMm: 18,
    lensHeightMm: 40,
    bridgeAnchor: { x: 700, y: 160 },
    lensCenters: [
      { x: 430, y: 200 },
      { x: 970, y: 200 },
    ] as [{ x: number; y: number }, { x: number; y: number }],
    templeAnchors: [
      { x: 0, y: 120 },
      { x: 1400, y: 120 },
    ] as [{ x: number; y: number }, { x: number; y: number }],
    tryOnReady: true,
    image: '/tryon/x.png',
    imageWidthPx: 1400,
    imageHeightPx: 420,
  };

  it('converts image pixels to frame millimeters', () => {
    const a = imageAssetFromMeta(meta)!;
    // 1400 px hinge-to-hinge = 140 mm → 0.1 mm per px
    expect(a.rect.w).toBeCloseTo(140, 6);
    expect(a.rect.x).toBeCloseTo(-70, 6);
    expect(a.lensCenters[1].x).toBeCloseTo(27, 6);
    expect(a.templeAnchors[0].y).toBeCloseTo(-4, 6);
  });

  it('rejects images that are not try-on ready or have bad anchors', () => {
    expect(validateAssetMeta({ ...meta, tryOnReady: false })[0]?.field).toBe('tryOnReady');
    expect(imageAssetFromMeta({ ...meta, bridgeAnchor: { x: 100, y: 160 } })).toBeNull();
  });

  it('falls back to a similar drawn style at the catalog size', () => {
    const t = tryOnForCatalogFrame({
      id: 'f1',
      name: 'Test',
      shape: 'wayfarer',
      lens_width: 54,
      bridge: 18,
      lens_height: 42,
      total_width: null,
    });
    expect(t.exact).toBe(false);
    expect(t.style).toBe('d-frame');
    expect(t.totalWidthMm).toBe(136);
    const real = tryOnForCatalogFrame({
      id: 'f2',
      name: 'Real',
      shape: 'round',
      lens_width: 54,
      bridge: 18,
      lens_height: 40,
      total_width: 140,
      try_on: meta,
    });
    expect(real.exact).toBe(true);
  });
});

describe('OneEuroFilter', () => {
  it('passes a constant signal through unchanged', () => {
    const f = new OneEuroFilter();
    for (let i = 0; i < 30; i++) expect(f.filter(5, i * 33)).toBeCloseTo(5, 9);
  });

  it('reduces jitter on a still signal', () => {
    const f = new OneEuroFilter({ minCutoff: 1, beta: 0 });
    let seed = 7;
    const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 4;
    const raw: number[] = [];
    const out: number[] = [];
    for (let i = 0; i < 200; i++) {
      const v = 100 + noise();
      raw.push(v);
      out.push(f.filter(v, i * 33));
    }
    const spread = (a: number[]) => Math.max(...a.slice(50)) - Math.min(...a.slice(50));
    expect(spread(out)).toBeLessThan(spread(raw) / 2);
  });

  it('follows a step change', () => {
    const f = new OneEuroFilter({ minCutoff: 1.2, beta: 0.05 });
    f.filter(0, 0);
    let v = 0;
    for (let i = 1; i <= 30; i++) v = f.filter(100, i * 33);
    expect(v).toBeGreaterThan(95);
  });
});
