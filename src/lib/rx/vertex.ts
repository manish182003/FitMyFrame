/**
 * Glasses → contact lens power estimate (vertex distance compensation).
 *
 *   Fc = F / (1 − d·F),  d = 0.012 m (12 mm vertex distance)
 *
 * applied to each principal meridian separately, rounded to the nearest 0.25 D, and only when
 * that meridian is stronger than ±4.00 D (below that the change is smaller than a lens step).
 * Source: Wikipedia "Vertex distance"; standard optics. This is an estimate for education, not a
 * contact lens prescription – a fitting is required (US: FTC Contact Lens Rule).
 */
import { meridians, type EyeRx } from './prescription';

export const VERTEX_M = 0.012;
export const VERTEX_THRESHOLD = 4;

/** Rounds to the nearest 0.25 D, halves away from zero; never returns −0. */
export function roundQuarter(v: number): number {
  const r = (Math.sign(v) * Math.round(Math.abs(v) * 4 + 1e-9)) / 4;
  return r === 0 ? 0 : r;
}

/** Exact effective power at the cornea for a lens of power F worn d meters in front. */
export const vertexExact = (f: number, d = VERTEX_M): number => f / (1 - d * f);

/** One meridian: unchanged at or below ±4.00 D, otherwise vertex-compensated and rounded. */
export function vertexMeridian(f: number, d = VERTEX_M): { power: number; exact: number; changed: boolean } {
  if (Math.abs(f) <= VERTEX_THRESHOLD) return { power: f, exact: f, changed: false };
  const exact = vertexExact(f, d);
  return { power: roundQuarter(exact), exact, changed: true };
}

export interface ContactEstimate {
  sph: number;
  cyl: number;
  axis: number | null;
  /** Meridian powers before/after, in the order [axis meridian, 90° away]. */
  glasses: [number, number];
  contacts: [number, number];
  exact: [number, number];
  changed: boolean;
  /** CYL of 0.75 D or more usually needs a toric contact lens. */
  toric: boolean;
}

/** Converts one eye's glasses SPH/CYL/axis to an estimated contact lens power. */
export function glassesToContacts(rx: Pick<EyeRx, 'sph' | 'cyl' | 'axis'>, d = VERTEX_M): ContactEstimate {
  const glasses = meridians(rx);
  const a = vertexMeridian(glasses[0], d);
  const b = vertexMeridian(glasses[1], d);
  const cyl = Math.round((b.power - a.power) * 100) / 100 || 0;
  return {
    sph: a.power,
    cyl,
    axis: cyl === 0 ? null : rx.axis,
    glasses,
    contacts: [a.power, b.power],
    exact: [a.exact, b.exact],
    changed: a.changed || b.changed,
    toric: Math.abs(cyl) >= 0.75,
  };
}
