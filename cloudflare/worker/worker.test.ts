/** npm run test:api. The Worker against SQLite with the real schema and catalogue. D1 is SQLite too, but it has not been tried yet. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, test } from 'node:test';
import { mergeCollections } from '../../src/lib/collection.ts';
import type { Collection } from '../../src/scripts/store';
import type { Database, Statement } from './db.ts';
import worker from './index.ts';
import { COOKIE, hash } from './session.ts';

const sql = [readFileSync('cloudflare/schema.sql', 'utf8'), readFileSync('cloudflare/seed.sql', 'utf8')];
let raw: DatabaseSync;
let db: Database;

class Stmt implements Statement {
  text: string;
  args: unknown[];
  constructor(text: string, args: unknown[] = []) { this.text = text; this.args = args; }
  bind(...args: unknown[]) { return new Stmt(this.text, args); }
  // numbered parameters, the way D1 binds them
  rows() { return raw.prepare(this.text).all(Object.fromEntries(this.args.map((v, i) => [`?${i + 1}`, v])) as never) as unknown[]; }
  async first<T>() { return (this.rows()[0] ?? null) as T | null; }
  async all<T>() { return { results: this.rows() as T[] }; }
  async run() { this.rows(); }
}

beforeEach(async () => {
  raw = new DatabaseSync(':memory:');
  sql.forEach((s) => raw.exec(s));
  db = {
    prepare: (text) => new Stmt(text),
    batch: async (list) => {
      raw.exec('BEGIN');
      try { const out = list.map((s) => ({ results: (s as Stmt).rows() })); raw.exec('COMMIT'); return out; } catch (e) { raw.exec('ROLLBACK'); throw e; }
    },
  };
  for (const id of ['anna', 'petr']) {
    raw.prepare('INSERT INTO users (id, email, name, country) VALUES (?, ?, ?, ?)').run(id, `${id}@example.com`, id, 'CZ');
    raw.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, unixepoch() + 60)').run(await hash(`token-${id}`), id);
  }
  raw.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, unixepoch() - 1)').run(await hash('token-old'), 'anna');
});

async function call(who: string, method: string, path: string, body?: unknown, origin = 'https://retro4u.eu') {
  const r = await worker.fetch(new Request(`https://retro4u.eu${path}`, {
    method, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body), headers: { Origin: origin, ...(who && { Cookie: `x=1; ${COOKIE}=token-${who}` }) },
  }), { DB: db, ASSETS: { fetch: async () => new Response('page') } });
  const t = await r.text();
  return { status: r.status, body: t && t !== 'page' ? JSON.parse(t) : t };
}
const plain = (v: unknown) => JSON.parse(JSON.stringify(v));
const photo = (n: number) => `data:image/webp;base64,${'A'.repeat(n)}`;
const sample = (): Collection => ({
  style: 'black', scale: true, cols: 4, visibility: 'private', title: 'Doma', about: "It's mine",
  sections: [{ id: 'seating', category: 'seating' }, { id: 'glass', name: 'Sklo po babičce' }, { id: 'other' }],
  pieces: [
    { id: 'p2', section: 'seating', productId: 'halabala-h269' }, { id: 'p1', section: 'glass', productId: 'jurnikl-692' },
    { id: 'p3', section: 'glass', own: { title: 'Váza', designer: '', manufacturer: 'Borské sklo', year: 1962, pattern: '', height: 21.5, note: '„Dárek“', photo: photo(1000), country: 'CZ' } },
  ],
});
const get = async (who = 'anna') => (await call(who, 'GET', '/api/collection')).body as { collection: Collection; revision: string };

test('a collection comes back exactly as it was saved', async () => {
  assert.deepEqual((await call('anna', 'GET', '/api/collection')).body, { collection: null, revision: null });
  const saved = await call('anna', 'PUT', '/api/collection', { collection: sample() });
  assert.equal(saved.status, 200);
  const back = await get();
  assert.equal(back.revision, saved.body.revision);
  assert.deepEqual(back.collection, plain(sample()));
});

test('every member has their own, even with the same ids', async () => {
  await call('anna', 'PUT', '/api/collection', { collection: sample() });
  assert.equal((await get('petr')).collection, null);
  assert.equal((await call('petr', 'PUT', '/api/collection', { collection: { ...sample(), title: 'Petr' } })).status, 200);
  assert.equal((await get('petr')).collection.title, 'Petr');
  assert.deepEqual((await get()).collection, plain(sample()));
});

test('nothing without a valid session, nothing from another website', async () => {
  for (const who of ['', 'old', 'nobody']) for (const [m, p] of [['GET', '/api/collection'], ['PUT', '/api/collection'], ['GET', '/api/wishes'], ['POST', '/api/wishes'], ['DELETE', '/api/wishes/x']]) assert.equal((await call(who, m, p, m === 'GET' ? undefined : '[]')).status, 401);
  assert.equal((await call('anna', 'PUT', '/api/collection', { collection: sample() }, 'https://evil.example')).status, 403);
});

test('an older copy from another device does not overwrite a newer one', async () => {
  const first = (await call('anna', 'PUT', '/api/collection', { collection: sample() })).body.revision;
  const phone = { ...sample(), title: 'Telefon' };
  const second = (await call('anna', 'PUT', '/api/collection', { collection: phone, revision: first })).body.revision;
  for (const revision of [first, null]) assert.equal((await call('anna', 'PUT', '/api/collection', { collection: { ...sample(), pieces: [], sections: [] }, revision })).status, 409);
  const now = await get();
  assert.equal(now.revision, second);
  assert.deepEqual(now.collection, plain(phone));
});

test('a damaged collection is refused as a whole', async () => {
  const c = sample();
  const bad = [undefined, [], { ...c, pieces: 'x' }, { ...c, pieces: [{ id: 'a', section: 'missing', productId: 'x' }] }, { ...c, pieces: [c.pieces[0], c.pieces[0]] }, { ...c, sections: [c.sections[0], c.sections[0]] },
    { ...c, pieces: [{ id: 'a', section: 'glass', own: { title: 'x', photo: 'https://evil.example/a.png' } }] }, { ...c, pieces: [{ id: 'a', section: 'glass', own: { title: 'x', photo: photo(500_000) } }] }];
  for (const collection of bad) assert.equal((await call('anna', 'PUT', '/api/collection', { collection })).status, 400);
  assert.equal((await call('anna', 'PUT', '/api/collection', '{')).status, 400);
  assert.equal((await call('anna', 'PUT', '/api/collection', `"${'x'.repeat(10_000_001)}"`)).status, 413);
  assert.equal((await get()).collection, null);
});

test('a big collection with photos fits, no value over the limit of D1', async () => {
  const c = sample();
  c.pieces = Array.from({ length: 600 }, (_, i) => (i % 30 ? { id: `p${i}`, section: 'seating', productId: 'halabala-h269' } : { id: `p${i}`, section: 'glass', own: { ...sample().pieces[2].own!, photo: photo(300_000) } }));
  const biggest: number[] = [];
  const prepare = db.prepare;
  db.prepare = (s) => { const x = prepare(s); const bind = x.bind.bind(x); x.bind = (...a) => { biggest.push(...a.map((v) => String(v).length)); return bind(...a); }; return x; };
  assert.equal((await call('anna', 'PUT', '/api/collection', { collection: c })).status, 200);
  assert.ok(Math.max(...biggest) < 2_000_000);
  assert.deepEqual((await get()).collection.pieces.map((p) => p.id), c.pieces.map((p) => p.id));
});

test('pieces and categories missing in the catalogue do not break the save', async () => {
  const c = sample();
  c.sections.push({ id: 'gone', category: 'no-such-category' });
  c.pieces.push({ id: 'x', section: 'gone', productId: 'no-such-piece' });
  assert.equal((await call('anna', 'PUT', '/api/collection', { collection: c })).status, 200);
  const back = (await get()).collection;
  assert.equal(back.pieces.length, 3);
  assert.equal(back.sections.at(-1)!.name, 'no-such-category');
});

test('wishlist: add, merge, remove, private', async () => {
  await call('anna', 'POST', '/api/wishes', [{ productId: 'braun-sk4', at: '2026-01-02T10:00:00.000Z' }]);
  assert.equal((await call('anna', 'POST', '/api/wishes', [{ productId: 'braun-sk4', at: '2026-03-01T10:00:00.000Z' }, { productId: 'hurka-1621', at: '2026-02-01T10:00:00.000Z' }, { productId: 'nothing' }, null])).status, 204);
  assert.deepEqual((await call('anna', 'GET', '/api/wishes')).body, [{ productId: 'hurka-1621', at: '2026-02-01T10:00:00.000Z' }, { productId: 'braun-sk4', at: '2026-01-02T10:00:00.000Z' }]);
  assert.deepEqual((await call('petr', 'GET', '/api/wishes')).body, []);
  await call('petr', 'DELETE', '/api/wishes/braun-sk4');
  await call('anna', 'DELETE', '/api/wishes/hurka-1621');
  assert.deepEqual((await call('anna', 'GET', '/api/wishes')).body.map((w: { productId: string }) => w.productId), ['braun-sk4']);
  assert.equal((await call('anna', 'POST', '/api/wishes', {})).status, 400);
});

test('deleting an account deletes everything it had', async () => {
  await call('anna', 'PUT', '/api/collection', { collection: sample() });
  await call('anna', 'POST', '/api/wishes', [{ productId: 'braun-sk4' }]);
  raw.exec("DELETE FROM users WHERE id = 'anna'");
  for (const t of ['collections', 'collection_sections', 'collection_pieces', 'wishes']) assert.equal((raw.prepare(`SELECT count(*) AS n FROM ${t}`).get() as { n: number }).n, 0);
});

test('pages and unknown addresses', async () => {
  assert.equal((await call('', 'GET', '/cs/')).body, 'page');
  assert.equal((await call('anna', 'GET', '/api/users')).status, 404);
  assert.equal((await call('anna', 'DELETE', '/api/collection')).status, 405);
});

test('what a guest collected joins the account', () => {
  const guest: Collection = { style: 'white', scale: false, visibility: 'public', sections: [{ id: 'g1', category: 'seating' }, { id: 'glass', name: 'Nové' }], pieces: [{ id: 'a', section: 'g1', productId: 'halabala-h269' }, { id: 'b', section: 'g1', productId: 'jacobsen-3107' }, { id: 'p1', section: 'glass', own: sample().pieces[2].own }] };
  const empty: Collection = { style: 'white', scale: false, sections: [], pieces: [] };
  const all = mergeCollections(sample(), guest);
  assert.equal(all.pieces.length, 5);
  assert.equal(all.pieces.find((p) => p.productId === 'jacobsen-3107')!.section, 'seating');
  assert.equal(new Set(all.pieces.map((p) => p.id)).size, 5);
  assert.equal(new Set(all.sections.map((s) => s.id)).size, all.sections.length);
  assert.ok(all.pieces.every((p) => all.sections.some((s) => s.id === p.section)));
  assert.equal(all.visibility, 'private');
  assert.equal(all.title, 'Doma');
  assert.deepEqual(mergeCollections(sample(), empty), sample());
  assert.equal(mergeCollections(empty, guest).pieces.length, 3);
  assert.equal(mergeCollections(empty, guest).visibility, 'private');
});
