import { describe, expect, it } from 'vitest';
import { aggregatePd, frameToMm, pdBucket, samplePdFrame, type PdFrameMm } from '../../src/lib/measure/pd';
import { correctForConvergence, estimateDistanceMm, nearPd } from '../../src/lib/measure/convergence';
import { calibrateWithCard, isPlausibleIris } from '../../src/lib/measure/cardCalibration';
import { median, rejectOutliers } from '../../src/lib/measure/geometry';
import { syntheticEyes } from './synthetic';

describe('convergence', () => {
  it('adds ~1.5 mm at 40 cm', () => {
    const far = correctForConvergence(61.5, 400);
    expect(far - 61.5).toBeGreaterThan(1.2);
    expect(far - 61.5).toBeLessThan(1.8);
  });
  it('correction shrinks with distance', () => {
    expect(correctForConvergence(62, 300) - 62).toBeGreaterThan(correctForConvergence(62, 700) - 62);
  });
  it('ignores invalid distances', () => {
    expect(correctForConvergence(62, NaN)).toBe(62);
  });
  it('near PD at 40 cm is ~3.8 mm less', () => {
    expect(63 - nearPd(63, 400)).toBeCloseTo(3.78, 1);
  });
  it('estimates camera distance from iris size', () => {
    // 1280 px wide, 60° HFOV → f ≈ 1108.5 px. Iris 32 px → ≈ 405 mm
    expect(estimateDistanceMm(11.7, 32, 1280, 60)).toBeCloseTo(405.3, 0);
  });
});

describe('samplePdFrame', () => {
  it('measures pupil distance, iris size and dual split', () => {
    const s = samplePdFrame(syntheticEyes(200, 37, 0.48), 1280)!;
    expect(s.pdPx).toBeCloseTo(200, 6);
    expect(s.irisPx).toBeCloseTo(37, 6);
    expect(s.rightPx).toBeCloseTo(96, 6);
    expect(s.leftPx).toBeCloseTo(104, 6);
    expect(s.irisAsymmetry).toBeCloseTo(0, 6);
  });
  it('is roll invariant', () => {
    const s = samplePdFrame(syntheticEyes(200, 37, 0.5, 8), 1280)!;
    expect(s.pdPx).toBeCloseTo(200, 6);
  });
  it('returns null without iris landmarks', () => {
    expect(samplePdFrame([], 1280)).toBeNull();
  });
});

describe('frameToMm', () => {
  it('converts pixels using an 11.7 mm iris and corrects convergence', () => {
    // iris 37 px → 0.3162 mm/px; 196 px → 61.98 mm measured
    const f = frameToMm(samplePdFrame(syntheticEyes(196, 37), 1280)!, { source: 'iris', irisMm: 11.7 });
    expect(f.distanceMm).toBeGreaterThan(330);
    expect(f.distanceMm).toBeLessThan(370);
    expect(f.pd).toBeGreaterThan(61.98);
    expect(f.pd).toBeLessThan(64);
    expect(f.right + f.left).toBeCloseTo(f.pd, 6);
  });
});

function frames(values: number[], distance = 420): PdFrameMm[] {
  return values.map((pd) => ({ pd, right: pd / 2, left: pd / 2, distanceMm: distance }));
}

describe('aggregatePd', () => {
  it('needs at least 10 frames', () => {
    expect(aggregatePd(frames([63, 63, 63]), { source: 'iris' })).toBeNull();
  });

  it('removes outliers and returns the median', () => {
    const vals = [
      62.8, 63.1, 63.0, 62.9, 63.2, 63.0, 62.7, 63.3, 63.1, 62.9, 63.0, 63.1, 62.8, 63.0, 63.2, 62.9, 63.0,
      63.1, 62.9, 63.0, 71, 52,
    ];
    const r = aggregatePd(frames(vals), { source: 'iris' })!;
    expect(r.pd).toBe(63);
    expect(r.framesUsed).toBe(20);
    expect(r.framesTotal).toBe(22);
    expect(r.rightPd + r.leftPd).toBeCloseTo(63, 0);
    expect(r.nearPd).toBeCloseTo(59, 0);
  });

  it('iris mode gives an honest ±2.5 mm and at most medium confidence', () => {
    const r = aggregatePd(frames(Array(24).fill(63)), { source: 'iris' })!;
    expect(r.rangeMm).toBe(2.5);
    expect(r.confidence).toBe('medium');
  });

  it('card mode narrows the range and can reach high confidence', () => {
    const r = aggregatePd(frames(Array(24).fill(63)), { source: 'card' })!;
    expect(r.rangeMm).toBe(1);
    expect(r.confidence).toBe('high');
  });

  it('flags implausible adult values and child mode', () => {
    const adult = aggregatePd(frames(Array(20).fill(45)), { source: 'iris' })!;
    expect(adult.warnings).toContain('implausible');
    expect(adult.confidence).toBe('low');
    const child = aggregatePd(frames(Array(20).fill(50)), { source: 'card', mode: 'child' })!;
    expect(child.warnings).toContain('child');
    expect(child.warnings).not.toContain('implausible');
  });

  it('does not call normal iris jitter unsteady, but does flag real movement', () => {
    // ±1.7 mm frame-to-frame scatter, as measured on a still face at ~60 cm.
    const jitter = Array.from({ length: 24 }, (_, i) => 63 + 1.7 * Math.sin(i * 1.7) * 1.4);
    const still = aggregatePd(frames(jitter), { source: 'iris' })!;
    expect(still.warnings).not.toContain('unsteady');
    expect(still.confidence).toBe('medium');
    const moving = Array.from({ length: 24 }, (_, i) => 63 + 4.5 * Math.sin(i * 1.7) * 1.4);
    expect(aggregatePd(frames(moving), { source: 'iris' })!.warnings).toContain('unsteady');
  });

  it('flags distance problems', () => {
    expect(aggregatePd(frames(Array(20).fill(63), 900), { source: 'iris' })!.warnings).toContain('too-far');
    expect(aggregatePd(frames(Array(20).fill(63), 200), { source: 'iris' })!.warnings).toContain('too-close');
  });
});

describe('card calibration', () => {
  it('derives a personal iris size', () => {
    // card 300 px wide → 0.2853 mm/px at the card; eye plane is 12 mm further at 400 mm
    const c = calibrateWithCard(300, 40, 400);
    expect(c.mmPerPxEye).toBeCloseTo((85.6 / 300) * (412 / 400), 6);
    expect(c.irisMm).toBeCloseTo(40 * c.mmPerPxEye, 6);
    expect(isPlausibleIris(c.irisMm)).toBe(true);
    expect(isPlausibleIris(16)).toBe(false);
  });
  it('rejects a zero-width card', () => {
    expect(() => calibrateWithCard(0, 40, 400)).toThrow();
  });
});

describe('helpers', () => {
  it('median and outliers', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
    expect(rejectOutliers([1, 1, 1, 1, 9])).toEqual([1, 1, 1, 1]);
  });
  it('buckets PD for analytics', () => {
    expect(pdBucket(63.5)).toBe('63-65');
    expect(pdBucket(60)).toBe('60-62');
  });
});
