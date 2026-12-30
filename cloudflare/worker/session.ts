import type { Database } from './db.ts';

export const COOKIE = '__Host-session';

/** Only a hash of the session is in the database, so a leaked table signs nobody in. */
export async function hash(token: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)));
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Id of the signed-in member. The rows in `sessions` will be created by the sign-in, which does not exist yet. */
export async function memberId(request: Request, db: Database): Promise<string | undefined> {
  const token = request.headers.get('Cookie')?.split(';').map((c) => c.trim()).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!token) return;
  const row = await db.prepare('SELECT user_id FROM sessions WHERE token_hash = ?1 AND expires_at > unixepoch()').bind(await hash(token)).first<{ user_id: string }>();
  return row?.user_id;
}
