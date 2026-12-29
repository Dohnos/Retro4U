import type { CatalogItem, Lang } from '../data/types';
import { euCodes } from '../data/taxonomy';
import { countryName, ui } from '../lib/i18n';
import { icons, type IconName } from '../lib/icons';
import { store, type Profile } from './store';

export const lang = document.documentElement.lang as Lang;
export const t = ui[lang];
const base = document.documentElement.dataset.base ?? '';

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

export function toast(text: string) {
  document.querySelector('.toast')?.remove();
  const el = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(el);
  setTimeout(() => el.remove(), 3200);
}

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'textarea' | 'select' | 'file';
  required?: boolean;
  options?: [string, string][];
  value?: string | number;
  hint?: string;
  min?: number;
  max?: number;
}
export type Values = Record<string, string> & { file?: never };

/** One dialog for every form on the site. The handler returns false to keep it open. */
export function formDialog(opts: { title: string; text?: string; fields: Field[]; submit: string; onSubmit: (v: Values, files: Record<string, File | undefined>) => Promise<boolean | void> }) {
  const control = (f: Field) => {
    const common = { name: f.name, required: f.required, value: f.value };
    if (f.type === 'textarea') return h('textarea', { name: f.name, required: f.required, maxlength: 1000 }, String(f.value ?? ''));
    if (f.type === 'select') return h('select', { name: f.name, required: f.required }, ...f.options!.map(([v, l]) => h('option', { value: v, selected: v === f.value }, l)));
    if (f.type === 'file') return h('input', { name: f.name, type: 'file', accept: 'image/*' });
    if (f.type === 'number') return h('input', { ...common, type: 'number', min: f.min ?? 0, max: f.max, step: 'any', inputmode: 'decimal' });
    return h('input', { ...common, type: 'text', maxlength: 120 });
  };
  const form = h('form', {},
    h('div', { class: 'form-head' }, h('div', {}, h('h2', { style: 'font-size:1.25rem' }, opts.title), opts.text ? h('p', { class: 'note', style: 'margin-top:8px' }, opts.text) : undefined),
      h('button', { type: 'button', class: 'round', 'aria-label': t.close, click: () => dialog.close() }, icon('close'))),
    ...opts.fields.map((f) => h('label', { class: 'field' }, f.label, control(f), f.hint ? h('small', {}, f.hint) : undefined)),
    h('div', { class: 'btns' }, h('button', { class: 'btn' }, opts.submit)));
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
  dialog.addEventListener('close', () => dialog.remove());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  document.body.append(dialog);
  dialog.showModal();
}

export const countryOptions = () =>
  euCodes.map((c): [string, string] => [c, countryName(c, lang)]).sort((a, b) => a[1].localeCompare(b[1], lang));

export function profileFields(p?: Profile, seller = true): Field[] {
  return [
    { name: 'pName', label: t.yourName, required: true, value: p?.name },
    ...(seller ? [{ name: 'pType', label: t.sellerType, type: 'select' as const, value: p?.type ?? 'private', options: [['private', t.private], ['company', t.company]] as [string, string][] }] : []),
    { name: 'pCountry', label: t.country, type: 'select', required: true, value: p?.country ?? (lang === 'cs' ? 'CZ' : ''), options: [['', ''], ...countryOptions()] },
    ...(seller ? [{ name: 'pCity', label: t.city, required: true, value: p?.city }] : []),
  ];
}

/** Fields still missing from the profile: none, or all of them. */
export const missingProfile = (p: Profile | undefined, seller: boolean) => (p && (!seller || p.city) ? [] : profileFields(p, seller));

export async function profileFrom(v: Values, old?: Profile): Promise<Profile> {
  if (!v.pName) return old!;
  const p: Profile = { name: v.pName, type: (v.pType as Profile['type']) ?? old?.type ?? 'private', country: v.pCountry, city: v.pCity ?? old?.city ?? '' };
  await store.saveProfile(p);
  return p;
}
