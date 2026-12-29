import './contact';
import { money } from '../lib/i18n';
import { h, lang, t } from './dom';
import { store } from './store';

const [demands, offers] = await Promise.all([store.demands(), store.offers()]);
document.querySelectorAll<HTMLElement>('#wanted > section').forEach((panel) => {
  const mine = demands.filter((d) => d.productId === panel.dataset.id);
  const count = panel.querySelector('[data-count]')!;
  const total = Number(count.textContent) + mine.length;
  count.textContent = String(total);
  panel.querySelector('ul')!.prepend(...mine.map((d) => h('li', {}, h('div', {}, h('h3', {}, t.yourDemand), h('p', {}, `${d.maxPrice ? `${t.upTo} ${money(d.maxPrice, lang)}. ` : ''}${d.note}`)))));
  panel.hidden = !total || offers.some((o) => o.productId === panel.dataset.id);
});
