import { $, avatar, catalog, flag, h, icon, lang, link, t } from './dom';
import { countryName } from '../lib/i18n';
import { pieceView } from './pieces';
import { store } from './store';

/* The visitor's own collection comes first, but only when it is public. */
const [me, c, items] = await Promise.all([store.profile(), store.collection(), catalog()]);
if (me && c.visibility === 'public') {
  const views = c.pieces.map((p) => pieceView(p, items)).filter((v) => !!v);
  $('#shelves').prepend(h('li', { 'data-country': me.country }, h('a', { class: 'shelf-card', href: link('collection') },
    h('div', { class: 'mini-shelf', 'data-style': c.style }, ...views.slice(0, 5).map((v) => (v.src ? h('img', { src: v.src, alt: '', class: v.photo ? 'photo' : '' }) : h('span', { class: 'mono' }, v.title.slice(0, 1))))),
    h('div', { class: 'owner' }, avatar(me.name, me.country, 56), h('div', {}, h('h2', { style: 'font-size:1.1rem' }, c.title || t.collection), h('p', { class: 'mute with-flag' }, icon('globe'), `${t.yourCollection} · ${t.piecesCount}: ${views.length}`))))));
  if (!document.querySelector(`#countries [data-code="${me.country}"]`)) {
    $('#countries').append(h('button', { class: 'flag-pick', type: 'button', 'aria-pressed': 'false', 'data-code': me.country }, h('span', { class: 'ring' }, flag(me.country, 32)), countryName(me.country, lang)));
  }
}
const buttons = document.querySelectorAll<HTMLButtonElement>('#countries button');
buttons.forEach((b) => b.addEventListener('click', () => {
  buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  document.querySelectorAll<HTMLElement>('#shelves > li').forEach((li) => { li.hidden = !!b.dataset.code && li.dataset.country !== b.dataset.code; });
}));
