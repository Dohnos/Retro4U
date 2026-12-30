import { $, h, icon, t } from './dom';
import { store } from './store';

/**
 * Search and filters of a list of cards. Each group holds one choice, and every group offers only
 * what exists together with the choices made in the others.
 */
const form = $<HTMLFormElement>('#filters');
const search = form.elements.namedItem('q') as HTMLInputElement;
const box = $<HTMLDialogElement>('#filter-box');
const finder = $<HTMLInputElement>('#find-option');
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const local = new Set((await store.offers()).map((o) => o.productId));

const cards = [...document.querySelectorAll<HTMLElement>('#list > .piece')].map((el) => {
  const d = el.dataset;
  const [from, to] = d.years!.split('-').map(Number);
  const decades: string[] = [];
  for (let y = Math.floor(from / 10) * 10; y <= to; y += 10) decades.push(String(y));
  const has: Record<string, string[]> = {
    category: d.category!.split(' '), designer: d.designer!.split(' '), manufacturer: [d.manufacturer!], country: [d.country!],
    period: decades, sale: [Number(d.offers) > 0 || local.has(d.id!) ? '1' : '0'],
  };
  return { el, has, text: plain(`${el.textContent} ${d.manufacturer!.replace(/-/g, ' ')}`) };
});

const groups = [...box.querySelectorAll<HTMLElement>('[data-group]')].map((el) => ({
  el, name: el.dataset.group!, label: plain(el.querySelector('h3')!.textContent!), more: el.querySelector<HTMLElement>('.more')!, open: false,
  options: [...el.querySelectorAll<HTMLElement>('[data-value]')].map((b) => ({ el: b, value: b.dataset.value!, parent: b.dataset.parent, label: b.querySelector('span')!.textContent!, count: b.querySelector('small')! })),
}));
/** Subcategories on top of the page that lead further into the same list. */
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-narrow]')];
const paths = new Map(links.map((a) => [a, a.pathname]));
const LONG = 12;
/** Examples that show what the filters can do, until the visitor uses them. */
const hint = document.querySelector<HTMLElement>('#hint');

const state: Record<string, string> = {};
const params = new URLSearchParams(location.search);
search.value = params.get('q') ?? '';
for (const g of groups) {
  const v = params.get(g.name);
  if (v && g.options.some((o) => o.value === v)) state[g.name] = v;
}

const matches = (skip?: string) => {
  const words = plain(search.value).split(/\s+/).filter(Boolean);
  const chosen = Object.entries(state).filter(([name]) => name !== skip);
  return cards.filter((c) => words.every((w) => c.text.includes(w)) && chosen.every(([name, v]) => c.has[name].includes(v)));
};

function apply() {
  const shown = new Set(matches());
  // words typed in the box look through every option, also the closed subcategories
  const typed = plain(finder.value).split(/\s+/).filter(Boolean);
  const named = (s: string) => typed.every((w) => ` ${s}`.includes(` ${w}`));
  for (const c of cards) c.el.hidden = !shown.has(c);
  for (const g of groups) {
    const among = matches(g.name);
    // open categories: the chosen one and everything above it
    const trail = new Set(['']);
    for (let v: string | undefined = state[g.name]; v; v = g.options.find((o) => o.value === v)?.parent) trail.add(v);
    let seen = 0;
    let more = false;
    for (const o of g.options) {
      const n = among.filter((c) => c.has[g.name].includes(o.value)).length;
      const on = state[g.name] === o.value;
      const offered = typed.length ? n > 0 && (named(plain(o.label)) || (named(g.label) && !o.parent)) : on || (n > 0 && (o.parent === undefined || trail.has(o.parent)));
      const over = offered && !on && !g.open && !typed.length && ++seen > LONG;
      more ||= over;
      o.el.hidden = !offered || over;
      o.el.setAttribute('aria-pressed', String(on));
      o.count.textContent = String(n);
    }
    g.more.hidden = !more;
    g.el.hidden = g.options.every((o) => o.el.hidden);
  }

  $('#no-option').hidden = groups.some((g) => !g.el.hidden);

  const active = groups.filter((g) => state[g.name]);
  $('#count').textContent = $('#found').textContent = String(shown.size);
  $('#none').hidden = shown.size > 0;
  $('#active').textContent = String(active.length);
  $('#active').hidden = !active.length;
  $('#chosen').replaceChildren(...active.map((g) => {
    const label = g.options.find((o) => o.value === state[g.name])!.label;
    return h('button', { class: 'pill', type: 'button', 'aria-label': `${t.remove}: ${label}`, click: () => { delete state[g.name]; apply(); } }, label, icon('close'));
  }));
  const any = active.length > 0 || !!search.value.trim();
  document.querySelectorAll<HTMLElement>('.reset').forEach((b) => { b.hidden = !any; });
  if (hint) hint.hidden = any;

  const query = (skip?: string) => {
    const qs = new URLSearchParams([['q', search.value.trim()], ...groups.map((g) => [g.name, g.name === skip ? '' : state[g.name] ?? ''])].filter(([, v]) => v)).toString();
    return qs ? `?${qs}` : '';
  };
  history.replaceState(null, '', `${location.pathname}${query()}${location.hash}`);
  const wide = matches('category');
  for (const a of links) {
    const n = a.dataset.narrow ? wide.filter((c) => c.has.category.includes(a.dataset.narrow!)).length : wide.length;
    a.hidden = !n && a.getAttribute('aria-current') !== 'page';
    a.querySelector('small')!.textContent = String(n);
    a.href = `${paths.get(a)}${query('category')}`;
  }
}

box.addEventListener('click', (e) => {
  const at = e.target as Element;
  if (at === box || at.closest('[data-close]')) return box.close();
  const g = groups.find((x) => x.el.contains(at));
  if (!g) return;
  if (at.closest('.more')) { g.open = true; return apply(); }
  const o = g.options.find((x) => x.el.contains(at));
  if (!o) return;
  // a second tap on a subcategory returns to the category above it
  const next = state[g.name] === o.value ? o.parent : o.value;
  if (next) state[g.name] = next; else delete state[g.name];
  finder.value = '';
  apply();
});
document.querySelectorAll('.reset').forEach((b) => b.addEventListener('click', () => {
  for (const k of Object.keys(state)) delete state[k];
  search.value = '';
  apply();
}));
$('#open-filters').addEventListener('click', () => {
  box.showModal();
  // a phone would cover the options with its keyboard
  if (matchMedia('(hover: hover)').matches) finder.focus();
});
hint?.querySelectorAll<HTMLElement>('[data-example]').forEach((b) => b.addEventListener('click', () => {
  state[b.dataset.example!] = b.dataset.pick!;
  apply();
  $('#open-filters').focus({ preventScroll: true });
}));
box.addEventListener('close', () => { if (finder.value) { finder.value = ''; apply(); } });
finder.addEventListener('input', () => { apply(); box.querySelector('.filter-groups')!.scrollTop = 0; });
finder.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !finder.value.trim()) return;
  e.preventDefault();
  groups.flatMap((g) => g.options).find((o) => !o.el.hidden && o.el.getAttribute('aria-pressed') !== 'true')?.el.click();
});
search.addEventListener('input', apply);
form.addEventListener('submit', (e) => { e.preventDefault(); search.blur(); });
// the browser moves the focus to the address fragment by itself, so the field has to wait for that
const focusSearch = () => setTimeout(() => { if (location.hash === '#filters') search.focus(); }, 60);
if (document.readyState === 'complete') focusSearch(); else addEventListener('load', focusSearch);
addEventListener('hashchange', focusSearch);
apply();
