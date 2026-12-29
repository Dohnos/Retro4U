import type { CatalogItem } from '../data/types';
import { h, t } from './dom';
import type { Collection, Piece } from './store';

/** What a shelf needs to know about a piece, whether it comes from the catalogue or from the owner. */
export interface PieceView { title: string; designer: string; sort: string; manufacturer: string; year: string; yearNo?: number; pattern?: string; height?: number; src?: string; photo: boolean; url?: string; note?: string }

export function pieceView(p: Piece, items: CatalogItem[]): PieceView | undefined {
  if (p.own) {
    const o = p.own;
    return { title: o.title, designer: o.designer, sort: o.designer.split(' ').pop() || '\uffff', manufacturer: o.manufacturer, year: o.year ? String(o.year) : '', yearNo: o.year, pattern: o.pattern, height: o.height, src: o.photo, photo: true, note: o.note };
  }
  const i = items.find((x) => x.id === p.productId);
  return i && { title: i.name, designer: i.designer, sort: i.designerSort, manufacturer: i.manufacturer, year: i.yearLabel, yearNo: i.year, pattern: i.pattern, height: i.height, src: i.src, photo: i.photo, url: i.url };
}

export function pieceBody(v: PieceView, max: number) {
  const img = v.src
    ? h('img', { src: v.src, alt: '', class: v.photo ? 'photo' : '', draggable: 'false', style: `--s:${(v.height ?? max) / max}` })
    : h('span', { class: 'mono', style: 'width:110px;height:110px' }, v.title.slice(0, 1).toUpperCase());
  return [h('div', { class: 'stage' }, img), h('div', { class: 'cap' }, h('h3', {}, v.title), h('p', {}, [v.designer, v.year].filter(Boolean).join(', ')))];
}

const defaults: Record<string, string> = { glass: t.secGlass, ceramics: t.secCeramics, seating: t.secSeating, lighting: t.secLighting, storage: t.secStorage, other: t.secOther };
export const sectionName = (s: Collection['sections'][number]) => s.name ?? defaults[s.id] ?? s.id;
