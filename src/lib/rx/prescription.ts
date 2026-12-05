/**
 * Glasses prescription parsing, checks and plain-English explanations. Pure functions: no DOM,
 * no storage. Values are never saved or sent anywhere.
 *
 * Conventions (Cleveland Clinic, All About Vision – see the page's sources):
 *   SPH/CYL/ADD in diopters, usually in 0.25 D steps; axis 1–180°; CYL may be written in minus
 *   (most common) or plus form; ADD is always plus; prism in prism diopters with a base direction.
 */

export type EyeId = 'od' | 'os';
export type PrismBase = 'BI' | 'BO' | 'BU' | 'BD';

export interface EyeRx {
  sph: number;
  cyl: number;
  /** 1–180; null when there is no cylinder. */
  axis: number | null;
  add: number | null;
  prism: number | null;
  base: PrismBase | null;
}

export interface EyeRxInput {
  sph?: string;
  cyl?: string;
  axis?: string;
  add?: string;
  prism?: string;
  base?: string;
}

export type NoteLevel = 'info' | 'check' | 'optician';
export interface RxNote {
  level: NoteLevel;
  eye?: EyeId;
  field?: keyof EyeRx | 'pd' | 'both';
  text: string;
}

export const EYE_LABEL: Record<EyeId, string> = {
  od: 'Right eye (OD)',
  os: 'Left eye (OS)',
};

/** Above this in any meridian we suggest an optician for online orders (matches site disclaimer). */
export const STRONG_RX = 4;

/** Parses a diopter value: "+1.25", "-2", "1,5", "−0.75" (Unicode minus), "pl", "plano", "DS", "0". */
export function parseDiopter(text: string | undefined): number | null | 'invalid' {
  if (text === undefined) return null;
  let t = text.trim().toLowerCase().replace(/\s+/g, '');
  if (t === '') return null;
  if (/^(pl|plano|ds|sph|∞|infinity|inf)\.?$/.test(t)) return 0;
  t = t.replace(/[−–—]/g, '-').replace(',', '.').replace(/d$/, '');
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t)) return 'invalid';
  const v = Number(t);
  return Number.isFinite(v) ? v : 'invalid';
}

/** Parses an axis: whole degrees 0–180 ("90", "090", "90°", "x90"). 0 is read as 180. */
export function parseAxis(text: string | undefined): number | null | 'invalid' {
  if (text === undefined) return null;
  const t = text.trim().toLowerCase().replace(/^x/, '').replace(/°$/, '').trim();
  if (t === '') return null;
  if (!/^\d{1,3}$/.test(t)) return 'invalid';
  const v = Number(t);
  if (v > 180) return 'invalid';
  return v === 0 ? 180 : v;
}

const BASES: Record<string, PrismBase> = {
  bi: 'BI',
  in: 'BI',
  'base in': 'BI',
  bo: 'BO',
  out: 'BO',
  'base out': 'BO',
  bu: 'BU',
  up: 'BU',
  'base up': 'BU',
  bd: 'BD',
  down: 'BD',
  'base down': 'BD',
};

const isQuarter = (v: number) => Math.abs(v * 4 - Math.round(v * 4)) < 1e-6;
const fmt = (v: number) =>
  Math.abs(v) < 0.005 ? '0.00' : `${v > 0 ? '+' : '−'}${(Math.abs(v) + 1e-9).toFixed(2)}`;
export const formatDiopter = fmt;

export interface ParsedEye {
  rx: EyeRx | null;
  errors: string[];
  /** True when every field was empty. */
  empty: boolean;
}

/** Turns one eye's raw text fields into numbers, collecting input errors (not medical checks). */
export function parseEye(input: EyeRxInput, eye: EyeId): ParsedEye {
  const name = EYE_LABEL[eye];
  const errors: string[] = [];
  const empty = Object.values(input).every((v) => v === undefined || v.trim() === '');
  const sph = parseDiopter(input.sph);
  const cyl = parseDiopter(input.cyl);
  const axis = parseAxis(input.axis);
  const add = parseDiopter(input.add);
  const prism = parseDiopter(input.prism);
  const baseRaw = (input.base ?? '').trim().toLowerCase();
  const base = baseRaw ? (BASES[baseRaw] ?? 'invalid') : null;
  if (sph === 'invalid') errors.push(`${name}: SPH should be a number such as −2.25 or +1.50 (or “plano”).`);
  if (cyl === 'invalid') errors.push(`${name}: CYL should be a number such as −0.75.`);
  if (axis === 'invalid') errors.push(`${name}: axis should be a whole number from 1 to 180.`);
  if (add === 'invalid') errors.push(`${name}: ADD should be a number such as +2.00.`);
  if (prism === 'invalid') errors.push(`${name}: prism should be a number such as 1.5.`);
  if (base === 'invalid') errors.push(`${name}: prism base should be BI, BO, BU or BD.`);
  if (errors.length || empty) return { rx: null, errors, empty };
  const c = (cyl as number | null) ?? 0;
  if (sph === null && c === 0 && add === null && prism === null)
    return { rx: null, errors: [`${name}: add the SPH value (write “plano” or 0 if it is blank).`], empty };
  return {
    rx: {
      sph: (sph as number | null) ?? 0,
      cyl: c,
      axis: c === 0 ? null : (axis as number | null),
      add: add as number | null,
      prism: prism as number | null,
      base: base as PrismBase | null,
    },
    errors,
    empty,
  };
}

/** Plus-cylinder ↔ minus-cylinder: sph' = sph + cyl, cyl' = −cyl, axis' = axis ± 90. */
export function transpose(rx: Pick<EyeRx, 'sph' | 'cyl' | 'axis'>): {
  sph: number;
  cyl: number;
  axis: number | null;
} {
  if (rx.cyl === 0 || rx.axis === null) return { sph: rx.sph, cyl: rx.cyl, axis: rx.axis };
  const axis = rx.axis > 90 ? rx.axis - 90 : rx.axis + 90;
  return { sph: round2(rx.sph + rx.cyl), cyl: round2(-rx.cyl), axis };
}

/** Spherical equivalent: SPH + CYL/2. */
export const sphericalEquivalent = (rx: Pick<EyeRx, 'sph' | 'cyl'>): number => round2(rx.sph + rx.cyl / 2);

/** Powers along the two principal meridians: SPH at the axis, SPH+CYL 90° away. */
export function meridians(rx: Pick<EyeRx, 'sph' | 'cyl'>): [number, number] {
  return [rx.sph, round2(rx.sph + rx.cyl)];
}

const round2 = (v: number) => Math.round(v * 100) / 100 || 0;

/** Plain-English explanation of one eye's values. */
export function explainEye(rx: EyeRx, eye: EyeId): string[] {
  const out: string[] = [];
  const side = eye === 'od' ? 'right' : 'left';
  if (rx.sph < 0)
    out.push(
      `SPH ${fmt(rx.sph)}: your ${side} eye is nearsighted (myopic). The minus lens helps it see far away.`,
    );
  else if (rx.sph > 0)
    out.push(
      `SPH ${fmt(rx.sph)}: your ${side} eye is farsighted (hyperopic). The plus lens helps it focus, especially up close.`,
    );
  else out.push(`SPH 0.00 (plano): no spherical correction for your ${side} eye.`);
  if (rx.cyl !== 0) {
    out.push(
      `CYL ${fmt(rx.cyl)} ${rx.axis === null ? '(axis missing)' : `at axis ${rx.axis}°`}: astigmatism. The lens has extra power in one direction to correct an eye that is shaped more like a rugby ball than a sphere.`,
    );
    if (rx.cyl > 0) {
      const t = transpose(rx);
      out.push(
        `This is written in plus-cylinder form. The same prescription in minus-cylinder form (which most online stores use) is SPH ${fmt(t.sph)}, CYL ${fmt(t.cyl)}, axis ${t.axis}°.`,
      );
    }
  }
  if (rx.add !== null && rx.add !== 0)
    out.push(
      `ADD ${fmt(rx.add)}: extra plus power for reading, used in progressive, bifocal or reading lenses. Your reading-only power would be SPH ${fmt(round2(rx.sph + rx.add))}${rx.cyl ? ` with the same CYL and axis` : ''}.`,
    );
  if (rx.prism)
    out.push(
      `Prism ${rx.prism} Δ${rx.base ? ` ${rx.base}` : ''}: shifts the image to help your eyes work together. ${rx.base ? `${baseName(rx.base)}.` : ''}`.trim(),
    );
  return out;
}

const baseName = (b: PrismBase) =>
  ({ BI: 'Base in (toward the nose)', BO: 'Base out (toward the ear)', BU: 'Base up', BD: 'Base down' })[b];

/** Checks for unusual values and situations where an optician should help. Never diagnoses. */
export function checkEye(rx: EyeRx, eye: EyeId): RxNote[] {
  const n: RxNote[] = [];
  const name = EYE_LABEL[eye];
  const push = (level: NoteLevel, field: RxNote['field'], text: string) =>
    n.push({ level, eye, field, text });
  if (Math.abs(rx.sph) > 20)
    push(
      'check',
      'sph',
      `${name}: SPH ${fmt(rx.sph)} is outside the usual range for glasses. Please double-check it.`,
    );
  if (!isQuarter(rx.sph))
    push('check', 'sph', `${name}: SPH is usually written in 0.25 steps (for example −2.25 or −2.50).`);
  if (!isQuarter(rx.cyl)) push('check', 'cyl', `${name}: CYL is usually written in 0.25 steps.`);
  if (Math.abs(rx.cyl) > 6)
    push('check', 'cyl', `${name}: CYL ${fmt(rx.cyl)} is unusually high. Please double-check it.`);
  if (rx.cyl !== 0 && rx.axis === null)
    push('check', 'axis', `${name}: there is a CYL value but no axis. Every cylinder needs an axis (1–180).`);
  if (rx.add !== null) {
    if (rx.add < 0)
      push(
        'check',
        'add',
        `${name}: ADD is always a plus number. Check whether the minus sign belongs to another field.`,
      );
    else if (rx.add > 0 && (rx.add < 0.75 || rx.add > 3))
      push(
        'check',
        'add',
        `${name}: ADD ${fmt(rx.add)} is outside the usual +0.75 to +3.00 range. Please double-check it.`,
      );
    if (!isQuarter(rx.add)) push('check', 'add', `${name}: ADD is usually written in 0.25 steps.`);
  }
  if (rx.prism !== null && rx.prism !== 0 && !rx.base)
    push('check', 'base', `${name}: prism needs a base direction (BI, BO, BU or BD).`);
  if (rx.prism !== null && rx.prism > 10)
    push('check', 'prism', `${name}: ${rx.prism} Δ of prism is unusually high. Please double-check it.`);
  const [m1, m2] = meridians(rx);
  const strongest = Math.abs(m2) > Math.abs(m1) ? m2 : m1;
  if (Math.abs(strongest) >= STRONG_RX)
    push(
      'optician',
      'sph',
      `${name}: this is a strong prescription (${fmt(strongest)} in its strongest direction). Accurate PD, lens centering and frame size matter more – consider ordering through an optician, or at least choose high-index lenses and a smaller frame.`,
    );
  return n;
}

/** Notes that compare both eyes or apply to the whole prescription. */
export function checkBoth(od: EyeRx | null, os: EyeRx | null): RxNote[] {
  const n: RxNote[] = [];
  const eyes = [od, os].filter((e): e is EyeRx => e !== null);
  if (od && os) {
    const diff = Math.abs(sphericalEquivalent(od) - sphericalEquivalent(os));
    if (diff >= 2)
      n.push({
        level: 'optician',
        field: 'both',
        text: `Your two eyes differ by about ${diff.toFixed(2)} D. A large difference (anisometropia) can make the images seen through each lens different in size. An optician can help choose lenses for this.`,
      });
    if (od.add !== null && os.add !== null && Math.abs(od.add - os.add) > 0.25)
      n.push({
        level: 'check',
        field: 'add',
        text: 'The ADD is usually the same for both eyes. Check that both values were copied correctly.',
      });
    if ((od.add === null) !== (os.add === null) && (od.add || os.add))
      n.push({
        level: 'check',
        field: 'add',
        text: 'Only one eye has an ADD. When the doctor writes it once, it usually applies to both eyes.',
      });
    if (od.cyl * os.cyl < 0)
      n.push({
        level: 'check',
        field: 'cyl',
        text: 'One eye’s CYL is minus and the other is plus. Prescriptions normally use one form for both eyes – check the signs.',
      });
  }
  if (eyes.some((e) => e.add !== null && e.add > 0))
    n.push({
      level: 'optician',
      field: 'add',
      text: 'You have an ADD, so you may need progressive or bifocal lenses. These need a fitting height and often monocular PDs, which are best measured by an optician.',
    });
  if (eyes.some((e) => e.prism))
    n.push({
      level: 'optician',
      field: 'prism',
      text: 'Your prescription includes prism. Many online stores cannot make prism lenses, and they need precise centering – order through an optician.',
    });
  return n;
}

/** PD check: single 50–80 mm, or monocular 22–40 mm per eye. */
export function checkPd(pd: { single?: number; right?: number; left?: number }): RxNote[] {
  const n: RxNote[] = [];
  if (pd.single !== undefined && (pd.single < 50 || pd.single > 80))
    n.push({
      level: 'check',
      field: 'pd',
      text: `A PD of ${pd.single} mm is unusual for an adult distance PD (see our average PD page). A near PD is a few millimeters smaller, and a single-eye PD is about half.`,
    });
  for (const [side, v] of [
    ['right', pd.right],
    ['left', pd.left],
  ] as const)
    if (v !== undefined && (v < 22 || v > 40))
      n.push({
        level: 'check',
        field: 'pd',
        text: `A ${side} monocular PD of ${v} mm is unusual – one eye is usually about half of the total PD. Please check it.`,
      });
  return n;
}
