import type { Collection, Piece, Section } from '../../src/scripts/store';
import type { Database } from './db.ts';

/** One row or value in D1 may have 2 MB, so pieces with photos travel in several parts. */
const PART = 1_500_000;
const PHOTO = 400_000;

type Row = Record<string, string | number | null>;
type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const isId = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{1,60}$/.test(v);
const text = (v: unknown, max = 200) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined);
const number = (v: unknown, min: number, max: number) => (typeof v === 'number' && v >= min && v <= max ? v : undefined);
const photo = (v: unknown) => (typeof v === 'string' && v.length <= PHOTO && /^(data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+|cloudinary:[\w./-]+)$/.test(v) ? v : undefined);

/** Checks what came from the browser. Undefined = refuse the whole save, so that no piece disappears silently. */
export function readCollection(v: unknown): Collection | undefined {
  if (!isObject(v) || !Array.isArray(v.sections) || !Array.isArray(v.pieces) || v.sections.length > 200 || v.pieces.length > 3000) return;
  const sections: Section[] = [];
  const pieces: Piece[] = [];
  const ids = new Set<string>();
  for (const s of v.sections) {
    if (!isObject(s) || !isId(s.id) || ids.has(s.id)) return;
    ids.add(s.id);
    sections.push({ id: s.id, name: text(s.name), category: isId(s.category) ? s.category : undefined });
  }
  const seen = new Set<string>();
  for (const p of v.pieces) {
    if (!isObject(p) || !isId(p.id) || seen.has(p.id) || typeof p.section !== 'string' || !ids.has(p.section)) return;
    seen.add(p.id);
    if (isObject(p.own)) {
      const o = p.own;
      const title = text(o.title);
      if (!title || (o.photo && !photo(o.photo))) return;
      pieces.push({ id: p.id, section: p.section, own: {
        title, designer: text(o.designer) ?? '', manufacturer: text(o.manufacturer) ?? '', year: number(o.year, 1800, 2100), pattern: text(o.pattern) ?? '',
        height: number(o.height, 0.1, 10000), note: text(o.note, 1000) ?? '', photo: photo(o.photo), country: typeof o.country === 'string' && /^[A-Z]{2}$/.test(o.country) ? o.country : undefined,
      } });
    } else if (isId(p.productId)) pieces.push({ id: p.id, section: p.section, productId: p.productId });
    else return;
  }
  return {
    style: v.style === 'black' || v.style === 'line' ? v.style : 'white', scale: v.scale === true, cols: number(v.cols, 1, 12),
    visibility: v.visibility === 'public' ? 'public' : 'private', title: text(v.title), about: text(v.about, 1000), sections, pieces,
  };
}

export interface Saved { collection: Collection | null; revision: string | null }

export async function loadCollection(db: Database, user: string): Promise<Saved> {
  const c = await db.prepare('SELECT * FROM collections WHERE user_id = ?1').bind(user).first<Row>();
  if (!c) return { collection: null, revision: null };
  const [sections, pieces] = (await db.batch([
    db.prepare('SELECT * FROM collection_sections WHERE collection_id = ?1 ORDER BY position').bind(c.id),
    db.prepare('SELECT * FROM collection_pieces WHERE collection_id = ?1 AND (product_id IS NOT NULL OR title IS NOT NULL) ORDER BY position').bind(c.id),
  ])).map((r) => r.results as Row[]);
  const some = <T>(v: unknown) => (v ?? undefined) as T;
  return {
    revision: String(c.revision),
    collection: {
      style: c.style as Collection['style'], scale: c.true_scale === 1, cols: some(c.cols), visibility: c.visibility as Collection['visibility'], title: some(c.title), about: some(c.about),
      sections: sections.map((s) => ({ id: String(s.id), name: some(s.name), category: some(s.category_id) })),
      pieces: pieces.map((p): Piece => ({ id: String(p.id), section: String(p.section_id), ...(p.title === null ? { productId: String(p.product_id) } : { own: {
        title: String(p.title), designer: String(p.designer ?? ''), manufacturer: String(p.manufacturer ?? ''), year: some(p.year), pattern: String(p.pattern ?? ''),
        height: some(p.height), note: String(p.note ?? ''), photo: some(p.photo), country: some(p.country),
      } }) })),
    },
  };
}

/**
 * Replaces the collection of one member. `base` is the revision the browser started from. When another device
 * saved in the meantime, nothing changes and the result is undefined.
 */
export async function saveCollection(db: Database, user: string, c: Collection, base: string | null): Promise<string | undefined> {
  const revision = crypto.randomUUID();
  const parts: string[][] = [[]];
  let size = 0;
  c.pieces.forEach((p, position) => {
    const row = JSON.stringify({ id: p.id, section: p.section, position, productId: p.productId, ...p.own });
    if (size + row.length > PART) { parts.push([]); size = 0; }
    parts.at(-1)!.push(row);
    size += row.length;
  });
  // every later statement looks for the new revision, so a refused save deletes and adds nothing
  const mine = '(SELECT id FROM collections WHERE user_id = ?1 AND revision = ?2)';
  const result = await db.batch([
    db.prepare(`INSERT INTO collections (id, user_id, title, about, visibility, style, true_scale, cols, revision) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
      ON CONFLICT (user_id) DO UPDATE SET title = excluded.title, about = excluded.about, visibility = excluded.visibility, style = excluded.style,
        true_scale = excluded.true_scale, cols = excluded.cols, revision = excluded.revision, updated_at = CURRENT_TIMESTAMP
      WHERE collections.revision IS ?10`)
      .bind(crypto.randomUUID(), user, c.title ?? null, c.about ?? null, c.visibility ?? 'private', c.style, Number(c.scale), c.cols ?? null, revision, base),
    db.prepare(`DELETE FROM collection_sections WHERE collection_id = ${mine}`).bind(user, revision),
    db.prepare(`INSERT INTO collection_sections (collection_id, id, position, name, category_id)
      SELECT c.id, j.value ->> 'id', j.key, coalesce(j.value ->> 'name', iif(k.id IS NULL, j.value ->> 'category', NULL)), k.id
      FROM collections c JOIN json_each(?3) j LEFT JOIN categories k ON k.id = j.value ->> 'category' WHERE c.user_id = ?1 AND c.revision = ?2`)
      .bind(user, revision, JSON.stringify(c.sections)),
    ...parts.map((rows) => db.prepare(`INSERT INTO collection_pieces (collection_id, id, section_id, position, product_id, title, designer, manufacturer, year, pattern, height, note, photo, country)
      SELECT c.id, j.value ->> 'id', j.value ->> 'section', j.value ->> 'position', p.id, j.value ->> 'title', j.value ->> 'designer', j.value ->> 'manufacturer', j.value ->> 'year',
        j.value ->> 'pattern', j.value ->> 'height', j.value ->> 'note', j.value ->> 'photo', j.value ->> 'country'
      FROM collections c JOIN json_each(?3) j LEFT JOIN products p ON p.id = j.value ->> 'productId'
      WHERE c.user_id = ?1 AND c.revision = ?2 AND (p.id IS NOT NULL OR j.value ->> 'title' IS NOT NULL)`)
      .bind(user, revision, `[${rows.join(',')}]`)),
    db.prepare('SELECT revision FROM collections WHERE user_id = ?1').bind(user),
  ]);
  return (result.at(-1)!.results[0] as Row | undefined)?.revision === revision ? revision : undefined;
}
