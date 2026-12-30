import { categoryIcons } from './category-icon';
import type { CatalogData, Category, Lang, Table } from '../data/types';

/**
 * Rules the catalogue has to meet. The build stops on any problem and the admin refuses
 * to publish, so a broken record can never take the site down.
 */
export type ProblemCode = 'required' | 'slug' | 'duplicate' | 'missing-ref' | 'cycle' | 'years' | 'size' | 'photo';
export interface Problem { table: Table; id: string; code: ProblemCode; detail?: string }

const langs: Lang[] = ['en', 'cs'];
const slugRe = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const photoRe = /^((products|designers|manufacturers|categories)\/[a-z0-9-]+\/[a-z0-9-]+\.(webp|png|jpe?g|avif)|cloudinary:[\w/.-]+)$/;

export function validateCatalog(d: CatalogData): Problem[] {
  const out: Problem[] = [];
  const add = (table: Table, id: string, code: ProblemCode, detail?: string) => out.push({ table, id, code, detail });
  const ids = Object.fromEntries((Object.keys(d) as Table[]).map((t) => [t, new Set(d[t].map((x) => x.id))])) as Record<Table, Set<string>>;

  for (const table of Object.keys(d) as Table[]) {
    if (ids[table].size !== d[table].length) {
      const seen = new Set<string>();
      for (const { id } of d[table]) { if (seen.has(id)) add(table, id, 'duplicate', 'id'); seen.add(id); }
    }
    for (const { id } of d[table]) if (!slugRe.test(id)) add(table, id, 'slug', 'id');
  }
  const names = (table: Table, x: { id: string; name: Record<Lang, string>; slug: Record<Lang, string> }) => {
    for (const l of langs) {
      if (!x.name?.[l]?.trim()) add(table, x.id, 'required', `name.${l}`);
      else if (!slugRe.test(x.slug?.[l] ?? '')) add(table, x.id, 'slug', `slug.${l}`);
    }
  };
  const photo = (table: Table, id: string, p?: string) => { if (p && !photoRe.test(p)) add(table, id, 'photo', p); };
  const unique = (table: Table, rows: [id: string, key: string][]) => {
    const seen = new Set<string>();
    for (const [id, key] of rows) { if (seen.has(key)) add(table, id, 'duplicate', key); seen.add(key); }
  };

  const byId = new Map<string, Category>(d.categories.map((c) => [c.id, c]));
  for (const c of d.categories) {
    names('categories', c);
    photo('categories', c.id, c.photo);
    if (c.icon && !categoryIcons.has(c.icon)) add('categories', c.id, 'missing-ref', `icon ${c.icon}`);
    if (c.parent && !ids.categories.has(c.parent)) add('categories', c.id, 'missing-ref', c.parent);
    const seen = new Set([c.id]);
    for (let p = c.parent; p; p = byId.get(p)?.parent ?? null) {
      if (seen.has(p)) { add('categories', c.id, 'cycle'); break; }
      seen.add(p);
    }
  }
  for (const l of langs) unique('categories', d.categories.map((c) => [c.id, `${l} ${c.parent ?? ''}/${c.slug?.[l]}`]));

  for (const c of d.countries) { names('countries', c); if (!c.flag) add('countries', c.id, 'required', 'flag'); }
  for (const l of langs) unique('countries', d.countries.map((c) => [c.id, `${l} ${c.slug?.[l]}`]));

  for (const x of d.designers) {
    if (!x.last?.trim()) add('designers', x.id, 'required', 'last');
    if (!ids.countries.has(x.country)) add('designers', x.id, 'missing-ref', `country ${x.country}`);
    if (x.born && x.died && x.died <= x.born) add('designers', x.id, 'years');
    photo('designers', x.id, x.photo);
  }
  for (const x of d.manufacturers) {
    if (!x.name?.trim()) add('manufacturers', x.id, 'required', 'name');
    if (!ids.countries.has(x.country)) add('manufacturers', x.id, 'missing-ref', `country ${x.country}`);
    photo('manufacturers', x.id, x.photo);
  }

  for (const p of d.products) {
    names('products', p);
    for (const l of langs) if (p.yearFrom && !p.yearLabel?.[l]) add('products', p.id, 'required', `yearLabel.${l}`);
    for (const [table, key] of [['manufacturers', 'manufacturer'], ['categories', 'category'], ['countries', 'country']] as const) {
      if (!p[key]) add('products', p.id, 'required', key);
      else if (!ids[table].has(p[key])) add('products', p.id, 'missing-ref', `${key} ${p[key]}`);
    }
    for (const x of p.designers ?? []) if (!ids.designers.has(x)) add('products', p.id, 'missing-ref', `designer ${x}`);
    if (!(p.yearFrom >= 1920 && p.yearFrom <= 1989) || (p.yearTo !== undefined && p.yearTo < p.yearFrom)) add('products', p.id, 'years');
    if (p.addedAt && !/^\d{4}-\d{2}-\d{2}$/.test(p.addedAt)) add('products', p.id, 'required', 'addedAt');
    if (!(p.size?.h > 0)) add('products', p.id, 'size');
    for (const x of p.photos ?? []) photo('products', p.id, x);
  }
  for (const l of langs) unique('products', d.products.map((p) => [p.id, `${l} ${p.designers?.[0]}/${p.manufacturer}/${p.slug?.[l]}`]));
  return out;
}

export const slugify = (s: string) =>
  s.replace(/[øØ]/g, 'o').replace(/[æÆ]/g, 'ae').replace(/[łŁ]/g, 'l').replace(/ß/g, 'ss').replace(/[đĐ]/g, 'd').replace(/&/g, ' and ').replace(/['’]/g, '')
    .normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
