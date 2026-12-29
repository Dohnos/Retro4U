import type { CatalogItem, Lang } from '../data/types';
import { euCodes } from '../data/geo';
import { countryName, ui } from '../lib/i18n';
import { icons, type IconName } from '../lib/icons';

export const lang = document.documentElement.lang as Lang;
export const t = ui[lang];
export const base = document.documentElement.dataset.base ?? '';
export const link = (view: string) => document.documentElement.dataset[view]!;

let catalogRequest: Promise<CatalogItem[]> | undefined;
export const catalog = (): Promise<CatalogItem[]> => (catalogRequest ??= fetch(`${base}/data/${lang}.json`).then((r) => r.json()));

export const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

type Attrs = Record<string, string | number | boolean | undefined | ((e: Event) => void)>;
/** Builds elements with textContent only, so stored text can never become markup. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: (Node | string | undefined | false)[]) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === 'function') el.addEventListener(k, v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== undefined && v !== false) el.setAttribute(k, String(v));
  }
  el.append(...children.filter((c): c is Node | string => !!c));
  return el;
}

export function icon(name: IconName) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = icons[name];
  return svg;
}

export const flag = (code: string, size = 20) =>
  h('img', { class: 'flag', src: `${base}/flags/${code.toLowerCase()}.svg`, alt: '', width: size, height: size });

export const initials = (name: string) =>
  name.split(/\s+/).map((w) => w[0] ?? '').filter((c) => /[\p{L}\d]/u.test(c)).slice(0, 2).join('').toUpperCase() || (name.match(/[\p{L}\d]/u)?.[0] ?? '?').toUpperCase();

export function avatar(name: string, country?: string, size = 64, src?: string) {
  return h('span', { class: 'avatar', style: `--a:${size}px`, 'aria-hidden': 'true' },
    src ? h('img', { class: 'face', src, alt: '' }) : h('span', { class: 'face' }, initials(name)),
    country ? flag(country, Math.round(size * 0.36)) : undefined);
}

export function toast(text: string) {
  document.querySelector('.toast')?.remove();
  const el = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(el);
  setTimeout(() => el.remove(), 3200);
}

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'number' | 'textarea' | 'select' | 'country' | 'file';
  required?: boolean;
  options?: [string, string][];
  value?: string | number;
  hint?: string;
  min?: number;
  max?: number;
}
export type Values = Record<string, string> & { file?: never };

/** One dialog for every form on the site. The handler returns false to keep it open. */
export function formDialog(opts: { title: string; text?: string; fields: Field[]; submit: string; extra?: { label: string; run: () => void }; onClose?: () => void; onSubmit: (v: Values, files: Record<string, File | undefined>) => Promise<boolean | void> }) {
  const control = (f: Field) => {
    const common = { name: f.name, required: f.required, value: f.value };
    if (f.type === 'textarea') return h('textarea', { name: f.name, required: f.required, maxlength: 1000 }, String(f.value ?? ''));
    if (f.type === 'select') return h('select', { name: f.name, required: f.required }, ...f.options!.map(([v, l]) => h('option', { value: v, selected: v === f.value }, l)));
    if (f.type === 'country') {
      const select = h('select', { name: f.name, required: f.required }, h('option', { value: '' }), ...countryOptions().map(([v, l]) => h('option', { value: v, selected: v === f.value }, l)));
      const holder = h('span', { class: 'flag-select' });
      const draw = () => holder.replaceChildren(...(select.value ? [flag(select.value, 24)] : []), select);
      select.addEventListener('change', draw);
      draw();
      return holder;
    }
    if (f.type === 'file') return h('input', { name: f.name, type: 'file', accept: 'image/*' });
    if (f.type === 'number') return h('input', { ...common, type: 'number', min: f.min ?? 0, max: f.max, step: 'any', inputmode: 'decimal' });
    return h('input', { ...common, type: f.type ?? 'text', maxlength: 120, autocomplete: f.type === 'email' ? 'email' : undefined });
  };
  const form = h('form', {},
    h('div', { class: 'form-head' }, h('div', {}, h('h2', { style: 'font-size:1.25rem' }, opts.title), opts.text ? h('p', { class: 'note', style: 'margin-top:8px' }, opts.text) : undefined),
      h('button', { type: 'button', class: 'round', 'aria-label': t.close, click: () => dialog.close() }, icon('close'))),
    ...opts.fields.map((f) => h('label', { class: 'field' }, f.label, control(f), f.hint ? h('small', {}, f.hint) : undefined)),
    h('div', { class: 'btns' }, h('button', { class: 'btn' }, opts.submit),
      opts.extra ? h('button', { class: 'link', type: 'button', click: () => { opts.onClose = undefined; dialog.close(); opts.extra!.run(); } }, opts.extra.label) : undefined));
  const dialog = h('dialog', { class: 'form' }, form);
  let busy = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    busy = true;
    const data = new FormData(form);
    const values: Record<string, string> = {};
    const files: Record<string, File | undefined> = {};
    data.forEach((v, k) => { if (v instanceof File) files[k] = v.size ? v : undefined; else values[k] = v.trim(); });
    try {
      if ((await opts.onSubmit(values as Values, files)) !== false) dialog.close();
    } catch (err) {
      console.error(err);
      toast(t.storageFull);
    } finally {
      busy = false;
    }
  });
  dialog.addEventListener('close', () => { dialog.remove(); opts.onClose?.(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  document.body.append(dialog);
  dialog.showModal();
}

export const countryOptions = () =>
  euCodes.map((c): [string, string] => [c, countryName(c, lang)]).sort((a, b) => a[1].localeCompare(b[1], lang));
