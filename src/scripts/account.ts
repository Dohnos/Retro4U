import { countryName, formatDate, money } from '../lib/i18n';
import { $, catalog, formDialog, h, lang, profileFields, profileFrom, t } from './dom';
import { store } from './store';

const items = await catalog();
const productLink = (id?: string) => {
  const p = items.find((i) => i.id === id);
  return p && h('a', { href: p.url }, p.name);
};
const none = (text: string) => h('li', {}, h('p', {}, text));
const removeButton = (action: () => Promise<void>) =>
  h('button', { class: 'btn small ghost', type: 'button', click: async () => { await action(); render(); } }, t.remove);

async function render() {
  const [profile, offers, demands, threads] = await Promise.all([store.profile(), store.offers(), store.demands(), store.threads()]);
  $('#profile').replaceChildren(profile
    ? h('div', {}, h('h3', {}, profile.name), h('p', { class: 'mute' }, `${t[profile.type]}, ${[profile.city, countryName(profile.country, lang)].filter(Boolean).join(', ')}`))
    : h('p', { class: 'mute' }, t.demoSaved));
  $('#my-offers').replaceChildren(...(offers.length ? offers.map((o) => h('li', {},
    h('div', {}, h('h3', {}, productLink(o.productId)), h('p', {}, `${money(o.price, lang)}, ${t[o.condition].toLowerCase()}. ${o.note}`)), removeButton(() => store.removeOffer(o.id)))) : [none(t.noOffersMine)]));
  $('#my-demands').replaceChildren(...(demands.length ? demands.map((d) => h('li', {},
    h('div', {}, h('h3', {}, productLink(d.productId)), h('p', {}, `${d.maxPrice ? `${t.upTo} ${money(d.maxPrice, lang)}. ` : ''}${d.note}`)), removeButton(() => store.removeDemand(d.id)))) : [none(t.noDemandsMine)]));
  $('#messages').replaceChildren(...(threads.length ? threads.map((x) => h('li', {},
    h('div', {}, h('h3', {}, `${x.name}, ${countryName(x.country, lang)}`), h('p', {}, productLink(x.productId)), ...x.messages.map((m) => h('p', {}, `${formatDate(m.at, lang)}: ${m.body}`))))) : [none(t.noMessages)]));
}

$('#edit-profile').addEventListener('click', async () => {
  const profile = await store.profile();
  formDialog({ title: t.profile, text: t.demoSaved, fields: profileFields(profile), submit: t.save, onSubmit: async (v) => { await profileFrom(v, profile); await render(); } });
});
render();
