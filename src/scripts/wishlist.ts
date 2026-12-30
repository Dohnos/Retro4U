import type { CatalogItem } from '../data/types';
import { money } from '../lib/i18n';
import { $, catalog, h, icon, lang, link, t, toast } from './dom';
import { collect, pieceBody, pieceView } from './pieces';
import { store } from './store';

const items = await catalog();
const root = $('#wishlist');

async function render() {
  const [wishes, me, collection] = await Promise.all([store.wishes(), store.profile(), store.collection()]);
  const found = wishes.map((w) => items.find((i) => i.id === w.productId)).filter((i): i is CatalogItem => !!i);
  const mine = new Set(collection.pieces.map((p) => p.productId));
  $('#wish-note').textContent = me ? t.wishAccount : t.wishGuest;
  root.replaceChildren(found.length
    ? h('ul', { class: 'shelf' }, ...found.map((i) => h('li', { class: 'piece' },
      h('a', { href: i.url }, ...pieceBody(pieceView({ id: i.id, section: '', productId: i.id }, items)!, 1), h('div', { class: 'cap' }, h('p', { class: 'state' }, i.price ? `${i.offers > 1 ? `${t.from} ` : ''}${money(i.price, lang)}` : t.noOffer))),
      h('button', { class: 'round wish', type: 'button', 'data-wish': i.id, 'aria-pressed': 'true', 'aria-label': `${t.wishlist}: ${i.name}` }, icon('heart')),
      h('p', { class: 'cap' }, mine.has(i.id) ? h('span', { class: 'mute with-flag' }, icon('check'), t.haveIt)
        : h('button', { class: 'link', type: 'button', click: async () => { await collect(i); toast(t.inCollection); render(); } }, t.addToCollection)))))
    : h('div', { class: 'empty' }, icon('heart'), h('p', {}, t.wishEmpty), h('a', { class: 'btn', href: link('catalog') }, t.browse)));
}
document.addEventListener('retro4u:wishes', render);
document.addEventListener('retro4u:account', render);
render();
