import { describe, expect, it } from 'vitest';
import {
  analyzeFrameNumbers,
  checkFrameFit,
  parseFrameNumbers,
  recommendFrameSize,
  sizeClass,
} from '../../src/lib/measure/frameSize';

describe('parseFrameNumbers', () => {
  it.each([
    ['52-18-140', { lens: 52, bridge: 18, temple: 140 }],
    ['52□18 145', { lens: 52, bridge: 18, temple: 145 }],
    ['50/20/135', { lens: 50, bridge: 20, temple: 135 }],
    ['54 17', { lens: 54, bridge: 17, temple: undefined }],
  ])('parses %s', (text, expected) => {
    expect(parseFrameNumbers(text)).toEqual(expected);
  });
  it.each(['abc', '52', '99-18-140', '52-40-140', '52-18-200'])('rejects %s', (text) => {
    expect(parseFrameNumbers(text)).toBeNull();
  });
});

describe('sizeClass', () => {
  it('uses S ≤129, M 130–139, L ≥140', () => {
    expect(sizeClass(128)).toBe('S');
    expect(sizeClass(129)).toBe('S');
    expect(sizeClass(135)).toBe('M');
    expect(sizeClass(140)).toBe('L');
  });
});

describe('recommendFrameSize', () => {
  it('recommends an M frame for a 138 mm face', () => {
    const r = recommendFrameSize({ faceWidthMm: 138, pdMm: 63 });
    expect(r.total.target).toBe(135);
    expect(r.size).toBe('M');
    expect(r.bridge.target).toBe(18);
    // (135 - 10 - 18) / 2 = 53.5
    expect(r.lens.target).toBe(54);
    expect(r.lens.target + r.bridge.target).toBeGreaterThanOrEqual(65);
    expect(r.temple.target).toBe(140);
  });
  it('raises lens width when frame PD would be smaller than PD + 2', () => {
    const r = recommendFrameSize({ faceWidthMm: 124, pdMm: 66 });
    expect(r.lens.target + r.bridge.target).toBeGreaterThanOrEqual(68);
  });
  it('derives the bridge from the inner canthal distance', () => {
    expect(recommendFrameSize({ faceWidthMm: 140, innerCanthalMm: 34 }).bridge.target).toBe(20);
    expect(recommendFrameSize({ faceWidthMm: 140, innerCanthalMm: 50 }).bridge.target).toBe(22);
  });
});

describe('analyzeFrameNumbers / checkFrameFit', () => {
  it('estimates total width and decentration', () => {
    const a = analyzeFrameNumbers({ lens: 52, bridge: 18, temple: 140 }, 62);
    expect(a.totalEstimate.target).toBe(132);
    expect(a.framePd).toBe(70);
    expect(a.decentrationPerEye).toBe(4);
    expect(a.size).toBe('M');
  });
  it('matches a frame inside the recommendation', () => {
    const rec = recommendFrameSize({ faceWidthMm: 138, pdMm: 63 });
    const fit = checkFrameFit({ lens_width: 53, bridge: 18, temple: 140, total_width: 135 }, rec);
    expect(fit.fits).toBe(true);
    expect(fit.reasons.length).toBeGreaterThan(0);
    const miss = checkFrameFit({ lens_width: 46, bridge: 22, temple: 140, total_width: 122 }, rec);
    expect(miss.fits).toBe(false);
    expect(miss.score).toBeLessThan(fit.score);
  });
});
