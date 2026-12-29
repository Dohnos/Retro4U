import { countryName } from '../lib/i18n';
import { $, avatar, catalog, h, icon, lang, t } from './dom';
import { pieceBody, pieceView, sectionName, type PieceView } from './pieces';
import { readShared } from './share';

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
    ...c.sections.map((s) => {
      const views = c.pieces.filter((p) => p.section === s.id).map((p) => pieceView(p, items)).filter((v): v is PieceView => !!v);
      const max = Math.max(1, ...views.map((v) => v.height ?? 0));
      return views.length > 0 && h('section', { class: 'section' }, h('div', { class: 'head' }, h('h2', {}, sectionName(s))),
        h('ul', { class: `shelf${c.scale ? ' scaled' : ''}`, 'data-style': c.style }, ...views.map((v) => h('li', { class: 'piece' }, v.url ? h('a', { href: v.url }, ...pieceBody(v, max)) : h('div', {}, ...pieceBody(v, max), v.note ? h('div', { class: 'cap' }, h('p', {}, v.note)) : undefined)))));
    }).filter((x): x is HTMLElement => !!x),
    h('p', { class: 'section' }, h('a', { class: 'btn', href: root.dataset.mine }, icon('shelf'), t.makeYours)));
}
addEventListener('hashchange', render);
render();
