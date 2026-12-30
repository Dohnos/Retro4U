import type { CatalogItem } from '../data/types';
import { countryName, formatDate, money } from '../lib/i18n';
import type { IconName } from '../lib/icons';
import { profileFields, profileFrom, register, signIn } from './auth';
import { $, avatar, catalog, flag, formDialog, h, icon, lang, link, t, toast } from './dom';
import { pieceView, type PieceView } from './pieces';
import { store } from './store';

const items = await catalog();
let show = 'all';
type Row = { kind: 'offers' | 'demands' | 'messages'; at: string; el: HTMLElement };

const pic = (i?: CatalogItem) => h('span', { class: 'thumb' }, i ? h('img', { src: i.src, alt: '' }) : icon('mail'));
const name = (i?: CatalogItem) => i && h('a', { href: i.url }, i.name);
const removeButton = (action: () => Promise<void>) =>
  h('button', { class: 'round', type: 'button', 'aria-label': t.remove, click: async () => { await action(); render(); } }, icon('trash'));

async function render() {
  const [me, offers, demands, threads, collection, wishes] = await Promise.all([store.profile(), store.offers(), store.demands(), store.threads(), store.collection(), store.wishes()]);
  const root = $('#account');
  if (!me) {
    root.replaceChildren(h('div', { class: 'empty' }, h('span', { class: 'avatar', style: '--a:96px' }, h('span', { class: 'face' }, icon('user'))), h('h2', {}, t.guest), h('p', { class: 'mute' }, t.registerText),
      h('div', { class: 'btns' }, h('button', { class: 'btn', type: 'button', click: () => register() }, t.register), h('button', { class: 'btn ghost', type: 'button', click: () => signIn() }, t.signIn))));
    return;
  }
  const item = (id?: string) => items.find((i) => i.id === id);
  const rows: Row[] = [
    ...offers.map((o): Row => { const i = item(o.productId); return { kind: 'offers', at: o.createdAt, el: h('li', {}, pic(i), h('div', {}, h('p', { class: 'kind' }, icon('tag'), t.yourOffer), h('h3', {}, name(i)), h('p', {}, `${t[o.condition]}. ${o.note}`)), h('div', { class: 'side' }, h('span', { class: 'price' }, money(o.price, lang)), removeButton(() => store.removeOffer(o.id)))) }; }),
    ...demands.map((d): Row => { const i = item(d.productId); return { kind: 'demands', at: d.createdAt, el: h('li', {}, pic(i), h('div', {}, h('p', { class: 'kind' }, icon('search'), t.yourDemand), h('h3', {}, name(i)), h('p', {}, d.note)), h('div', { class: 'side' }, d.maxPrice ? h('span', { class: 'price' }, `${t.upTo} ${money(d.maxPrice, lang)}`) : undefined, removeButton(() => store.removeDemand(d.id)))) }; }),
    ...threads.map((x): Row => { const i = item(x.productId); return { kind: 'messages', at: x.messages.at(-1)!.at, el: h('li', {}, pic(i), h('div', {}, h('p', { class: 'kind' }, icon('mail'), t.message), h('h3', { class: 'with-flag' }, flag(x.country), `${x.name}, ${countryName(x.country, lang)}`), i ? h('p', {}, name(i)) : undefined, ...x.messages.map((m) => h('p', {}, `${formatDate(m.at, lang)}: ${m.body}`)))) }; }),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const tile = (kind: string, ic: IconName, label: string, n: number) => h('button', { type: 'button', class: 'tile', 'aria-pressed': String(show === kind), click: () => { show = kind; render(); } }, h('span', { class: 'disc' }, icon(ic)), h('span', {}, h('strong', {}, String(n)), h('span', {}, label)));
  const shown = rows.filter((r) => show === 'all' || r.kind === show);
  const pieces = collection.pieces.map((p) => pieceView(p, items)).filter((v) => !!v);

  const wished = wishes.map((w) => pieceView({ id: w.productId, section: '', productId: w.productId }, items)).filter((v) => !!v);
  const row = (views: PieceView[], style: string) => h('ul', { class: 'mini-shelf', 'data-style': style }, ...views.slice(0, 12).map((v) => h('li', {}, v.src ? h('img', { src: v.src, alt: v.title }) : h('span', { class: 'mono' }, v.title.slice(0, 1)))));

  root.replaceChildren(
    h('section', { class: 'profile' }, avatar(me.name, me.country, 132),
      h('div', {}, h('h2', {}, me.name), h('p', { class: 'mute' }, [t[me.type], me.city, countryName(me.country, lang)].join(' · ')), me.since ? h('p', { class: 'mute' }, `${t.member} ${formatDate(me.since, lang)}`) : undefined, me.about ? h('p', { style: 'margin-top:8px' }, me.about) : undefined),
      h('div', { class: 'btns' },
        h('button', { class: 'btn small ghost', type: 'button', click: () => formDialog({ title: t.profile, text: t.demoSaved, fields: profileFields(me), submit: t.save, onSubmit: async (v) => { await store.saveProfile(profileFrom(v, me)); document.dispatchEvent(new Event('retro4u:account')); } }) }, icon('edit'), t.edit),
        h('button', { class: 'btn small ghost', type: 'button', click: async () => { await store.signOut(); document.dispatchEvent(new Event('retro4u:account')); toast(t.signedOut); } }, t.signOut))),
    h('div', { class: 'tiles', role: 'group', 'aria-label': t.filterBy },
      tile('all', 'grid', t.all, rows.length), tile('offers', 'tag', t.myOffers, offers.length), tile('demands', 'search', t.myDemands, demands.length), tile('messages', 'mail', t.messages, threads.length)),
    shown.length ? h('ul', { class: 'rows things' }, ...shown.map((r) => r.el)) : h('div', { class: 'empty' }, h('p', {}, show === 'offers' ? t.noOffersMine : show === 'demands' ? t.noDemandsMine : show === 'messages' ? t.noMessages : t.noneHere), h('a', { class: 'btn', href: link('catalog') }, t.browse)),
    h('section', { class: 'section' },
      h('div', { class: 'head' }, h('h2', { class: 'with-flag' }, icon(collection.visibility === 'public' ? 'globe' : 'lock'), collection.title || t.collection), h('a', { href: link('collection') }, `${t.openCollection} (${pieces.length})`)),
      pieces.length ? row(pieces, collection.style) : h('p', { class: 'mute' }, t.emptyShelf)),
    h('section', { class: 'section' },
      h('div', { class: 'head' }, h('h2', { class: 'with-flag' }, icon('heart'), t.wishlist), h('a', { href: link('wishlist') }, `${t.showAll} (${wished.length})`)),
      wished.length ? row(wished, 'white') : h('p', { class: 'mute' }, t.wishEmpty)),
    h('p', { class: 'section' }, h('button', { class: 'link', type: 'button', click: async () => { if (!confirm(t.deleteAccountAsk)) return; await store.deleteAccount(); document.dispatchEvent(new Event('retro4u:account')); } }, t.deleteAccount)));
}
document.addEventListener('retro4u:account', render);
render();
