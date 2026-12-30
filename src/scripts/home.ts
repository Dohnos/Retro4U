/** Newest offers on the home page: puts the offers added in this browser before the published ones. */
import { money } from '../lib/i18n';
import { $, catalog, h, icon, lang, t } from './dom';
import { pieceBody, pieceView } from './pieces';
import { store } from './store';

const mine = (await store.offers()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
if (mine.length) {
  const items = await catalog();
  const shelf = $('#newest');
  const found = [...new Set(mine.map((o) => o.productId))].map((id) => items.find((i) => i.id === id)).filter((i) => !!i).slice(0, 4);
  const cards = found.map((i) => {
    const prices = [...mine.filter((o) => o.productId === i.id).map((o) => o.price), ...(i.price ? [i.price] : [])];
    shelf.querySelector(`[data-id="${CSS.escape(i.id)}"]`)?.remove();
    return h('li', { class: 'piece', 'data-id': i.id },
      h('a', { href: i.url }, ...pieceBody(pieceView({ id: i.id, section: '', productId: i.id }, items)!, 1), h('div', { class: 'cap' }, h('p', { class: 'state' }, `${prices.length > 1 ? `${t.from} ` : ''}${money(Math.min(...prices), lang)}`))),
      h('button', { class: 'round wish', type: 'button', 'data-wish': i.id, 'aria-pressed': 'false', 'aria-label': `${t.wishlist}: ${i.name}` }, icon('heart')));
  });
  if (found.length) {
    // without published offers the shelf shows the newest pieces instead
    if (shelf.dataset.kind === 'pieces') { shelf.replaceChildren(); $('#newest-title').textContent = t.forSale; }
    shelf.prepend(...cards);
    [...shelf.children].slice(4).forEach((c) => c.remove());
    document.dispatchEvent(new Event('retro4u:wishes'));
  }
}
