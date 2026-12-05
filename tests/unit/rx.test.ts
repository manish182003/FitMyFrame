import { describe, expect, it } from 'vitest';
import {
  checkBoth,
  checkEye,
  checkPd,
  explainEye,
  meridians,
  parseAxis,
  parseDiopter,
  parseEye,
  sphericalEquivalent,
  transpose,
  type EyeRx,
} from '../../src/lib/rx/prescription';
import { glassesToContacts, roundQuarter, vertexExact, vertexMeridian } from '../../src/lib/rx/vertex';

const eye = (p: Partial<EyeRx>): EyeRx => ({
  sph: 0,
  cyl: 0,
  axis: null,
  add: null,
  prism: null,
  base: null,
  ...p,
});

describe('parseDiopter', () => {
  it.each([
    ['+1.25', 1.25],
    ['-2', -2],
    ['−0.75', -0.75],
    ['1,50', 1.5],
    ['-.5', -0.5],
    ['plano', 0],
    ['PL', 0],
    ['DS', 0],
    ['-3.00D', -3],
  ])('parses %s', (t, v) => expect(parseDiopter(t)).toBe(v));
  it('treats blank as null', () => {
    expect(parseDiopter('')).toBeNull();
    expect(parseDiopter(undefined)).toBeNull();
  });
  it.each(['abc', '1.2.3', '--2', '2-'])('rejects %s', (t) => expect(parseDiopter(t)).toBe('invalid'));
});

describe('parseAxis', () => {
  it.each([
    ['90', 90],
    ['090', 90],
    ['x180', 180],
    ['45°', 45],
    ['0', 180],
  ])('parses %s', (t, v) => expect(parseAxis(t)).toBe(v));
  it.each(['181', '-5', '12.5', 'abc'])('rejects %s', (t) => expect(parseAxis(t)).toBe('invalid'));
});

describe('parseEye', () => {
  it('parses a full eye', () => {
    const r = parseEye({ sph: '-2.25', cyl: '-0.75', axis: '180', add: '+2.00' }, 'od');
    expect(r.errors).toEqual([]);
    expect(r.rx).toEqual(eye({ sph: -2.25, cyl: -0.75, axis: 180, add: 2 }));
  });
  it('drops the axis when there is no cylinder', () => {
    expect(parseEye({ sph: '-1', axis: '90' }, 'os').rx?.axis).toBeNull();
  });
  it('reports input errors per field', () => {
    const r = parseEye({ sph: 'x', axis: '200', base: 'sideways', prism: '1' }, 'os');
    expect(r.rx).toBeNull();
    expect(r.errors).toHaveLength(3);
  });
  it('flags an empty eye', () => {
    expect(parseEye({ sph: ' ' }, 'od')).toMatchObject({ rx: null, empty: true, errors: [] });
  });
  it('normalizes prism base words', () => {
    expect(parseEye({ sph: '0', prism: '1.5', base: 'base out' }, 'od').rx?.base).toBe('BO');
  });
});

describe('transpose and helpers', () => {
  it('converts plus cylinder to minus cylinder', () => {
    expect(transpose({ sph: -2, cyl: 1, axis: 90 })).toEqual({ sph: -1, cyl: -1, axis: 180 });
    expect(transpose({ sph: 1.5, cyl: -0.5, axis: 135 })).toEqual({ sph: 1, cyl: 0.5, axis: 45 });
  });
  it('is its own inverse', () => {
    const rx = { sph: -3.25, cyl: -1.75, axis: 20 };
    expect(transpose(transpose(rx))).toEqual(rx);
  });
  it('computes spherical equivalent and meridians', () => {
    expect(sphericalEquivalent({ sph: -2, cyl: -1 })).toBe(-2.5);
    expect(meridians({ sph: -5, cyl: -1.5 })).toEqual([-5, -6.5]);
  });
});

describe('explain and check', () => {
  it('explains myopia, astigmatism and ADD', () => {
    const t = explainEye(eye({ sph: -2, cyl: -0.5, axis: 90, add: 2 }), 'od').join(' ');
    expect(t).toMatch(/nearsighted/);
    expect(t).toMatch(/astigmatism/);
    expect(t).toMatch(/reading-only power would be SPH 0\.00/);
  });
  it('offers the minus-cylinder form for plus cylinder', () => {
    expect(explainEye(eye({ sph: -2, cyl: 1, axis: 90 }), 'os').join(' ')).toMatch(
      /SPH −1\.00, CYL −1\.00, axis 180/,
    );
  });
  it('flags unusual values', () => {
    const notes = checkEye(eye({ sph: -2.3, cyl: -0.5, axis: null, add: -1 }), 'od');
    const fields = notes.map((n) => n.field);
    expect(fields).toEqual(expect.arrayContaining(['sph', 'axis', 'add']));
  });
  it('sends strong prescriptions to an optician, using the strongest meridian', () => {
    expect(checkEye(eye({ sph: -3, cyl: -1.5, axis: 10 }), 'od').some((n) => n.level === 'optician')).toBe(
      true,
    );
    expect(checkEye(eye({ sph: -3, cyl: -0.5, axis: 10 }), 'od').some((n) => n.level === 'optician')).toBe(
      false,
    );
  });
  it('flags ADD, prism and anisometropia for an optician', () => {
    const notes = checkBoth(eye({ sph: -1, add: 2 }), eye({ sph: -3.5, add: 2, prism: 1, base: 'BI' }));
    expect(notes.filter((n) => n.level === 'optician')).toHaveLength(3);
  });
  it('checks mismatched ADD and mixed cylinder signs', () => {
    const notes = checkBoth(
      eye({ sph: -1, cyl: -0.5, axis: 90, add: 1 }),
      eye({ sph: -1, cyl: 0.5, axis: 90, add: 2 }),
    );
    expect(notes.filter((n) => n.level === 'check').map((n) => n.field)).toEqual(['add', 'cyl']);
  });
  it('checks PD ranges', () => {
    expect(checkPd({ single: 63 })).toEqual([]);
    expect(checkPd({ single: 31 })).toHaveLength(1);
    expect(checkPd({ right: 31.5, left: 45 })).toHaveLength(1);
  });
});

describe('vertex conversion', () => {
  it('rounds to quarter diopters, halves away from zero', () => {
    expect(roundQuarter(-4.717)).toBe(-4.75);
    expect(roundQuarter(5.319)).toBe(5.25);
    expect(roundQuarter(-4.625)).toBe(-4.75);
    expect(roundQuarter(-0.1)).toBe(0);
    expect(Object.is(roundQuarter(-0.1), -0)).toBe(false);
  });
  it('uses Fc = F / (1 − 0.012 F)', () => {
    expect(vertexExact(-5)).toBeCloseTo(-4.717, 3);
    expect(vertexExact(5)).toBeCloseTo(5.319, 3);
    expect(vertexExact(-10)).toBeCloseTo(-8.929, 3);
  });
  it.each([
    [-4, -4, false],
    [4, 4, false],
    [-4.25, -4, true],
    [-5, -4.75, true],
    [-6, -5.5, true],
    [-8, -7.25, true],
    [-10, -9, true],
    [5, 5.25, true],
    [8, 8.75, true],
  ])('meridian %s D → %s D', (f, power, changed) => {
    expect(vertexMeridian(f)).toMatchObject({ power, changed });
  });
  it('converts each meridian separately', () => {
    const c = glassesToContacts({ sph: -5, cyl: -2, axis: 180 });
    expect(c.contacts).toEqual([-4.75, -6.5]);
    expect(c).toMatchObject({ sph: -4.75, cyl: -1.75, axis: 180, changed: true, toric: true });
  });
  it('leaves weak prescriptions unchanged', () => {
    expect(glassesToContacts({ sph: -2.5, cyl: -0.5, axis: 90 })).toMatchObject({
      sph: -2.5,
      cyl: -0.5,
      changed: false,
      toric: false,
    });
  });
  it('converts only the meridian above the threshold', () => {
    const c = glassesToContacts({ sph: -3.5, cyl: -1, axis: 90 });
    expect(c.contacts).toEqual([-3.5, -4.25]);
    expect(c.cyl).toBe(-0.75);
  });
});
