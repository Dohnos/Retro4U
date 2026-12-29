import { $ } from './dom';
import { store } from './store';

const form = $<HTMLFormElement>('#filters');
const cards = [...document.querySelectorAll<HTMLElement>('#list > .piece')];
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const text = new Map(cards.map((c) => [c, plain(`${c.textContent} ${c.dataset.manufacturer!.replace(/-/g, ' ')}`)]));
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | RadioNodeList;
const names = ['q', 'category', 'designer', 'manufacturer', 'period', 'country', 'sale'];

const params = new URLSearchParams(location.search);
names.forEach((n) => { field(n).value = params.get(n) ?? ''; });
const local = new Set((await store.offers()).map((o) => o.productId));

function apply() {
  const v = Object.fromEntries(names.map((n) => [n, field(n).value.trim()]));
  const words = plain(v.q).split(/\s+/).filter(Boolean);
  let count = 0;
  for (const c of cards) {
    const d = c.dataset;
    const [from, to] = d.years!.split('-').map(Number);
    const sale = Number(d.offers) > 0 || local.has(d.id!);
    const show =
      words.every((w) => text.get(c)!.includes(w)) &&
      (!v.category || d.category!.split(' ').includes(v.category)) &&
      (!v.designer || d.designer!.split(' ').includes(v.designer)) &&
      (!v.manufacturer || d.manufacturer === v.manufacturer) &&
      (!v.country || d.country === v.country) &&
      (!v.period || (from <= Number(v.period) + 9 && to >= Number(v.period))) &&
      (!v.sale || sale === (v.sale === '1'));
    c.hidden = !show;
    count += Number(show);
  }
  $('#count').textContent = String(count);
  $('#none').hidden = count > 0;
  const active = names.filter((n) => v[n]);
  $('#reset').hidden = !active.length;
  const qs = new URLSearchParams(active.map((n) => [n, v[n]])).toString();
  history.replaceState(null, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`);
}

form.addEventListener('input', apply);
form.addEventListener('submit', (e) => { e.preventDefault(); apply(); });
$('#reset').addEventListener('click', () => { form.reset(); apply(); });
if (location.hash === '#filters') (field('q') as HTMLInputElement).focus();
apply();
