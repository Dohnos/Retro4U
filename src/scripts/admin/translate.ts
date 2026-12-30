/**
 * Czech to English for the admin forms. Uses the translator built into the browser when it is
 * ready (desktop Chrome and Edge), otherwise the free MyMemory service, which needs no key and
 * allows about 5,000 characters a day.
 */
interface BuiltIn { translate(text: string): Promise<string> }
interface BuiltInApi { availability(o: object): Promise<string>; create(o: object): Promise<BuiltIn> }

/** One MyMemory request takes at most 500 bytes. */
const LIMIT = 480;
const pair = { sourceLanguage: 'cs', targetLanguage: 'en' };
const cache = new Map<string, string>();
const bytes = (s: string) => new TextEncoder().encode(s).length;
export const hasWords = (s: string) => /\p{L}/u.test(s);

/** The built-in translator may never answer, so it gets a time limit. */
const within = <T>(ms: number, p: Promise<T>) => Promise.race([p, new Promise<never>((_, no) => { setTimeout(() => no(new Error('timeout')), ms); })]);
let broken = false;
let builtIn: Promise<BuiltIn> | undefined;
async function local(): Promise<BuiltIn | undefined> {
  const api = (globalThis as { Translator?: BuiltInApi }).Translator;
  if (!api || broken) return undefined;
  try {
    const state = await within(1500, api.availability(pair));
    if (state === 'unavailable') return undefined;
    if (!builtIn) { builtIn = api.create(pair); builtIn.catch(() => { builtIn = undefined; }); }
    // the language pack may still be downloading, the online service covers the meantime
    return state === 'available' ? await within(5000, builtIn) : undefined;
  } catch { broken = true; return undefined; }
}

/** Pieces that fit into one request, cut after sentences where possible. */
export function split(line: string): string[] {
  const out: string[] = [];
  for (const sentence of line.split(/(?<=[.!?…])\s+/)) {
    for (const part of bytes(sentence) > LIMIT ? sentence.split(/\s+/) : [sentence]) {
      const joined = out.length ? `${out.at(-1)} ${part}` : part;
      if (out.length && bytes(joined) <= LIMIT) out[out.length - 1] = joined;
      else out.push(part);
    }
  }
  return out;
}

/** Written in capitals although the Czech text is not. Short ones are left alone, they may be abbreviations such as USA. */
const shouts = (from: string, to: string) => /\p{Ll}/u.test(from) && !/\p{Ll}/u.test(to) && (to.match(/\p{Lu}/gu)?.length ?? 0) > 4;

async function online(text: string, signal: AbortSignal): Promise<string> {
  const res = await fetch(`https://api.mymemory.translated.net/get?${new URLSearchParams({ q: text, langpair: 'cs|en' })}`, { signal, referrerPolicy: 'no-referrer' });
  if (res.status === 429) throw new Error('limit');
  if (!res.ok) throw new Error(String(res.status));
  const data = await res.json();
  const found: string = data.responseData?.translatedText ?? '';
  if (data.quotaFinished || /^MYMEMORY WARNING/i.test(found)) throw new Error('limit');
  if (Number(data.responseStatus) !== 200 || !found) throw new Error(String(data.responseDetails || 'empty'));
  // the memory of the service also holds texts typed in capitals, another entry is often written normally
  const best = shouts(text, found) ? data.matches?.find((m: { match: number; translation: string }) => m.match >= .95 && !shouts(text, m.translation))?.translation ?? found : found;
  // the service escapes some characters
  return new DOMParser().parseFromString(best, 'text/html').documentElement.textContent!.trim();
}

/** Keeps the first letter and the final full stop the way they are in the Czech text. */
export function tidy(from: string, to: string) {
  let s = shouts(from, to) ? to.toLowerCase().replace(/\p{L}/u, (c) => c.toUpperCase()) : to;
  if (!/[.!?…]$/.test(from)) s = s.replace(/(?<!\.)\.$/, '');
  if (/^\p{Lu}/u.test(from)) s = s.replace(/^\p{Ll}/u, (c) => c.toUpperCase());
  else if (/^\p{Ll}/u.test(from)) s = s.replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase());
  return s;
}

export async function translate(text: string): Promise<string> {
  const machine = await local();
  const signal = AbortSignal.timeout(25000);
  const one = async (part: string) => {
    if (!hasWords(part)) return part;
    if (!cache.has(part)) {
      const found = machine && await within(8000, machine.translate(part)).catch(() => { broken = true; return ''; });
      cache.set(part, tidy(part, found || await online(part, signal)));
    }
    return cache.get(part)!;
  };
  const lines = await Promise.all(text.split('\n').map(async (line) => (await Promise.all(split(line).map(one))).join(' ')));
  return lines.join('\n');
}
