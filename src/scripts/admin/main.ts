import type { Category, Country, Designer, L10n, Lang, Manufacturer, Product, Table } from '../../data/types';
import { adminUi } from '../../lib/i18n';
import { categoryIcon, categoryIcons } from '../../lib/category-icon';
import { slugify, type Problem } from '../../lib/validate';
import { $, avatar, base, flag, h, icon, lang, t, toast } from '../dom';
import * as draft from './draft';
import { editPhoto } from './editor';
import * as github from './github';
import { hasWords, translate } from './translate';

const a = adminUi[lang];
const root = $('#admin');
const other: Lang = lang === 'cs' ? 'en' : 'cs';
type Child = Node | string | undefined | false;

/* Shared bits */
const rows = <T extends draft.Row>(table: Table) => draft.data[table] as unknown as T[];
const find = <T extends draft.Row>(table: Table, id?: string | null) => rows<T>(table).find((r) => r.id === id);
const label = (r: draft.Row): string => ('last' in r ? [r.first, r.last].filter(Boolean).join(' ') : typeof r.name === 'string' ? r.name : (r.name as L10n)[lang]) || r.id;
const plain = (s: string) => slugify(s).replace(/-/g, ' ');
const flagOf = (country?: string) => find<Country>('countries', country)?.flag;
const usedIds = () => {
  const p = draft.data.products;
  const cats = new Map(draft.data.categories.map((c) => [c.id, c.parent]));
  const c = new Set<string>();
  for (const x of p) for (let i: string | null | undefined = x.category; i && !c.has(i); i = cats.get(i)) c.add(i);
  return { products: new Set(p.map((x) => x.id)), designers: new Set(p.flatMap((x) => x.designers)), manufacturers: new Set(p.map((x) => x.manufacturer)), categories: c, countries: new Set(p.map((x) => x.country)) } as Record<Table, Set<string>>;
};
const photoOf = (r: draft.Row): string | undefined => ('photos' in r ? r.photos[0] : 'photo' in r ? r.photo : undefined);
const drawing = (name: string) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'cat-icon');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<use href="${base}/categories.svg#${name}"/>`;
  return svg;
};
const categoryFace = (id: string) => drawing(categoryIcon(id, (i) => find<Category>('categories', i)));
const thumb = (table: Table, r: draft.Row, size = 56) => {
  const path = photoOf(r);
  if (table === 'countries') return flag((r as Country).flag, Math.round(size * .75));
  if (table === 'designers' || table === 'manufacturers') return avatar(label(r), flagOf((r as Designer).country), size, path && draft.photoUrl(path));
  return h('span', { class: 'thumb', style: `width:${size}px;height:${size}px` }, path ? h('img', { src: draft.photoUrl(path), alt: '', loading: 'lazy' }) : table === 'products' ? h('img', { src: `${base}/illustrations/${r.id}.svg`, alt: '', error: (e) => { (e.target as HTMLImageElement).src = `${base}/illustrations/placeholder.svg`; } }) : categoryFace(r.id));
};
/** "manufacturer x-y" or "name.en" from the validator → the label of the field */
const fieldName = (detail = '') => {
  const key = detail.split(/[ .]/)[0];
  const names: Record<string, string> = { name: a.name, slug: a.address, id: a.address, yearLabel: a.yearLabel, manufacturer: a.manufacturer, category: a.category, icon: a.icon, country: a.country, designer: a.designer, last: a.last, flag: a.flag, en: a.address, cs: a.address };
  return names[key] ?? '';
};
const problemText = (p: Problem, withName = true) => {
  const r = withName ? find(p.table, p.id) : undefined;
  return [r ? `${label(r)}:` : '', fieldName(p.detail), a[`p_${p.code}`]].filter(Boolean).join(' ');
};
const go = (hash: string) => { location.hash = hash; };

/** All categories as indented options. */
const tree = (from: string | null = null, depth = 0, skip?: string): [string, string][] =>
  rows<Category>('categories').filter((c) => c.parent === from && c.id !== skip).sort((x, y) => x.order - y.order)
    .flatMap((c) => [[c.id, `${'\u00a0\u00a0\u00a0'.repeat(depth)}${c.name[lang]}`] as [string, string], ...tree(c.id, depth + 1, skip)]);

/* Form fields. Every field writes straight into the record being edited. */
const field = (text: string, control: HTMLElement, hint?: string) => h('label', { class: 'field' }, text, control, hint ? h('small', {}, hint) : undefined);
const text = (value: string | undefined, set: (v: string) => void, attrs = {}) => h('input', { type: 'text', value: value ?? '', maxlength: 200, input: (e) => set((e.target as HTMLInputElement).value.trim()), ...attrs });
const area = (value: string | undefined, set: (v: string) => void) => h('textarea', { maxlength: 3000, input: (e) => set((e.target as HTMLTextAreaElement).value.trim()) }, value ?? '');
const number = (value: number | undefined, set: (v: number | undefined) => void, attrs = {}) => h('input', { type: 'number', step: 'any', min: 0, inputmode: 'decimal', value: value ?? '', input: (e) => { const v = (e.target as HTMLInputElement).valueAsNumber; set(Number.isFinite(v) ? v : undefined); }, ...attrs });
const select = (options: [string, string][], value: string, set: (v: string) => void) => h('select', { change: (e) => set((e.target as HTMLSelectElement).value) }, ...options.map(([v, l]) => h('option', { value: v, selected: v === value }, l)));
const check = (labelText: string, value: boolean, set: (v: boolean) => void, hint?: string) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: value, change: (e) => set((e.target as HTMLInputElement).checked) }), h('span', {}, labelText, hint ? h('small', {}, hint) : undefined));
const both = (name: string, value: Partial<L10n>) => h('div', { class: 'pair' }, ...[lang, other].map((l) => field(`${name} (${l.toUpperCase()})`, text(value[l], (v) => { value[l] = v; }))));

/** English for a Czech text that is already somewhere in the catalogue, so the same words stay translated the same way. */
const known = (cs: string) => {
  for (const table of draft.tables) for (const r of rows(table)) for (const v of Object.values(r) as Partial<L10n>[]) if (v?.cs === cs && v.en && v.en !== cs) return v.en;
  return undefined;
};
/** Translations still on their way. Saving waits for them. */
const pending = new Set<Promise<void>>();

/** A text in both languages. English follows the Czech text until somebody writes the English by hand. */
function translated(name: string, value: Partial<L10n>, multi = false) {
  const before = value.en;
  let byHand = false, ticket = 0, source = value.cs;
  const status = h('span', { role: 'status' });
  const button = h('button', { type: 'button', class: 'link', click: () => { void start(true); } }, a.trRun);
  const undo = h('button', { type: 'button', class: 'link', hidden: true, click: () => { put(before!); byHand = true; say(''); } }, a.trUndo);
  const inputs = Object.fromEntries((['cs', 'en'] as const).map((l) => [l, (multi ? area : text)(value[l], (v) => {
    value[l] = v;
    if (l === 'en') { byHand = !!v; ticket++; say(''); }
  })])) as Record<Lang, HTMLInputElement | HTMLTextAreaElement>;
  const put = (en: string) => { value.en = en; inputs.en.value = en; };
  const say = (s: string) => { status.textContent = s; undo.hidden = !before || value.en === before; };
  const run = async (force: boolean) => {
    const cs = value.cs ?? '';
    if (!force && (byHand || cs === source)) return;
    source = cs;
    byHand = false;
    const mine = ++ticket;
    if (!cs) { put(''); say(''); return; }
    say(a.trBusy);
    try {
      const en = !hasWords(cs) ? cs : known(cs) ?? await translate(cs);
      if (mine !== ticket) return;
      put(en);
      say(a.trDone);
    } catch (e) {
      console.warn('Translation failed', e);
      if (mine !== ticket) return;
      source = undefined; // the next edit tries again
      say((e as Error).message === 'limit' ? a.trLimit : a.trFail);
    }
  };
  const start = (force = false) => { const p = run(force).finally(() => pending.delete(p)); pending.add(p); return p; };
  inputs.cs.addEventListener('change', () => { void start(); });
  return h('div', { class: 'pair' }, ...[lang, other].map((l) => h('div', {}, field(`${name} (${l.toUpperCase()})`, inputs[l]), l === 'en' ? h('p', { class: 'tr' }, status, button, undo) : undefined)));
}
const group = (title: string, ...children: Child[]) => h('section', { class: 'panel' }, h('h2', { style: 'font-size:1.1rem' }, title), ...children);
const countrySelect = (value: string, set: (v: string) => void) => {
  const holder = h('span', { class: 'flag-select' });
  const s = select([['', ''], ...rows<Country>('countries').map((c): [string, string] => [c.id, c.name[lang]]).sort((x, y) => x[1].localeCompare(y[1], lang))], value, (v) => { set(v); draw(); });
  const draw = () => { const f = flagOf(s.value); holder.replaceChildren(...(f ? [flag(f, 20)] : []), s); };
  draw();
  return holder;
};

/** Search field for the long lists of makers, with an option to create a missing one. */
function picker(table: 'designers' | 'manufacturers', chosen: string[], max: number, country: () => string, changed: () => void) {
  const list = h('div', { class: 'pick-list', role: 'listbox' });
  const chips = h('div', { class: 'pills' });
  const input = h('input', { type: 'search', placeholder: a.pick, autocomplete: 'off', 'aria-label': a[table], input: () => suggest(), keydown: (e) => { if ((e as KeyboardEvent).key === 'Enter') { e.preventDefault(); list.querySelector('button')?.click(); } } });
  const pick = (id: string) => { if (max === 1) chosen.length = 0; if (!chosen.includes(id)) chosen.push(id); input.value = ''; suggest(); draw(); changed(); };
  const suggest = () => {
    const q = plain(input.value);
    const words = q.split(' ').filter(Boolean);
    const found = q ? rows(table).filter((r) => { const s = plain(label(r)); return words.every((w) => s.includes(w)); }).slice(0, 7) : [];
    list.replaceChildren(...found.map((r) => h('button', { type: 'button', role: 'option', click: () => pick(r.id) }, thumb(table, r, 36), label(r))),
      ...(q.length > 1 && !found.some((r) => plain(label(r)) === q) ? [h('button', { type: 'button', click: () => create(input.value.trim()) }, icon('plus'), `${a.createNew} „${input.value.trim()}“`)] : []));
  };
  const create = async (name: string) => {
    const id = freeId(table, name);
    const words = name.split(/\s+/);
    const row = table === 'designers' ? { id, first: words.slice(0, -1).join(' '), last: words.at(-1)!, country: country(), verified: false } : { id, name, country: country(), verified: false };
    await draft.put(table, id, row as draft.Row);
    pick(id);
  };
  const draw = () => {
    chips.replaceChildren(...chosen.map((id) => { const r = find(table, id); return h('span', { class: 'pill' }, r ? thumb(table, r, 28) : undefined, r ? label(r) : id, h('button', { type: 'button', class: 'chip-x', 'aria-label': `${t.remove}: ${r ? label(r) : id}`, click: () => { chosen.splice(chosen.indexOf(id), 1); draw(); changed(); } }, icon('close'))); }),
      ...(!chosen.length && table === 'designers' ? [h('span', { class: 'mute' }, a.noOne)] : []));
  };
  draw();
  return h('div', { class: 'picker' }, chips, input, list);
}

function freeId(table: Table, name: string) {
  const start = slugify(name) || table.slice(0, -1);
  const taken = new Set(rows(table).map((r) => r.id));
  let id = start;
  for (let n = 2; taken.has(id); n++) id = `${start}-${n}`;
  return id;
}

/** Photos of one record: add, edit, reorder, remove. */
function photoField(table: Exclude<Table, 'countries'>, id: () => string, get: () => string[], set: (p: string[]) => void, max: number) {
  const round = table === 'designers' || table === 'manufacturers';
  const grid = h('div', { class: 'photo-grid' });
  const store = async (blob: Blob, replace?: string) => {
    const path = await draft.addPhoto(table, id(), blob);
    set(replace ? get().map((p) => (p === replace ? path : p)) : max === 1 ? [path] : [...get(), path]);
    draw();
  };
  const edit = async (path: string) => {
    try {
      const res = await fetch(draft.photoUrl(path));
      if (!res.ok) throw new Error(String(res.status));
      const blob = await editPhoto(await res.blob(), round);
      if (blob) await store(blob, path);
    } catch (e) { console.error(e); toast(a.badImage); }
  };
  const input = h('input', { type: 'file', accept: 'image/*', multiple: max > 1, class: 'sr', change: async () => {
    const files = [...input.files!];
    input.value = '';
    for (const f of files) { const blob = await editPhoto(f, round); if (blob) await store(blob); }
  } });
  const draw = () => {
    const list = get();
    grid.replaceChildren(...list.map((p, i) => h('div', { class: `photo-item${round ? ' circle' : ''}` },
      h('button', { type: 'button', class: 'photo-open', 'aria-label': a.editor, click: () => edit(p) }, h('img', { src: draft.photoUrl(p), alt: '' }), i === 0 && max > 1 ? h('span', { class: 'badge' }, a.mainPhoto) : undefined),
      h('div', { class: 'photo-acts' },
        h('button', { class: 'round', type: 'button', 'aria-label': a.editor, click: () => edit(p) }, icon('edit')),
        i > 0 ? h('button', { class: 'round', type: 'button', 'aria-label': a.makeMain, title: a.makeMain, click: () => { set([p, ...list.filter((x) => x !== p)]); draw(); } }, icon('star')) : undefined,
        h('button', { class: 'round', type: 'button', 'aria-label': `${a.del}: ${a.photo}`, click: () => { set(list.filter((x) => x !== p)); draw(); } }, icon('trash'))))),
      ...(list.length < max ? [h('label', { class: `photo-add${round ? ' circle' : ''}` }, icon('upload'), a.addPhoto, input)] : []));
  };
  draw();
  return h('div', {}, grid, h('p', { class: 'note', style: 'margin-top:12px' }, a.rights));
}

/* Lists */
const filters: Partial<Record<Table, string>> = { designers: 'used', manufacturers: 'used' };
/** All drawings to pick from. The picked one is kept in the record only when it differs from the default. */
function iconField(c: Category) {
  const box = h('div', { class: 'icon-grid', role: 'group', 'aria-label': a.icon });
  const reset = h('button', { class: 'link', type: 'button', click: () => { c.icon = undefined; draw(); } }, a.iconDefault);
  const draw = () => {
    const now = categoryIcon(c.id || ' ', (i) => (i === (c.id || ' ') ? c : find<Category>('categories', i)));
    for (const b of box.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.icon === now));
    reset.hidden = !c.icon;
  };
  box.append(...[...categoryIcons].map((name) => {
    const title = find<Category>('categories', name)?.name[lang] ?? name;
    return h('button', { type: 'button', 'data-icon': name, 'aria-label': title, title, click: () => { c.icon = name === c.id ? undefined : name; draw(); } }, drawing(name));
  }));
  draw();
  return { el: group(a.icon, h('p', { class: 'note' }, a.iconHint), box, reset), draw };
}

const queries: Partial<Record<Table, string>> = {};
function listView(table: Table) {
  if (table === 'categories') return categoryView();
  const used = usedIds()[table];
  const count = new Map<string, number>();
  for (const p of draft.data.products) for (const id of table === 'designers' ? p.designers : table === 'manufacturers' ? [p.manufacturer] : table === 'countries' ? [p.country] : []) count.set(id, (count.get(id) ?? 0) + 1);
  const options: [string, string][] = [['', a.all], ...(table === 'products' ? [] : [['used', a.used], ['unused', a.unused]] as [string, string][]), ...(table === 'countries' ? [] : [['nophoto', a.noPhoto]] as [string, string][]), ...(table === 'designers' || table === 'manufacturers' ? [['check', a.unverified]] as [string, string][] : []), ['changed', a.changed]];
  const box = h('ul', { class: 'admin-list' });
  const more = h('button', { class: 'btn ghost', type: 'button', click: () => { limit += 60; draw(); } }, a.more);
  const total = h('span', {});
  let limit = 60;
  const draw = () => {
    const words = plain(queries[table] ?? '').split(' ').filter(Boolean), f = filters[table] ?? '';
    const shown = rows(table).filter((r) => {
      const s = plain(`${label(r)} ${table === 'products' ? `${(r as Product).pattern ?? ''} ${(r as Product).manufacturer} ${(r as Product).designers.join(' ')}` : ''} ${'country' in r ? find<Country>('countries', r.country)?.name[lang] : ''}`);
      return words.every((w) => s.includes(w)) && (!f || (f === 'used' && used.has(r.id)) || (f === 'unused' && !used.has(r.id)) || (f === 'nophoto' && !photoOf(r)) || (f === 'check' && !(r as Designer).verified) || (f === 'changed' && draft.isChanged(table, r.id)));
    }).sort((x, y) => ('last' in x ? x.last : label(x)).localeCompare('last' in y ? y.last : label(y), lang));
    total.textContent = `${a.results}: ${shown.length}`;
    box.replaceChildren(...shown.slice(0, limit).map((r) => h('li', {}, h('a', { href: `#${table}/${r.id}` }, thumb(table, r),
      h('span', {}, h('strong', {}, label(r)), h('small', {}, describe(table, r))),
      count.get(r.id) ? h('span', { class: 'badge soft' }, `${count.get(r.id)}×`) : undefined,
      draft.isChanged(table, r.id) ? h('span', { class: 'badge' }, a.changed) : (table === 'designers' || table === 'manufacturers') && !(r as Designer).verified && used.has(r.id) ? h('span', { class: 'badge soft' }, a.unverified) : undefined))));
    more.hidden = shown.length <= limit;
  };
  draw();
  return h('div', {},
    h('div', { class: 'admin-bar' },
      h('input', { type: 'search', value: queries[table] ?? '', placeholder: a.search, 'aria-label': a.search, input: (e) => { queries[table] = (e.target as HTMLInputElement).value; limit = 60; draw(); } }),
      select(options, filters[table] ?? '', (v) => { filters[table] = v; limit = 60; draw(); }),
      h('a', { class: 'btn', href: `#${table}/new` }, icon('plus'), a.add)),
    h('p', { class: 'status' }, total), box, h('p', { style: 'text-align:center;margin-top:20px' }, more));
}
function describe(table: Table, r: draft.Row) {
  if (table === 'products') { const p = r as Product; return [p.designers.map((d) => { const x = find('designers', d); return x ? label(x) : d; }).join(', ') || a.noOne, label(find('manufacturers', p.manufacturer) ?? { id: p.manufacturer, name: p.manufacturer, country: '' }), p.yearLabel[lang]].join(' · '); }
  if (table === 'designers') { const d = r as Designer; return [find<Country>('countries', d.country)?.name[lang], d.born && `${d.born}–${d.died ?? ''}`].filter(Boolean).join(' · '); }
  if (table === 'manufacturers') { const m = r as Manufacturer; return [m.city, find<Country>('countries', m.country)?.name[lang]].filter(Boolean).join(' · '); }
  return '';
}

function categoryView() {
  const inside = (id: string): number => draft.data.products.filter((p) => p.category === id).length + rows<Category>('categories').filter((c) => c.parent === id).reduce((n, c) => n + inside(c.id), 0);
  const siblings = (parent: string | null) => rows<Category>('categories').filter((c) => c.parent === parent).sort((x, y) => x.order - y.order);
  const move = async (c: Category, by: number) => {
    const list = siblings(c.parent), at = list.indexOf(c), to = at + by;
    if (to < 0 || to >= list.length) return;
    [list[at], list[to]] = [list[to], list[at]];
    for (const [i, x] of list.entries()) if (x.order !== i + 1) await draft.put('categories', x.id, { ...x, order: i + 1 });
    render();
  };
  const branch = (parent: string | null): HTMLElement => h('ul', { class: 'cat-tree' }, ...siblings(parent).map((c, i, all) => h('li', {},
    h('div', { class: 'cat-row' }, h('a', { href: `#categories/${c.id}` }, thumb('categories', c, 44), h('span', {}, h('strong', {}, c.name[lang]), h('small', {}, `${a.pieces}: ${inside(c.id)}`)), draft.isChanged('categories', c.id) ? h('span', { class: 'badge' }, a.changed) : undefined),
      h('span', { class: 'cat-acts' },
        h('button', { class: 'round', type: 'button', 'aria-label': `${a.up}: ${c.name[lang]}`, disabled: i === 0, click: () => move(c, -1) }, icon('up')),
        h('button', { class: 'round', type: 'button', 'aria-label': `${a.down}: ${c.name[lang]}`, disabled: i === all.length - 1, click: () => move(c, 1) }, icon('down')),
        h('a', { class: 'round', href: `#categories/new/${c.id}`, 'aria-label': `${a.addChild}: ${c.name[lang]}`, title: a.addChild }, icon('plus')))),
    siblings(c.id).length ? branch(c.id) : undefined)));
  return h('div', {}, h('p', { style: 'margin-bottom:14px' }, h('a', { class: 'btn', href: '#categories/new' }, icon('plus'), a.add)), branch(null));
}

/* Home page: pieces on the shelf under the opening text */
const PLACES = 10;
const onHome = () => rows<Product>('products').filter((p) => p.featured).sort((x, y) => Number(x.featured) - Number(y.featured));
function homeView() {
  const chosen = onHome();
  const save = async (list: Product[]) => {
    for (const p of rows<Product>('products')) {
      const place = list.findIndex((x) => x.id === p.id) + 1;
      if (Number(p.featured ?? 0) === place && typeof p.featured !== 'boolean') continue;
      const { featured: _, ...rest } = p;
      await draft.put('products', p.id, place ? { ...rest, featured: place } : rest);
    }
    render();
  };
  const move = (i: number, by: number) => { const list = [...chosen]; list.splice(i + by, 0, ...list.splice(i, 1)); save(list); };
  const face = (p: Product) => [thumb('products', p, 48), h('span', {}, h('strong', {}, label(p)), h('small', {}, describe('products', p)))];
  const list = h('ul', { class: 'admin-list' });
  const input = h('input', { type: 'search', placeholder: a.search, 'aria-label': a.homeAdd, input: () => suggest() });
  const suggest = () => {
    const words = plain(input.value).split(' ').filter(Boolean);
    list.replaceChildren(...rows<Product>('products').filter((p) => !chosen.includes(p) && words.every((w) => plain(`${label(p)} ${describe('products', p)}`).includes(w))).slice(0, 20)
      .map((p) => h('li', {}, h('div', {}, ...face(p), h('button', { class: 'round', type: 'button', 'aria-label': `${a.add}: ${label(p)}`, click: () => save([...chosen, p]) }, icon('plus'))))));
  };
  const full = chosen.length >= PLACES;
  if (!full) suggest();
  return h('div', {}, h('p', { class: 'note', style: 'margin-bottom:14px' }, a.homeHint),
    chosen.length ? h('ol', { class: 'admin-list home-list' }, ...chosen.map((p, i) => h('li', {}, h('div', {}, ...face(p), h('span', { class: 'cat-acts' },
      h('button', { class: 'round', type: 'button', 'aria-label': `${a.up}: ${label(p)}`, disabled: i === 0, click: () => move(i, -1) }, icon('up')),
      h('button', { class: 'round', type: 'button', 'aria-label': `${a.down}: ${label(p)}`, disabled: i === chosen.length - 1, click: () => move(i, 1) }, icon('down')),
      h('button', { class: 'round', type: 'button', 'aria-label': `${t.remove}: ${label(p)}`, click: () => save(chosen.filter((x) => x !== p)) }, icon('close'))))))) : h('p', { class: 'mute' }, a.homeEmpty),
    h('h2', { style: 'font-size:1.25rem;margin:34px 0 14px' }, a.homeAdd), full ? h('p', { class: 'mute' }, a.homeFull) : h('div', { class: 'picker' }, input, list));
}

/* Record forms */
function formView(table: Table, id: string, parent?: string) {
  const old = find(table, id);
  const fresh = id === 'new';
  if (!fresh && !old) return h('div', { class: 'empty' }, h('p', {}, t.notFound), h('a', { class: 'btn', href: `#${table}` }, a.back));
  const l10n = (): L10n => ({ en: '', cs: '' });
  const blank: Record<Table, () => unknown> = {
    products: () => ({ id: '', slug: l10n(), name: l10n(), designers: [], manufacturer: '', category: '', country: 'czechoslovakia', yearFrom: undefined, yearLabel: l10n(), materials: l10n(), size: {}, text: l10n(), photos: [] }),
    categories: () => ({ id: '', parent: parent ?? null, order: 999, slug: l10n(), name: l10n() }),
    designers: () => ({ id: '', first: '', last: '', country: 'czechoslovakia', bio: l10n(), verified: true }),
    manufacturers: () => ({ id: '', name: '', country: 'czechoslovakia', bio: l10n(), verified: true }),
    countries: () => ({ id: '', flag: '', slug: l10n(), name: l10n() }),
  };
  const row = structuredClone(old ?? blank[table]()) as draft.Row;
  // photos of a new record need a folder before it has an id
  const folder = fresh ? `n${Date.now().toString(36)}` : id;
  const body = h('div', { class: 'admin-form' });

  const addressField = (r: { slug: L10n }) => group(a.address, h('p', { class: 'note' }, a.addressHint), both(a.address, r.slug));
  if (table === 'products') {
    const p = row as Product;
    const maker = p.manufacturer ? [p.manufacturer] : [];
    body.append(
      group(a.photos, photoField('products', () => folder, () => p.photos, (v) => { p.photos = v; }, 12)),
      group(a.basics, translated(a.name, p.name),
        h('div', { class: 'field' }, a.designer, picker('designers', p.designers, 4, () => p.country, () => {})),
        h('div', { class: 'field' }, a.manufacturer, picker('manufacturers', maker, 1, () => p.country, () => { p.manufacturer = maker[0] ?? ''; })),
        field(a.category, select([['', ''], ...tree()], p.category, (v) => { p.category = v; }))),
      group(a.origin, field(a.country, countrySelect(p.country, (v) => { p.country = v; })),
        h('div', { class: 'pair' }, field(a.yearFrom, number(p.yearFrom, (v) => { p.yearFrom = v!; }, { min: 1920, max: 1989, step: 1 })), field(a.yearTo, number(p.yearTo, (v) => { p.yearTo = v; }, { min: 1920, max: 2100, step: 1 }))),
        translated(a.yearLabel, p.yearLabel), h('p', { class: 'note' }, a.yearLabelHint)),
      group(a.details, h('div', { class: 'quad' }, ...([['w', a.width], ['d', a.depth], ['h', a.height], ['diameter', a.diameter]] as const).map(([k, l]) => field(`${l} (${a.cm})`, number(p.size[k], (v) => { if (v === undefined) delete p.size[k]; else p.size[k] = v; })))),
        field(a.pattern, text(p.pattern, (v) => { p.pattern = v || undefined; })), translated(a.materials, p.materials), translated(a.text, p.text, true)),
      addressField(p));
  } else if (table === 'categories') {
    const c = row as Category;
    const icons = iconField(c);
    body.append(
      group(a.basics, translated(a.name, c.name), field(a.parent, select([['', a.topLevel], ...tree(null, 0, fresh ? undefined : id)], c.parent ?? '', (v) => { c.parent = v || null; icons.draw(); }))),
      icons.el,
      group(a.photo, photoField('categories', () => folder, () => (c.photo ? [c.photo] : []), (v) => { c.photo = v[0]; }, 1)), addressField(c));
  } else if (table === 'countries') {
    const c = row as Country;
    const flags = [...new Set(rows<Country>('countries').map((x) => x.flag))].sort();
    const choice = h('div', { class: 'flag-grid', role: 'group', 'aria-label': a.flag });
    const drawFlags = () => choice.replaceChildren(...flags.map((f) => h('button', { type: 'button', class: 'ring', 'aria-label': f, 'aria-pressed': String(f === c.flag), click: () => { c.flag = f; drawFlags(); } }, flag(f, 30))));
    drawFlags();
    body.append(group(a.basics, translated(a.name, c.name)), group(a.flag, choice), addressField(c));
  } else {
    const m = row as Designer & Manufacturer;
    m.bio ??= l10n();
    const isDesigner = table === 'designers';
    body.append(
      group(a.photo, photoField(table, () => folder, () => (m.photo ? [m.photo] : []), (v) => { m.photo = v[0]; }, 1)),
      group(a.basics,
        isDesigner ? h('div', { class: 'pair' }, field(a.first, text(m.first, (v) => { m.first = v; })), field(a.last, text(m.last, (v) => { m.last = v; }))) : field(a.name, text(m.name as unknown as string, (v) => { (m as unknown as Manufacturer).name = v; })),
        isDesigner ? h('div', { class: 'pair' }, field(a.born, number(m.born, (v) => { m.born = v; }, { step: 1 })), field(a.died, number(m.died, (v) => { m.died = v; }, { step: 1 }))) : field(a.city, text(m.city, (v) => { m.city = v || undefined; })),
        field(a.country, countrySelect(m.country, (v) => { m.country = v; })), translated(a.bio, m.bio, true),
        check(a.verified, !!m.verified, (v) => { m.verified = v; }, a.verifiedHint)));
  }

  const errors = h('div', { class: 'admin-errors', role: 'alert', hidden: true });
  const fill = (v?: L10n) => { if (v) { v.en ||= v.cs; v.cs ||= v.en; } };
  let saving = false;
  const save = async () => {
    if (saving) return;
    saving = true;
    // on a phone the tapped button does not take the focus, so the last field has not reported its change yet
    (document.activeElement as HTMLElement | null)?.blur();
    const button = form.querySelector<HTMLButtonElement>('.admin-save .btn')!;
    button.disabled = true;
    try { await Promise.all(pending); if (form.isConnected) await store(); } finally { saving = false; button.disabled = false; }
  };
  const store = async () => {
    const r = structuredClone(row) as draft.Row & { name?: string | L10n; slug?: L10n };
    const missing = Object.values(r).some((v) => v && typeof v === 'object' && 'cs' in v && v.cs && !v.en && hasWords(v.cs) && v !== r.slug);
    if (typeof r.name === 'object') fill(r.name);
    if ('materials' in r) { fill(r.materials); fill(r.text); }
    if ('bio' in r) { fill(r.bio); if (!r.bio?.en) delete r.bio; }
    if ('yearLabel' in r && r.yearFrom) {
      const auto = r.yearTo && r.yearTo !== r.yearFrom ? `${r.yearFrom}–${r.yearTo}` : String(r.yearFrom);
      // labels made from the years follow them, hand-written ones stay
      const was = old as Product | undefined;
      const wasAuto = was && (was.yearTo && was.yearTo !== was.yearFrom ? `${was.yearFrom}–${was.yearTo}` : String(was.yearFrom));
      for (const l of ['en', 'cs'] as const) if (!r.yearLabel[l] || r.yearLabel[l] === wasAuto) r.yearLabel[l] = auto;
    }
    if (r.slug && typeof r.name === 'object') for (const l of ['en', 'cs'] as const) r.slug[l] = slugify(r.slug[l] || r.name[l]);
    if (fresh) r.id = freeId(table, table === 'products' ? `${find<Designer>('designers', (r as Product).designers[0])?.last ?? ''} ${(r.name as L10n).en}` : table === 'countries' || table === 'categories' ? (r.name as L10n).en : label(r));
    if (table === 'categories' && (fresh || (r as Category).parent !== (old as Category).parent)) (r as Category).order = 1 + Math.max(0, ...rows<Category>('categories').filter((c) => c.parent === (r as Category).parent && c.id !== r.id).map((c) => c.order));
    if (fresh && table === 'products') (r as Product).addedAt = new Date().toISOString().slice(0, 10);
    const bad = draft.check(table, r);
    errors.hidden = !bad.length;
    errors.replaceChildren(h('strong', {}, a.fix), h('ul', {}, ...[...new Set(bad.map((p) => problemText(p, false)))].map((x) => h('li', {}, x))));
    if (bad.length) { errors.scrollIntoView({ block: 'center' }); return; }
    // drop undefined keys, so that the stored record equals its JSON
    await draft.put(table, r.id, JSON.parse(JSON.stringify(r)));
    toast(missing ? a.savedCs : a.saved);
    go(table);
  };
  const remove = async () => {
    const users = draft.usage(table, id);
    if (users.length) { toast(`${a.usedBy}: ${users.slice(0, 3).join(', ')}${users.length > 3 ? '…' : ''}`); return; }
    if (!confirm(a.deleteAsk)) return;
    await draft.put(table, id, null);
    go(table);
  };
  const form = h('form', { submit: (e) => { e.preventDefault(); void save(); }, keydown: (e) => { if ((e as KeyboardEvent).key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') e.preventDefault(); } },
    h('div', { class: 'form-top' }, h('a', { class: 'round', href: `#${table}`, 'aria-label': a.back }, icon('left')), h('h2', {}, fresh ? `${a[table]}: ${a.newRecord.toLowerCase()}` : label(old!))),
    h('p', { class: 'note', style: 'margin-bottom:18px' }, a.trHint), body, errors,
    h('div', { class: 'admin-save' }, h('button', { class: 'btn' }, icon('check'), a.save), h('a', { class: 'btn ghost', href: `#${table}` }, a.cancel), fresh ? undefined : h('button', { class: 'link', type: 'button', click: remove }, a.del)));
  return form;
}

/* Publishing */
let message = '';
let running = false;
function publishView() {
  const list = draft.changes(), bad = draft.problems(), photos = draft.pendingPhotos().length, token = github.getToken();
  const say = (s: string) => { message = s; const el = document.querySelector('#publish-status'); if (el) el.textContent = s; };
  const run = async () => {
    if (running) return;
    running = true;
    render();
    try {
      const sha = await github.publish((s, n) => say(`${a[s]} ${n ?? ''}`));
      say(a.s_build);
      render();
      say((await github.deployed(sha, base)) ? a.s_done : a.s_slow);
    } catch (e) {
      console.error(e);
      const status = (e as { status?: number }).status;
      if (status === 401 || status === 403) { github.forgetToken(); say(a.tokenBad); } else say(status === 422 || status === 409 ? a.conflict : `${a.s_fail}: ${(e as Error).message}`);
    } finally { running = false; render(); }
  };
  const tokenInput = h('input', { type: 'password', autocomplete: 'off', placeholder: 'github_pat_…' });
  let keep = true;
  const link = (href: string, s: string) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, s);
  return h('div', { class: 'two' },
    h('section', { class: 'panel' }, h('h2', {}, `${a.changes} `, h('span', { class: 'mute' }, String(list.length))),
      list.length ? h('ul', { class: 'admin-list' }, ...list.map((c) => { const r = find(c.table, c.id); return h('li', {}, h('div', {}, r ? thumb(c.table, r, 44) : h('span', { class: 'thumb', style: 'width:44px;height:44px' }, icon('trash')), h('span', {}, h('strong', {}, r ? label(r) : c.id), h('small', {}, `${a[c.table]}, ${a[c.kind]}`)), h('button', { class: 'btn small ghost', type: 'button', disabled: running, click: async () => { await draft.revert(c.table, c.id); render(); } }, a.revert))); })) : h('p', { class: 'mute' }, a.noChanges),
      photos ? h('p', { class: 'mute' }, `${a.newPhotos}: ${photos}`) : undefined,
      bad.length ? h('div', { class: 'admin-errors' }, h('strong', {}, a.fix), h('ul', {}, ...[...new Set(bad.map((p) => problemText(p)))].map((x) => h('li', {}, x)))) : undefined,
      h('p', { id: 'publish-status', role: 'status' }, message),
      token ? h('div', { class: 'btns' }, h('button', { class: 'btn', type: 'button', disabled: running || !list.length || !!bad.length, click: run }, icon('upload'), a.publishNow)) : undefined,
      list.length ? h('button', { class: 'link', type: 'button', disabled: running, click: async () => { if (confirm(a.discardAsk)) { await draft.clear(); render(); } } }, a.discard) : undefined),
    token ? h('section', { class: 'panel dark' }, h('h2', {}, 'GitHub'), h('p', { class: 'with-flag' }, icon('check'), `${a.connected} ${draft.repo}`), h('p', {}, link(`https://github.com/${draft.repo}/actions`, 'GitHub Actions')), h('button', { class: 'link', type: 'button', click: () => { github.forgetToken(); render(); } }, a.disconnect))
      : h('form', { class: 'panel dark', submit: async (e) => { e.preventDefault(); if (await github.connect(tokenInput.value.trim(), keep)) { message = ''; await github.sync().catch(console.error); render(); } else toast(a.tokenBad); } },
        h('h2', {}, a.connect), h('p', {}, a.tokenHelp),
        h('ol', { class: 'numbered' }, h('li', {}, link('https://github.com/settings/personal-access-tokens/new', a.token1)), h('li', {}, `${a.token2} ${draft.repo}`), h('li', {}, a.token3), h('li', {}, a.token4)),
        field(a.token, tokenInput), check(a.remember, true, (v) => { keep = v; }), h('p', { class: 'note' }, a.tokenWarn), h('div', { class: 'btns' }, h('button', { class: 'btn' }, a.connect))));
}

function render() {
  const [table = 'products', id, parent] = location.hash.slice(1).split('/') as [string, string?, string?];
  const at = (draft.tables as string[]).includes(table) || table === 'publish' || table === 'home' ? table : 'products';
  const n = draft.changes().length;
  root.replaceChildren(
    h('nav', { class: 'pills admin-tabs', 'aria-label': t.admin }, ...draft.tables.map((x) => h('a', { class: 'pill', href: `#${x}`, 'aria-current': x === at ? 'page' : undefined }, a[x], h('small', {}, String(draft.data[x].length)))),
      h('a', { class: 'pill', href: '#home', 'aria-current': at === 'home' ? 'page' : undefined }, a.home, h('small', {}, String(onHome().length))),
      h('a', { class: 'pill', href: '#publish', 'aria-current': at === 'publish' ? 'page' : undefined }, icon('upload'), a.publish, n ? h('span', { class: 'badge' }, String(n)) : undefined)),
    at === 'publish' ? publishView() : at === 'home' ? homeView() : id ? formView(at as Table, id, parent) : listView(at as Table));
}
let where = location.hash;
addEventListener('hashchange', () => { render(); if (where !== location.hash) scrollTo(0, 0); where = location.hash; });

await draft.load();
await github.sync().catch(console.error);
render();
