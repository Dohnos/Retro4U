import type { Wish } from '../../src/scripts/store';
import type { Database } from './db.ts';

/** Newest first. */
export async function loadWishes(db: Database, user: string): Promise<Wish[]> {
  return (await db.prepare('SELECT product_id AS productId, created_at AS at FROM wishes WHERE user_id = ?1 ORDER BY created_at DESC, product_id').bind(user).all<Wish>()).results;
}

/** One heart, or everything saved in the browser before signing in. Pieces already on the list keep their date. */
export async function addWishes(db: Database, user: string, list: unknown): Promise<boolean> {
  if (!Array.isArray(list) || list.length > 1000) return false;
  const now = new Date().toISOString();
  const rows = list.map((w) => ({ productId: String(w?.productId), at: typeof w?.at === 'string' && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(w.at) && w.at < now ? w.at : now }));
  await db.prepare(`INSERT INTO wishes (user_id, product_id, created_at) SELECT ?1, p.id, j.value ->> 'at' FROM json_each(?2) j JOIN products p ON p.id = j.value ->> 'productId' WHERE true
    ON CONFLICT (user_id, product_id) DO NOTHING`).bind(user, JSON.stringify(rows)).run();
  return true;
}

export async function removeWish(db: Database, user: string, productId: string) {
  await db.prepare('DELETE FROM wishes WHERE user_id = ?1 AND product_id = ?2').bind(user, productId).run();
}
