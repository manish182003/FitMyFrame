/** Small DOM helpers shared by the prescription tools. Values only live in the page. */
import type { EyeId, EyeRxInput, RxNote } from '../../lib/rx/prescription';

const FIELDS = ['sph', 'cyl', 'axis', 'add', 'prism', 'base'] as const;

export function readEye(form: HTMLFormElement, eye: EyeId): EyeRxInput {
  const out: EyeRxInput = {};
  for (const f of FIELDS) {
    const el = form.elements.namedItem(`${eye}-${f}`) as HTMLInputElement | HTMLSelectElement | null;
    if (el) out[f] = el.value;
  }
  return out;
}

export function fillForm(form: HTMLFormElement, values: Record<string, string>): void {
  for (const [name, v] of Object.entries(values)) {
    const el = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
    if (el) el.value = v;
  }
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = '',
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  el.append(...children);
  return el;
}

const NOTE_STYLE: Record<RxNote['level'], { cls: string; label: string }> = {
  optician: { cls: 'border-warning/40 bg-warning-soft', label: 'See an optician' },
  check: { cls: 'border-hairline-strong bg-soft', label: 'Please check' },
  info: { cls: 'border-hairline bg-elevated', label: 'Note' },
};

/** Renders notes grouped by level (optician first). Returns null when there are none. */
export function notesList(notes: RxNote[]): HTMLElement | null {
  if (!notes.length) return null;
  const order: RxNote['level'][] = ['optician', 'check', 'info'];
  const ul = h('ul', 'grid gap-2');
  for (const level of order)
    for (const n of notes.filter((x) => x.level === level)) {
      const s = NOTE_STYLE[level];
      ul.append(
        h(
          'li',
          `rounded-md border p-3 text-sm text-ink ${s.cls}`,
          h('span', 'font-medium', `${s.label}: `),
          n.text,
        ),
      );
    }
  return ul;
}

export function errorsList(errors: string[]): HTMLElement {
  return h('ul', 'list-disc pl-5', ...errors.map((e) => h('li', '', e)));
}
