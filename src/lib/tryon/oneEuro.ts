/**
 * One-Euro filter (Casiez, Roussel & Vogel, CHI 2012): a low-pass filter whose cutoff rises
 * with speed, so a still head does not jitter and a moving head does not lag. Pure.
 */
export interface OneEuroOptions {
  /** Minimum cutoff frequency (Hz). Lower = smoother when still. */
  minCutoff?: number;
  /** Speed coefficient. Higher = less lag when moving. */
  beta?: number;
  /** Cutoff for the derivative (Hz). */
  dCutoff?: number;
}

const alpha = (cutoff: number, dt: number) => {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / dt);
};

export class OneEuroFilter {
  private x: number | null = null;
  private dx = 0;
  private t = 0;
  private readonly minCutoff: number;
  private readonly beta: number;
  private readonly dCutoff: number;

  constructor(opts: OneEuroOptions = {}) {
    this.minCutoff = opts.minCutoff ?? 1.2;
    this.beta = opts.beta ?? 0.02;
    this.dCutoff = opts.dCutoff ?? 1;
  }

  /** `timeMs` must increase; the first call returns the value unchanged. */
  filter(value: number, timeMs: number): number {
    if (this.x === null || !Number.isFinite(this.x)) {
      this.x = value;
      this.t = timeMs;
      this.dx = 0;
      return value;
    }
    const dt = Math.max(1e-3, (timeMs - this.t) / 1000);
    this.t = timeMs;
    const rawDx = (value - this.x) / dt;
    this.dx += alpha(this.dCutoff, dt) * (rawDx - this.dx);
    const cutoff = this.minCutoff + this.beta * Math.abs(this.dx);
    this.x += alpha(cutoff, dt) * (value - this.x);
    return this.x;
  }

  reset(): void {
    this.x = null;
    this.dx = 0;
  }
}

/** A bank of filters for a fixed-length vector (e.g. pose parameters). */
export class OneEuroVector {
  private filters: OneEuroFilter[];
  constructor(size: number, opts: OneEuroOptions = {}) {
    this.filters = Array.from({ length: size }, () => new OneEuroFilter(opts));
  }
  filter(values: readonly number[], timeMs: number): number[] {
    return values.map((v, i) => this.filters[i]!.filter(v, timeMs));
  }
  reset(): void {
    this.filters.forEach((f) => f.reset());
  }
}
