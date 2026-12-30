import type { CatalogItem } from '../data/types';
import { countryName } from '../lib/i18n';
import { h, lang, t } from './dom';
import { store, uid, type Collection, type Piece, type Section } from './store';

interface Named { name: string; url?: string }
/** What a shelf needs to know about a piece, whether it comes from the catalogue or from the owner. */
export interface PieceView {
  title: string; designer: string; sort: string; manufacturer: string; year: string; yearNo?: number; pattern?: string; height?: number; src?: string; photo: boolean; url?: string; note?: string;
  authors: Named[]; maker?: Named; flag?: string; country?: string;
}

export function pieceView(p: Piece, items: CatalogItem[]): PieceView | undefined {
  if (p.own) {
    const o = p.own;
    return {
      title: o.title, designer: o.designer, sort: o.designer.split(' ').pop() || '\uffff', manufacturer: o.manufacturer, year: o.year ? String(o.year) : '', yearNo: o.year, pattern: o.pattern, height: o.height, src: o.photo, photo: true, note: o.note,
      authors: o.designer ? [{ name: o.designer }] : [], maker: o.manufacturer ? { name: o.manufacturer } : undefined, flag: o.country?.toLowerCase(), country: o.country && countryName(o.country, lang),
    };
  }
  const i = items.find((x) => x.id === p.productId);
  return i && {
    title: i.name, designer: i.designer, sort: i.designerSort, manufacturer: i.manufacturer, year: i.yearLabel, yearNo: i.year, pattern: i.pattern, height: i.height, src: i.src, photo: i.photo, url: i.url,
    authors: i.authors, maker: { name: i.manufacturer, url: i.makerUrl }, flag: i.flag, country: i.country,
  };
}

export function pieceBody(v: PieceView, max: number) {
  const img = v.src
    ? h('img', { src: v.src, alt: '', class: v.photo ? 'photo' : '', draggable: 'false', style: `--s:${(v.height ?? max) / max}` })
    : h('span', { class: 'mono', style: 'width:110px;height:110px' }, v.title.slice(0, 1).toUpperCase());
  return [h('div', { class: 'stage' }, img), h('div', { class: 'cap' }, h('h3', {}, v.title), h('p', {}, [v.designer, v.year].filter(Boolean).join(', ')))];
}

/* Sections */
export interface Category { id: string; parent: string | null; name: string }
/** Filled in by the Categories component on pages that show sections. */
export const categories: Category[] = JSON.parse(document.querySelector('#category-data')?.textContent ?? '[]');
const byId = new Map(categories.map((c) => [c.id, c]));
const trail = (id?: string): Category[] => { const c = id ? byId.get(id) : undefined; return c ? [...trail(c.parent ?? undefined), c] : []; };
export const categoryPath = (id: string) => trail(id).map((c) => c.name).join(' › ');

/** Names of the sections every collection started with before 0.3.7. */
const defaults: Record<string, string> = { glass: t.secGlass, ceramics: t.secCeramics, seating: t.secSeating, lighting: t.secLighting, storage: t.secStorage, other: t.secOther };
export const sectionName = (s: Section) => s.name || (s.category && byId.get(s.category)?.name) || defaults[s.id] || t.section;

/** Sections from one branch of the catalogue stand together under its main category. */
export interface Group { key: string; name: string; sections: Section[] }
export function groups(c: Collection): Group[] {
  const all = new Map<string, Group>();
  for (const s of c.sections) {
    const top = trail(s.category)[0];
    const key = top?.id ?? s.id;
    const g = all.get(key) ?? { key, name: top?.name ?? sectionName(s), sections: [] };
    // the section of the main category itself has no heading of its own, so it goes first
    if (top && s.category === top.id && g.sections[0]?.category !== top.id) { g.name = sectionName(s); g.sections.unshift(s); } else g.sections.push(s);
    all.set(key, g);
  }
  return [...all.values()];
}
/** True for a section shown directly under the heading of its group. */
export const isMain = (g: Group, s: Section) => s === g.sections[0] && (!s.category || s.category === g.key || !byId.has(s.category));

interface DrawOptions {
  piece: (p: Piece, v: PieceView, max: number) => HTMLElement;
  groupTools?: (g: Group) => HTMLElement | undefined;
  sectionTools?: (g: Group, s: Section) => HTMLElement | undefined;
  empty?: boolean;
}
export function drawSections(c: Collection, items: CatalogItem[], o: DrawOptions): HTMLElement[] {
  const rows = (s: Section) => c.pieces.filter((p) => p.section === s.id).map((p) => ({ p, v: pieceView(p, items) })).filter((x): x is { p: Piece; v: PieceView } => !!x.v);
  const count = (n: number) => h('span', { class: 'count', 'aria-label': `${t.piecesCount}: ${n}` }, String(n));
  return groups(c).map((g) => {
    const list = g.sections.map((s) => ({ s, found: rows(s) })).filter((x) => o.empty || x.found.length);
    if (!list.length) return undefined;
    const main = g.sections.find((s) => isMain(g, s));
    return h('section', { class: 'sec', id: `s-${g.key}` },
      h('div', { class: 'sec-head' }, h('h2', {}, g.name), count(list.reduce((n, x) => n + x.found.length, 0)), main && o.sectionTools?.(g, main), o.groupTools?.(g)),
      ...list.map(({ s, found }) => {
        const max = Math.max(1, ...found.map((x) => x.v.height ?? 0));
        return h('div', { class: 'sub' },
          isMain(g, s) ? undefined : h('div', { class: 'sub-head' }, h('h3', {}, sectionName(s)), count(found.length), o.sectionTools?.(g, s)),
          h('ul', { class: `shelf${c.scale ? ' scaled' : ''}${(c.cols ?? 0) >= 6 ? ' dense' : ''}`, 'data-style': c.style, 'data-section': s.id, 'data-empty': t.emptyShelf, style: c.cols ? `--cols:${c.cols}` : undefined }, ...found.map((x) => o.piece(x.p, x.v, max))));
      }));
  }).filter((x): x is HTMLElement => !!x);
}

/** The section a catalogue piece belongs to. The closest category wins, a missing one is added. */
export function placeFor(c: Collection, item: CatalogItem): string {
  for (const id of [...item.category].reverse()) {
    const s = c.sections.find((x) => x.category === id);
    if (s) return s.id;
  }
  return addSection(c, { category: item.category.at(-1) });
}
export function addSection(c: Collection, s: Omit<Section, 'id'>): string {
  const id = uid();
  c.sections.push({ id, ...s });
  return id;
}
/** Adds a catalogue piece to the visitor's collection, once. */
export async function collect(item: CatalogItem) {
  const c = await store.collection();
  if (c.pieces.some((p) => p.productId === item.id)) return;
  c.pieces.push({ id: uid(), section: placeFor(c, item), productId: item.id });
  await store.saveCollection(c);
}
