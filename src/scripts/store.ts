import type { Condition, Demand } from '../data/types';

/**
 * Data the visitor creates. Pages only use the DataStore interface, so moving to
 * Cloudflare means writing one ApiStore (fetch → Worker → D1) and swapping the export.
 */
export interface Profile { name: string; email: string; type: 'company' | 'private'; country: string; city: string; about?: string; since?: string }
export interface MyOffer { id: string; productId: string; price: number; condition: Condition; note: string; createdAt: string }
export type MyDemand = Demand;
export interface Thread {
  id: string; // contact id + product id
  kind: 'seller' | 'buyer';
  name: string;
  country: string;
  productId?: string;
  messages: { at: string; body: string }[];
}
export interface Piece {
  id: string;
  section: string;
  productId?: string;
  own?: { title: string; designer: string; manufacturer: string; year?: number; pattern: string; height?: number; note: string; photo?: string; country?: string };
}
/** Named by its owner, or taken from a category of the catalogue. */
export interface Section { id: string; name?: string; category?: string }
export interface Wish { productId: string; at: string }
export interface Collection {
  style: 'white' | 'black' | 'line';
  cols?: number;
  scale: boolean;
  sections: Section[];
  pieces: Piece[];
  /** Private unless the owner decides otherwise. */
  visibility?: 'private' | 'public';
  title?: string;
  about?: string;
}

export interface DataStore {
  /** The signed-in member. */
  profile(): Promise<Profile | undefined>;
  /** Last details entered on this device, to prefill the forms. */
  lastProfile(): Promise<Partial<Profile>>;
  register(p: Profile): Promise<void>;
  signIn(email: string): Promise<boolean>;
  signOut(): Promise<void>;
  saveProfile(p: Profile): Promise<void>;
  deleteAccount(): Promise<void>;
  offers(productId?: string): Promise<MyOffer[]>;
  addOffer(o: Omit<MyOffer, 'id' | 'createdAt'>): Promise<void>;
  removeOffer(id: string): Promise<void>;
  demands(productId?: string): Promise<MyDemand[]>;
  addDemand(d: Omit<MyDemand, 'id' | 'createdAt'>): Promise<void>;
  removeDemand(id: string): Promise<void>;
  threads(): Promise<Thread[]>;
  send(to: Omit<Thread, 'messages'>, body: string): Promise<void>;
  /** Newest first. Kept on this device until the visitor signs in, then in the account. */
  wishes(): Promise<Wish[]>;
  setWish(productId: string, on: boolean): Promise<void>;
  collection(): Promise<Collection>;
  saveCollection(c: Collection): Promise<void>;
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => new Date().toISOString();

class LocalStore implements DataStore {
  private get<T>(key: string, fallback: T): T {
    try {
      // U-450 was renamed to U-452 in 0.2.0; keeps older saved data working
      const raw = localStorage.getItem(`retro4u:v1:${key}`)?.replaceAll('"jiroutek-u450"', '"jiroutek-u452"');
      return JSON.parse(raw ?? 'null') ?? fallback;
    } catch {
      return fallback;
    }
  }
  private set(key: string, value: unknown) {
    localStorage.setItem(`retro4u:v1:${key}`, JSON.stringify(value));
  }

  /* No password here: anything typed into a demo without a server would only be stored in plain text. */
  async profile() {
    const p = this.get<Profile | undefined>('profile', undefined);
    return p?.email && !this.get('signedOut', false) ? p : undefined;
  }
  async lastProfile() { return this.get<Partial<Profile>>('profile', {}); }
  async saveProfile(p: Profile) { this.set('profile', p); }
  async register(p: Profile) { this.set('profile', { ...p, since: now() }); this.set('signedOut', false); this.adoptWishes(); }
  async signIn(email: string) {
    if (this.get<Partial<Profile>>('profile', {}).email?.toLowerCase() !== email.trim().toLowerCase()) return false;
    this.set('signedOut', false);
    this.adoptWishes();
    return true;
  }
  async signOut() { this.set('signedOut', true); }
  async deleteAccount() { ['profile', 'signedOut', 'offers', 'demands', 'threads', 'collection', 'wishlist-account'].forEach((k) => localStorage.removeItem(`retro4u:v1:${k}`)); }

  async offers(productId?: string) { return this.get<MyOffer[]>('offers', []).filter((o) => !productId || o.productId === productId); }
  async addOffer(o: Omit<MyOffer, 'id' | 'createdAt'>) { this.set('offers', [...(await this.offers()), { ...o, id: uid(), createdAt: now() }]); }
  async removeOffer(id: string) { this.set('offers', (await this.offers()).filter((o) => o.id !== id)); }

  async demands(productId?: string) { return this.get<MyDemand[]>('demands', []).filter((d) => !productId || d.productId === productId); }
  async addDemand(d: Omit<MyDemand, 'id' | 'createdAt'>) { this.set('demands', [...(await this.demands()), { ...d, id: uid(), createdAt: now() }]); }
  async removeDemand(id: string) { this.set('demands', (await this.demands()).filter((d) => d.id !== id)); }

  async threads() { return this.get<Thread[]>('threads', []); }
  async send(to: Omit<Thread, 'messages'>, body: string) {
    const all = await this.threads();
    const thread = all.find((t) => t.id === to.id) ?? { ...to, messages: [] };
    thread.messages.push({ at: now(), body });
    this.set('threads', [thread, ...all.filter((t) => t.id !== to.id)]);
  }

  /** What the visitor saved before signing in moves to the account and nothing gets lost. */
  private adoptWishes() {
    const guest = this.get<Wish[]>('wishlist', []), mine = this.get<Wish[]>('wishlist-account', []);
    if (!guest.length) return;
    this.set('wishlist-account', [...guest.filter((g) => !mine.some((m) => m.productId === g.productId)), ...mine].sort((a, b) => b.at.localeCompare(a.at)));
    localStorage.removeItem('retro4u:v1:wishlist');
  }
  private async wishKey() { return (await this.profile()) ? 'wishlist-account' : 'wishlist'; }
  async wishes() { return this.get<Wish[]>(await this.wishKey(), []); }
  async setWish(productId: string, on: boolean) {
    const rest = (await this.wishes()).filter((w) => w.productId !== productId);
    this.set(await this.wishKey(), on ? [{ productId, at: now() }, ...rest] : rest);
  }

  async collection() {
    const c = this.get<Collection>('collection', { style: 'white', scale: false, sections: [], pieces: [] });
    // before 0.3.7 every collection started with six ready-made sections: the unused ones go away, the rest joins the categories
    for (const s of c.sections) if (!s.name && !s.category && ['seating', 'lighting', 'ceramics'].includes(s.id)) s.category = s.id;
    c.sections = c.sections.filter((s) => s.name || (s.category && s.category !== s.id) || c.pieces.some((p) => p.section === s.id));
    return c;
  }
  async saveCollection(c: Collection) { this.set('collection', c); }
}

export const store: DataStore = new LocalStore();
