import { describe, expect, it } from 'vitest';
import {
  PROTOTYPES,
  SHAPES,
  aggregateFace,
  classifyFace,
  explainRatios,
  measureFace,
} from '../../src/lib/measure/faceShape';
import { syntheticFace } from './synthetic';

describe('measureFace', () => {
  it('recovers the ratios used to build a synthetic face', () => {
    const m = measureFace(syntheticFace(PROTOTYPES.oval));
    expect(m.lengthRatio).toBeCloseTo(1.3, 3);
    expect(m.foreheadRatio).toBeCloseTo(0.8, 3);
    expect(m.jawRatio).toBeCloseTo(0.74, 3);
    expect(m.chinRatio).toBeCloseTo(0.46, 3);
    expect(m.jawAngle).toBeCloseTo(132, 1);
  });

  it('is invariant to head roll', () => {
    const a = measureFace(syntheticFace(PROTOTYPES.square));
    const b = measureFace(syntheticFace(PROTOTYPES.square, { rollDeg: 9 }));
    expect(b.lengthRatio).toBeCloseTo(a.lengthRatio, 3);
    expect(b.jawRatio).toBeCloseTo(a.jawRatio, 3);
    expect(b.jawAngle).toBeCloseTo(a.jawAngle, 1);
  });

  it('is invariant to scale', () => {
    const a = measureFace(syntheticFace(PROTOTYPES.heart, { w: 200 }));
    const b = measureFace(syntheticFace(PROTOTYPES.heart, { w: 420 }));
    expect(b.foreheadRatio).toBeCloseTo(a.foreheadRatio, 6);
  });
});

describe('classifyFace', () => {
  for (const shape of SHAPES) {
    it(`classifies a synthetic ${shape} face as ${shape}`, () => {
      const scores = classifyFace(measureFace(syntheticFace(PROTOTYPES[shape])));
      expect(scores[0]!.shape).toBe(shape);
      expect(scores[0]!.score).toBeGreaterThan(scores[1]!.score);
    });
  }

  it('returns all 7 shapes, sorted, summing to 100', () => {
    const scores = classifyFace(PROTOTYPES.round);
    expect(scores).toHaveLength(7);
    for (let i = 1; i < scores.length; i++)
      expect(scores[i - 1]!.score).toBeGreaterThanOrEqual(scores[i]!.score);
    expect(scores.reduce((a, s) => a + s.score, 0)).toBeCloseTo(100, 6);
  });

  it('still ranks sensibly for extreme inputs', () => {
    const scores = classifyFace({
      lengthRatio: 2.2,
      foreheadRatio: 0.84,
      jawRatio: 0.82,
      chinRatio: 0.5,
      jawAngle: 126,
    });
    expect(scores[0]!.shape).toBe('oblong');
    expect(Number.isFinite(scores[0]!.score)).toBe(true);
  });

  it('a face between oval and oblong ranks both on top', () => {
    const mixed = { lengthRatio: 1.38, foreheadRatio: 0.82, jawRatio: 0.78, chinRatio: 0.48, jawAngle: 129 };
    const top2 = classifyFace(mixed)
      .slice(0, 2)
      .map((s) => s.shape)
      .sort();
    expect(top2).toEqual(['oblong', 'oval']);
  });
});

describe('aggregateFace / explainRatios', () => {
  it('takes the median of each field', () => {
    const a = measureFace(syntheticFace(PROTOTYPES.round));
    const b = measureFace(syntheticFace(PROTOTYPES.round));
    const c = measureFace(syntheticFace(PROTOTYPES.oblong));
    expect(aggregateFace([a, b, c])!.lengthRatio).toBeCloseTo(a.lengthRatio, 6);
    expect(aggregateFace([])).toBeNull();
  });

  it('explains a triangle face', () => {
    expect(explainRatios(PROTOTYPES.triangle).join(' ')).toMatch(/jaw is wider/);
  });
});
