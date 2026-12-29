import type { CatalogData } from '../../data/types';
import { validateCatalog } from '../../lib/validate';
import { applyOverlay, changes, clear, pendingPhotos, photosOf, rebase, repo, tables } from './draft';

/**
 * Publishing = one commit with the changed tables and photos, made straight from the browser.
 * The deploy workflow then rebuilds the site. With Cloudflare D1 this becomes a call to our API.
 */
const KEY = 'retro4u-admin:token';
export const getToken = () => sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY);
export const forgetToken = () => { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); };

async function api<T>(path: string, body?: unknown, method = body ? 'POST' : 'GET', token = getToken()): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    method, cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw Object.assign(new Error(`GitHub ${res.status}`), { status: res.status });
  return res.json();
}

export async function connect(token: string, remember: boolean): Promise<boolean> {
  try {
    const r = await api<{ permissions?: { push?: boolean } }>('', undefined, 'GET', token);
    if (!r.permissions?.push) return false;
  } catch { return false; }
  forgetToken();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
  return true;
}

const file = (t: string) => `src/data/catalog/${t}.json`;
const decode = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

async function current(): Promise<{ sha: string; tree: string; data: CatalogData }> {
  const { object: { sha } } = await api<{ object: { sha: string } }>('/git/ref/heads/main');
  const [commit, ...rows] = await Promise.all([
    api<{ tree: { sha: string } }>(`/git/commits/${sha}`),
    ...tables.map((t) => api<{ content: string }>(`/contents/${file(t)}?ref=${sha}`)),
  ] as const);
  return { sha, tree: (commit as { tree: { sha: string } }).tree.sha, data: Object.fromEntries(tables.map((t, i) => [t, JSON.parse(decode((rows[i] as { content: string }).content))])) as unknown as CatalogData };
}

/** Loads what is on GitHub now, which can be newer than the page itself. */
export async function sync() {
  if (!getToken()) return;
  const c = await current();
  rebase(c.data, c.sha);
}

const base64 = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve((r.result as string).split(',')[1]);
  r.onerror = () => reject(r.error);
  r.readAsDataURL(blob);
});

export async function publish(step: (s: 's_check' | 's_photos' | 's_commit', n?: string) => void): Promise<string> {
  step('s_check');
  const now = await current();
  const next = applyOverlay(now.data);
  const bad = validateCatalog(next);
  if (bad.length) { rebase(now.data, now.sha); throw new Error(bad.map((p) => `${p.table}/${p.id}: ${p.code}`).join(', ')); }

  type Entry = { path: string; mode: '100644'; type: 'blob'; sha?: string | null; content?: string };
  const tree: Entry[] = [];
  for (const t of tables) {
    const text = `${JSON.stringify(next[t], null, 1)}\n`;
    if (JSON.stringify(next[t]) !== JSON.stringify(now.data[t])) tree.push({ path: file(t), mode: '100644', type: 'blob', content: text });
  }
  const photos = pendingPhotos();
  for (const [i, p] of photos.entries()) {
    step('s_photos', `${i + 1}/${photos.length}`);
    const { sha } = await api<{ sha: string }>('/git/blobs', { content: await base64(p.blob), encoding: 'base64' });
    tree.push({ path: `src/assets/${p.path}`, mode: '100644', type: 'blob', sha });
  }
  const after = photosOf(next);
  for (const p of photosOf(now.data)) if (!after.has(p) && !p.startsWith('cloudinary:')) tree.push({ path: `src/assets/${p}`, mode: '100644', type: 'blob', sha: null });

  step('s_commit');
  const list = changes().map((c) => c.id);
  const { sha: treeSha } = await api<{ sha: string }>('/git/trees', { base_tree: now.tree, tree });
  const { sha } = await api<{ sha: string }>('/git/commits', { message: `Update catalogue: ${list.slice(0, 5).join(', ')}${list.length > 5 ? ` and ${list.length - 5} more` : ''}`, tree: treeSha, parents: [now.sha] });
  // fast-forward only: fails when somebody else published in between
  await api('/git/refs/heads/main', { sha, force: false }, 'PATCH');
  rebase(next, sha);
  await clear(true);
  return sha;
}

/** Waits until the deployed site was built from the given commit. */
export async function deployed(sha: string, site: string): Promise<boolean> {
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 10000));
    try {
      const { commit } = await (await fetch(`${site}/data/admin.json?${Date.now()}`, { cache: 'no-store' })).json();
      if (commit === sha) return true;
    } catch { /* the site is just being swapped */ }
  }
  return false;
}
