import { link } from './dom';
import type { Collection, Piece, Profile } from './store';

/**
 * A public collection travels inside its own link (after #, so it never reaches a server).
 * Photos of own pieces are left out, they would make the link too long. With the database
 * the link becomes /collections/<slug>/ and this file goes away.
 */
export interface Shared { owner: string; country: string; collection: Collection }

const text = (v: unknown, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '');
const number = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

const pipe = async (bytes: Uint8Array, stream: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream as unknown as TransformStream<Uint8Array, Uint8Array>)).arrayBuffer());

export async function shareUrl(profile: Profile, c: Collection): Promise<string> {
  const body = [1, profile.name, profile.country, c.title ?? '', c.about ?? '', c.style, c.scale ? 1 : 0, c.sections.map((s) => [s.id, s.name ?? '',
    c.pieces.filter((p) => p.section === s.id).map((p) => (p.own ? [p.own.title, p.own.designer, p.own.manufacturer, p.own.year ?? 0, p.own.pattern, p.own.height ?? 0, p.own.note, p.own.country ?? ''] : p.productId)), s.category ?? ''])];
  const packed = await pipe(new TextEncoder().encode(JSON.stringify(body)), new CompressionStream('deflate-raw'));
  let raw = '';
  packed.forEach((b) => { raw += String.fromCharCode(b); });
  return `${location.origin}${link('shared')}#${btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

/** Links come from strangers: every value is checked and shortened before use. */
export async function readShared(hash: string): Promise<Shared | undefined> {
  try {
    if (!hash || hash.length > 60000) return;
    const packed = Uint8Array.from(atob(hash.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0));
    const [v, owner, country, title, about, style, scale, sections] = JSON.parse(new TextDecoder().decode(await pipe(packed, new DecompressionStream('deflate-raw'))));
    if (v !== 1 || !Array.isArray(sections) || !/^[A-Z]{2}$/.test(country)) return;
    const c: Collection = { title: text(title), about: text(about, 1000), style: ['black', 'line'].includes(style) ? style : 'white', scale: scale === 1, sections: [], pieces: [] };
    sections.slice(0, 100).forEach((s: unknown, i: number) => {
      if (!Array.isArray(s) || !Array.isArray(s[2])) return;
      const id = `s${i}`;
      const own = text(s[1]);
      const category = /^[a-z0-9-]{1,60}$/.test(text(s[3])) ? text(s[3]) : undefined;
      c.sections.push({ id: own || category ? id : text(s[0], 40), name: own || undefined, category });
      for (const x of s[2].slice(0, 300)) {
        const piece: Piece = { id: `${id}-${c.pieces.length}`, section: c.sections.at(-1)!.id };
        if (typeof x === 'string') piece.productId = x;
        else if (Array.isArray(x)) piece.own = { title: text(x[0]), designer: text(x[1]), manufacturer: text(x[2]), year: number(x[3]) || undefined, pattern: text(x[4]), height: number(x[5]) || undefined, note: text(x[6], 1000), country: /^[A-Z]{2}$/.test(text(x[7])) ? text(x[7]) : undefined };
        else continue;
        c.pieces.push(piece);
      }
    });
    return { owner: text(owner, 120), country, collection: c };
  } catch {
    return;
  }
}
