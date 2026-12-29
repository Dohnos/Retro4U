import './contact';
import type { Condition } from '../data/types';
import { countryName, money } from '../lib/i18n';
import { $, catalog, formDialog, h, lang, missingProfile, profileFrom, t, toast } from './dom';
import { store, uid } from './store';

const root = $('#product');
const id = root.dataset.id!;
const conditions = ['excellent', 'very-good', 'good', 'restore'] as const;

async function render() {
  const [offers, demands, profile] = await Promise.all([store.offers(id), store.demands(id), store.profile()]);
  root.querySelectorAll('[data-local]').forEach((el) => el.remove());
  const total = Number(root.dataset.seedOffers) + offers.length;
  $('#offers').append(...offers.map((o) => h('li', { 'data-local': true },
    h('div', {}, h('h3', {}, t.yourOffer), h('p', {}, [profile?.name, profile && countryName(profile.country, lang)].filter(Boolean).join(', ')), h('p', {}, `${t[o.condition]}. ${o.note}`)),
    h('div', { class: 'side' }, h('span', { class: 'price' }, money(o.price, lang)), h('button', { class: 'btn small ghost', type: 'button', click: async () => { await store.removeOffer(o.id); render(); } }, t.remove)))));
  $('#demands').prepend(...demands.map((d) => h('li', { 'data-local': true },
    h('div', {}, h('h3', {}, t.yourDemand), h('p', {}, `${d.maxPrice ? `${t.upTo} ${money(d.maxPrice, lang)}. ` : ''}${d.note}`)),
    h('button', { class: 'btn small ghost', type: 'button', click: async () => { await store.removeDemand(d.id); render(); } }, t.remove))));
  $('#offer-count').textContent = String(total);
  $('#demand-count').textContent = String(Number(root.dataset.seedDemands) + demands.length);
  $('#no-offers').hidden = total > 0;
  // Requests are open only while nobody offers the piece, one per visitor.
  $('#add-demand').hidden = total > 0 || demands.length > 0;
  $('#demand-closed').hidden = total === 0;
}

$('#add-offer').addEventListener('click', async () => {
  const profile = await store.profile();
  formDialog({
    title: t.addOffer, text: t.demoSaved, submit: t.add,
    fields: [
      ...missingProfile(profile, true),
      { name: 'price', label: `${t.price} (EUR)`, type: 'number', required: true, min: 1 },
      { name: 'condition', label: t.condition, type: 'select', required: true, options: conditions.map((c) => [c, t[c]]) },
      { name: 'note', label: t.note, type: 'textarea' },
    ],
    onSubmit: async (v) => {
      await profileFrom(v, profile);
      await store.addOffer({ productId: id, price: Number(v.price), condition: v.condition as Condition, note: v.note });
      await render();
      toast(t.offerAdded);
    },
  });
});

$('#add-demand').addEventListener('click', async () => {
  const profile = await store.profile();
  formDialog({
    title: t.addDemand, text: t.demoSaved, submit: t.add,
    fields: [
      ...missingProfile(profile, false),
      { name: 'maxPrice', label: `${t.maxPrice} (EUR)`, type: 'number', min: 1 },
      { name: 'note', label: t.note, type: 'textarea' },
    ],
    onSubmit: async (v) => {
      const p = await profileFrom(v, profile);
      await store.addDemand({ productId: id, name: p.name, country: p.country, maxPrice: v.maxPrice ? Number(v.maxPrice) : undefined, note: v.note });
      await render();
      toast(t.demandAdded);
    },
  });
});

$('#collect').addEventListener('click', async () => {
  const [collection, items] = await Promise.all([store.collection(), catalog()]);
  if (!collection.pieces.some((p) => p.productId === id)) {
    const wanted = items.find((i) => i.id === id)!.section;
    const section = collection.sections.some((s) => s.id === wanted) ? wanted : collection.sections[0].id;
    collection.pieces.push({ id: uid(), section, productId: id });
    await store.saveCollection(collection);
  }
  toast(t.inCollection);
});

document.querySelectorAll<HTMLButtonElement>('.thumbs button').forEach((b, _, all) => b.addEventListener('click', () => {
  const img = $<HTMLImageElement>('#main-pic');
  img.srcset = b.dataset.srcset ?? '';
  img.src = b.dataset.src!;
  all.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
}));

render();
