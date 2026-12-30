import { countryName } from '../lib/i18n';
import { $, avatar, catalog, h, icon, lang, t } from './dom';
import { drawSections, pieceBody, pieceView, type PieceView } from './pieces';
import { readShared } from './share';
import { statsEl } from './stats';

async function render() {
  const root = $('#shared');
  const [data, items] = await Promise.all([readShared(location.hash.slice(1)), catalog()]);
  if (!data) {
    root.replaceChildren(h('div', { class: 'empty' }, h('p', {}, t.sharedBad), h('a', { class: 'btn', href: root.dataset.collections }, t.collections)));
    return;
  }
  const { collection: c } = data;
  root.replaceChildren(
    h('div', { class: 'owner' }, avatar(data.owner, data.country, 84), h('div', {},
      h('h1', {}, c.title || t.shared), h('p', { class: 'mute' }, `${data.owner}, ${countryName(data.country, lang)}`), c.about ? h('p', {}, c.about) : undefined)),
    statsEl(c.pieces.map((p) => pieceView(p, items)).filter((v): v is PieceView => !!v)),
    ...drawSections(c, items, { piece: (_, v, max) => h('li', { class: 'piece' }, v.url ? h('a', { href: v.url }, ...pieceBody(v, max)) : h('div', {}, ...pieceBody(v, max), v.note ? h('div', { class: 'cap' }, h('p', {}, v.note)) : undefined)) }),
    h('p', { class: 'section' }, h('a', { class: 'btn', href: root.dataset.mine }, icon('shelf'), t.makeYours)));
}
addEventListener('hashchange', render);
render();
