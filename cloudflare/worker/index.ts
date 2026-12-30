/**
 * Prepared for the move to Cloudflare, not deployed yet: the collection and the wishlist of a signed-in member.
 *
 *   GET    /api/collection       { collection, revision }
 *   PUT    /api/collection       { collection, revision } → { revision }, or 409 when another device saved first
 *   GET    /api/wishes           [{ productId, at }]
 *   POST   /api/wishes           [{ productId, at? }]
 *   DELETE /api/wishes/<id>
 *
 * The member always comes from the session, never from the request, so nobody can ask for the data of others.
 */
import { loadCollection, readCollection, saveCollection } from './collection.ts';
import type { Database } from './db.ts';
import { memberId } from './session.ts';
import { addWishes, loadWishes, removeWish } from './wishes.ts';

export interface Env { DB: Database; ASSETS: { fetch(request: Request): Promise<Response> } }

const MAX_BODY = 10_000_000;
const json = (body: unknown, status = 200) => new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' } });
const fail = (status: number, error: string) => json({ error }, status);

async function api(request: Request, db: Database, url: URL): Promise<Response> {
  const { method } = request;
  // another website must not be able to change anything with the cookie of a member
  if (method !== 'GET' && request.headers.get('Origin') !== url.origin) return fail(403, 'origin');
  const user = await memberId(request, db);
  if (!user) return fail(401, 'signed-out');

  let body: unknown;
  if (method === 'PUT' || method === 'POST') {
    if (Number(request.headers.get('Content-Length')) > MAX_BODY) return fail(413, 'too-large');
    const raw = await request.text();
    if (raw.length > MAX_BODY) return fail(413, 'too-large');
    try { body = JSON.parse(raw); } catch { return fail(400, 'json'); }
  }

  if (url.pathname === '/api/collection') {
    if (method === 'GET') return json(await loadCollection(db, user));
    if (method === 'PUT') {
      const { collection, revision = null } = (body ?? {}) as { collection?: unknown; revision?: string | null };
      const c = readCollection(collection);
      if (!c || (revision !== null && typeof revision !== 'string')) return fail(400, 'collection');
      const saved = await saveCollection(db, user, c, revision);
      return saved ? json({ revision: saved }) : fail(409, 'changed-elsewhere');
    }
    return fail(405, 'method');
  }
  if (url.pathname === '/api/wishes') {
    if (method === 'GET') return json(await loadWishes(db, user));
    if (method === 'POST') return (await addWishes(db, user, body)) ? json(null, 204) : fail(400, 'wishes');
    return fail(405, 'method');
  }
  const wish = url.pathname.match(/^\/api\/wishes\/([\w-]+)$/);
  if (wish && method === 'DELETE') { await removeWish(db, user, wish[1]); return json(null, 204); }
  return fail(404, 'not-found');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await api(request, env.DB, url);
    } catch (e) {
      console.error(e);
      return fail(500, 'server');
    }
  },
};
