import type { Collection, Section } from '../scripts/store';

const fresh = () => crypto.randomUUID().slice(0, 13);
const same = (a: Section, b: Section) => (a.name || a.category ? a.name === b.name && a.category === b.category : a.id === b.id && !b.name && !b.category);

/**
 * Moves what a visitor collected before signing in to the account. Nothing the member already had changes,
 * and a catalogue piece that is in both is kept once. The result stays private unless the account was public.
 */
export function mergeCollections(mine: Collection, guest: Collection): Collection {
  if (!guest.pieces.length && !guest.sections.length) return mine;
  if (!mine.pieces.length && !mine.sections.length) return { ...guest, title: mine.title ?? guest.title, about: mine.about ?? guest.about, visibility: mine.visibility ?? 'private' };
  const out: Collection = { ...mine, sections: [...mine.sections], pieces: [...mine.pieces] };
  const home = new Map<string, string>();
  for (const s of guest.sections) {
    let to = out.sections.find((x) => same(x, s));
    if (!to) out.sections.push(to = out.sections.some((x) => x.id === s.id) ? { ...s, id: fresh() } : s);
    home.set(s.id, to.id);
  }
  for (const p of guest.pieces) {
    if (!home.has(p.section) || (p.productId && mine.pieces.some((x) => x.productId === p.productId))) continue;
    out.pieces.push({ ...p, id: out.pieces.some((x) => x.id === p.id) ? fresh() : p.id, section: home.get(p.section)! });
  }
  return out;
}
