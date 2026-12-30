/** Runs on every page: the signed-in avatar in the header and the first-visit guide. */
import { $, avatar, base, flag, h, icon, t, toast } from './dom';
import { store } from './store';

async function header() {
  const me = await store.profile();
  const a = $('#account-link');
  a.replaceChildren(me ? avatar(me.name, me.country, 34) : icon('user'));
}
document.addEventListener('retro4u:account', header);
header();

/* Hearts, anywhere on the page */
async function hearts() {
  const ids = new Set((await store.wishes()).map((w) => w.productId));
  document.querySelectorAll<HTMLElement>('[data-wish]').forEach((b) => b.setAttribute('aria-pressed', String(ids.has(b.dataset.wish!))));
  $('#wish-count').textContent = String(ids.size);
  $('#wish-count').hidden = !ids.size;
}
const wishesChanged = () => document.dispatchEvent(new Event('retro4u:wishes'));
document.addEventListener('click', async (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-wish]');
  if (!b) return;
  const on = b.getAttribute('aria-pressed') !== 'true';
  try { await store.setWish(b.dataset.wish!, on); } catch { return toast(t.storageFull); }
  toast(!on ? t.wishRemoved : (await store.profile()) ? t.wishAdded : `${t.wishAdded}. ${t.mayVanish}`);
  wishesChanged();
});
document.addEventListener('retro4u:wishes', hearts);
document.addEventListener('retro4u:account', hearts);
// another tab of the same browser
addEventListener('storage', (e) => {
  if (!e.key || e.key.startsWith('retro4u:v1:wishlist')) wishesChanged();
  if (!e.key || /^retro4u:v1:(profile$|signedOut$|collection)/.test(e.key)) document.dispatchEvent(new Event('retro4u:account'));
});
hearts();

const SEEN = 'retro4u:v1:tour';
const seen = () => { try { return !!localStorage.getItem(SEEN); } catch { return true; } };

function tour() {
  const art = (id: string, height: number) => h('img', { src: `${base}/illustrations/${id}.svg`, alt: '', style: `height:${height}%` });
  const shelf = (style: string, ...pics: HTMLElement[]) => h('div', { class: 'tour-shelf', 'data-style': style }, ...pics);
  const steps = [
    { title: t.tour1, text: t.tour1t, art: shelf('white', art('jurnikl-692', 52), art('jacobsen-3107', 88), art('hurka-1621', 60)) },
    { title: t.tour2, text: t.tour2t, art: h('div', { class: 'tour-rows' },
      h('div', {}, avatar('Demo Brno', 'cz', 34), h('strong', {}, '890 €'), h('span', { class: 'chip' }, icon('tag'))),
      h('div', {}, avatar('Demo Aarhus', 'dk', 34), h('strong', {}, '380 €'), h('span', { class: 'chip' }, icon('tag'))),
      h('div', { class: 'dark' }, h('span', { class: 'faces' }, flag('fr', 26), flag('nl', 26), flag('cz', 26)), h('strong', {}, '3×'), h('span', { class: 'chip' }, icon('heart')))) },
    { title: t.tour3, text: t.tour3t, art: shelf('black', art('vizner-13139', 40), art('halabala-h269', 74), art('jezek-elka', 44)) },
    { title: t.tour4, text: t.tour4t, art: h('div', { class: 'tour-share' }, h('span', { class: 'orb' }, icon('lock')), h('span', { class: 'orb big' }, icon('shelf')), h('span', { class: 'orb' }, icon('globe')), ...['se', 'it', 'pl', 'gb', 'de', 'cz'].map((c) => flag(c, 22))) },
  ];
  let at = 0;
  const body = h('div', { class: 'tour-body', 'aria-live': 'polite' });
  const dots = h('div', { class: 'dots', role: 'group' });
  const next = h('button', { class: 'btn', type: 'button', click: () => (at === steps.length - 1 ? dialog.close() : go(at + 1)) });
  const back = h('button', { class: 'round', type: 'button', 'aria-label': t.previous, click: () => go(at - 1) }, icon('left'));
  const skip = h('button', { class: 'link', type: 'button', click: () => dialog.close() }, t.skipTour);
  const go = (i: number) => {
    at = i;
    const s = steps[i];
    body.replaceChildren(h('div', { class: 'tour-art' }, s.art), h('h2', { id: 'tour-title' }, s.title), h('p', {}, s.text));
    dots.replaceChildren(...steps.map((_, n) => h('button', { type: 'button', 'aria-label': `${t.stepOf} ${n + 1}`, 'aria-current': n === i ? 'step' : undefined, click: () => go(n) })));
    next.textContent = i === steps.length - 1 ? t.start : t.nextStep;
    back.hidden = i === 0;
    skip.hidden = i === steps.length - 1;
  };
  const dialog = h('dialog', { class: 'tour', 'aria-labelledby': 'tour-title', keydown: (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === 'ArrowRight' && at < steps.length - 1) go(at + 1);
    if (k === 'ArrowLeft' && at > 0) go(at - 1);
  } }, body, h('div', { class: 'tour-ctl' }, h('span', {}, back, skip), dots, next));
  dialog.addEventListener('close', () => { try { localStorage.setItem(SEEN, '1'); } catch { /* private mode */ } dialog.remove(); });
  go(0);
  document.body.append(dialog);
  dialog.showModal();
  next.focus();
}

$('#guide').addEventListener('click', tour);
/* Product pages are often opened from a search engine, so the guide does not get in the way there. */
if (!seen() && document.body.dataset.tour === 'auto') tour();

/* The film on the home page plays once, and only when the visitor can see it: not behind the guide, not with animations turned off. */
const film = document.querySelector<HTMLVideoElement>('.hero-film');
if (film) {
  const button = $('.film .round');
  const play = () => { film.play().catch(() => { /* the browser saves power, the picture and the button stay */ }); };
  const draw = () => {
    button.replaceChildren(icon(film.paused ? 'play' : 'pause'));
    button.setAttribute('aria-label', film.paused ? t.playFilm : t.pauseFilm);
  };
  ['play', 'pause', 'ended'].forEach((e) => film.addEventListener(e, draw));
  button.addEventListener('click', () => (film.paused ? play() : film.pause()));
  const guide = document.querySelector('dialog.tour');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
  else if (guide) guide.addEventListener('close', play); else play();
}
