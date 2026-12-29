import type { CatalogData, Table } from '../../data/types';
import { validateCatalog, type Problem } from '../../lib/validate';
import { base as site } from '../dom';

/**
 * The owner's unpublished work. Only changed records are stored, laid over the published
 * tables, so publishing never overwrites records somebody else has edited meanwhile.
 */
export type Row = CatalogData[Table][number];
type Overlay = Partial<Record<Table, Record<string, Row | null>>>;
export const tables: Table[] = ['products', 'categories', 'designers', 'manufacturers', 'countries'];

let published: CatalogData;
let overlay: Overlay = {};
const newPhotos = new Map<string, { blob: Blob; url: string }>();
let builtPhotos: Record<string, string> = {};
export let repo = '';
let ref = 'main';
export let data: CatalogData;

/* IndexedDB, because photos do not fit into localStorage */
const open = () => new Promise<IDBDatabase>((resolve, reject) => {
  const r = indexedDB.open('retro4u-admin', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => reject(r.error);
});
const db = open();
async function idb<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const tx = (await db).transaction('kv', mode);
  const req = run(tx.objectStore('kv'));
  return new Promise((resolve, reject) => { tx.oncomplete = () => resolve(req.result); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
}

export function applyOverlay(to: CatalogData): CatalogData {
  const out = {} as Record<Table, Row[]>;
  for (const t of tables) {
    const changes = overlay[t] ?? {};
    const old = to[t] as Row[];
    const known = new Set(old.map((r) => r.id));
    out[t] = [...old.map((r) => (r.id in changes ? changes[r.id] : r)).filter((r): r is Row => !!r), ...Object.values(changes).filter((r): r is Row => !!r && !known.has(r.id))];
  }
  return out as unknown as CatalogData;
}

const refresh = () => { data = applyOverlay(published); };

export async function load() {
  const built = await (await fetch(`${site}/data/admin.json`, { cache: 'no-cache' })).json();
  published = built.data;
  builtPhotos = built.photos;
  repo = built.repo;
  if (built.commit) ref = built.commit;
  overlay = (await idb('readonly', (s) => s.get('overlay'))) ?? {};
  const keys = (await idb('readonly', (s) => s.getAllKeys())) as string[];
  for (const k of keys.filter((x) => x.startsWith('photo:'))) {
    const blob = await idb('readonly', (s) => s.get(k)) as Blob;
    newPhotos.set(k.slice(6), { blob, url: URL.createObjectURL(blob) });
  }
  refresh();
}

/** Newer tables read from GitHub replace the ones the page was built with. */
export function rebase(to: CatalogData, sha: string) { published = to; ref = sha; refresh(); }

const saveOverlay = () => idb('readwrite', (s) => s.put(overlay, 'overlay'));

export async function put(t: Table, id: string, row: Row | null) {
  const before = (published[t] as Row[]).find((r) => r.id === id);
  const rows = (overlay[t] ??= {});
  if ((!row && !before) || (row && before && JSON.stringify(row) === JSON.stringify(before))) delete rows[id];
  else rows[id] = row;
  refresh();
  await saveOverlay();
}

export interface Change { table: Table; id: string; kind: 'created' | 'updated' | 'deleted' }
export const changes = (): Change[] => tables.flatMap((t) => Object.entries(overlay[t] ?? {}).map(([id, row]) => ({
  table: t, id, kind: !row ? 'deleted' as const : (published[t] as Row[]).some((r) => r.id === id) ? 'updated' as const : 'created' as const,
})));
export const isChanged = (t: Table, id: string) => id in (overlay[t] ?? {});
export async function revert(t: Table, id: string) { delete overlay[t]?.[id]; refresh(); await saveOverlay(); }

export const problems = (): Problem[] => validateCatalog(data);
/** Problems a record would cause if it were saved. */
export function check(t: Table, row: Row): Problem[] {
  const rows = data[t] as Row[];
  const next = { ...data, [t]: rows.some((r) => r.id === row.id) ? rows.map((r) => (r.id === row.id ? row : r)) : [...rows, row] } as CatalogData;
  const known = new Set(problems().map((p) => JSON.stringify(p)));
  return validateCatalog(next).filter((p) => p.id === row.id || !known.has(JSON.stringify(p)));
}

/** Names of records that would break if this one were deleted. */
export function usage(t: Table, id: string): string[] {
  const p = data.products.filter((x) => (t === 'designers' ? x.designers.includes(id) : t === 'manufacturers' ? x.manufacturer === id : t === 'categories' ? x.category === id : t === 'countries' ? x.country === id : false)).map((x) => x.name.cs);
  const c = t === 'categories' ? data.categories.filter((x) => x.parent === id).map((x) => x.name.cs) : [];
  const m = t === 'countries' ? [...data.designers.filter((x) => x.country === id).map((x) => x.last), ...data.manufacturers.filter((x) => x.country === id).map((x) => x.name)] : [];
  return [...p, ...c, ...m];
}

/* Photos */
const inUse = (d: CatalogData) => new Set([...d.products.flatMap((p) => p.photos), ...[...d.categories, ...d.designers, ...d.manufacturers].flatMap((x) => x.photo ?? [])]);
export const photosOf = inUse;
export async function addPhoto(t: Exclude<Table, 'countries'>, id: string, blob: Blob) {
  const ext = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/png' ? 'png' : 'webp';
  const path = `${t}/${id}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.${ext}`;
  await idb('readwrite', (s) => s.put(blob, `photo:${path}`));
  newPhotos.set(path, { blob, url: URL.createObjectURL(blob) });
  return path;
}
export const photoUrl = (path: string) =>
  path.startsWith('cloudinary:') ? '' : newPhotos.get(path)?.url ?? builtPhotos[path] ?? `https://raw.githubusercontent.com/${repo}/${ref}/src/assets/${path}`;
export const pendingPhotos = () => { const used = inUse(data); return [...newPhotos].filter(([p]) => used.has(p)).map(([path, { blob }]) => ({ path, blob })); };

/** Forgets the draft. Uploaded photos stay visible until the page is closed. */
export async function clear(keepUrls = false) {
  overlay = {};
  if (!keepUrls) newPhotos.clear();
  await idb('readwrite', (s) => s.clear());
  refresh();
}
