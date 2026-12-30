import { flag, h, t } from './dom';
import type { PieceView } from './pieces';

interface Row { name: string; url?: string; flag?: string; n: number }
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

function tally(rows: Omit<Row, 'n'>[]): Row[] {
  const all = new Map<string, Row>();
  for (const r of rows) {
    const key = plain(r.name);
    const old = all.get(key);
    all.set(key, { ...r, ...old, url: old?.url ?? r.url, n: (old?.n ?? 0) + 1 });
  }
  return [...all.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
}

/** Numbers about a collection: authors, makers, countries and how the pieces spread over the decades. */
export function statsEl(views: PieceView[]): HTMLElement {
  const authors = tally(views.flatMap((v) => v.authors));
  const makers = tally(views.flatMap((v) => v.maker ?? []));
  const countries = tally(views.flatMap((v) => (v.country ? [{ name: v.country, flag: v.flag }] : [])));
  const years = views.flatMap((v) => v.yearNo ?? []).sort((a, b) => a - b);
  const [from, to] = [years[0], years.at(-1)!];
  const tile = (label: string, value: string) => h('div', {}, h('dt', {}, label), h('dd', {}, value));

  const decade = (y: number) => Math.floor(y / 10) * 10;
  const bars = years.length ? Array.from({ length: (decade(to) - decade(from)) / 10 + 1 }, (_, i) => decade(from) + i * 10).map((d) => ({ d, n: years.filter((y) => decade(y) === d).length })) : [];
  const top = Math.max(1, ...bars.map((b) => b.n));

  const item = (r: Row) => h('li', {}, r.flag ? flag(r.flag, 20) : undefined, r.url ? h('a', { href: r.url }, r.name) : h('span', {}, r.name), h('span', { class: 'n' }, String(r.n)));
  const list = (title: string, rows: Row[]) => rows.length ? h('div', {}, h('h3', {}, title), h('ul', { class: 'stat-list' }, ...rows.slice(0, 5).map(item)),
    rows.length > 5 ? h('details', {}, h('summary', {}, `${t.showAll} (${rows.length})`), h('ul', { class: 'stat-list' }, ...rows.slice(5).map(item))) : undefined) : undefined;

  return h('section', { class: 'collection-stats', 'aria-label': t.statistics },
    h('dl', { class: 'stats' }, tile(t.piecesCount, String(views.length)), tile(t.statAuthors, String(authors.length)), tile(t.statMakers, String(makers.length)),
      tile(t.statYears, years.length ? (from === to ? String(from) : `${from}–${to}`) : '–'), tile(t.statCountries, String(countries.length))),
    h('details', { class: 'stat-more', open: matchMedia('(min-width: 700px)').matches }, h('summary', {}, t.statistics), h('div', { class: 'stat-grid' },
      bars.length ? h('div', { class: 'stat-years' }, h('h3', {}, t.statDecades), h('ul', { class: 'bars' }, ...bars.map((b) => h('li', { title: `${b.d}–${b.d + 9}: ${b.n}` },
        h('span', { class: 'col' }, h('span', { class: 'n' }, b.n ? String(b.n) : ''), h('span', { class: 'bar', style: `--v:${b.n / top}` })), h('span', { class: 'tick' }, String(b.d)))))) : undefined,
      list(t.designers, authors), list(t.statMakers, makers), list(t.origin, countries))));
}
