import { describe, expect, it } from 'vitest';
import { fitProfileShareText, type FitProfile } from '../../src/lib/storage/fitProfile';
import { recommendFrameSize } from '../../src/lib/measure/frameSize';

const base: FitProfile = { version: 1, updatedAt: '2026-12-05T00:00:00Z' };

describe('fitProfileShareText', () => {
  it('shares face shape and frame size but never PD', () => {
    const p: FitProfile = {
      ...base,
      faceShape: { top: 'oval', topScore: 0.8 },
      pd: {
        pd: 63.5,
        rightPd: 32,
        leftPd: 31.5,
        nearPd: 60,
        rangeMm: 2.5,
        source: 'iris',
        confidence: 'high',
      },
      faceWidthMm: 136,
      frame: recommendFrameSize({ faceWidthMm: 136 }),
    };
    const t = fitProfileShareText(p);
    expect(t).toMatch(
      /^My face shape is oval and my glasses size is (small|medium|large) \(\d+–\d+ mm wide\)\./,
    );
    expect(t).not.toMatch(/63\.5|32|31\.5|PD|136/);
  });
  it('works with only a face shape or nothing', () => {
    expect(fitProfileShareText({ ...base, faceShape: { top: 'round', topScore: 0.6 } })).toMatch(
      /^My face shape is round\./,
    );
    expect(fitProfileShareText(base)).toMatch(/^I checked my glasses fit\./);
  });
});
