import { requireAccount } from './auth';
import { $, catalog, formDialog, h, icon, lang, t, toast, type Values } from './dom';
import type { IconName } from '../lib/icons';
import { addSection, categories, categoryPath, drawSections, groups, isMain, pieceBody, pieceView, placeFor, sectionName, type Group, type PieceView } from './pieces';
import { shareUrl } from './share';
import { statsEl } from './stats';
import { store, uid, type Collection, type Piece, type Section } from './store';

const items = await catalog();
let c: Collection = await store.collection();
let arranging = false;
const shelves = $('#shelves');

const view = (p: Piece) => pieceView(p, items);
const inSection = (id: string) => c.pieces.filter((p) => p.section === id);
/** Pieces in the order in which they stand on the page. */
const inOrder = () => groups(c).flatMap((g) => g.sections.flatMap((s) => inSection(s.id))).filter(view);

async function save() {
  try {
    await store.saveCollection(c);
    return true;
  } catch {
    toast(t.storageFull);
    return false;
  }
}

/** Puts the pieces of one section into the given order; other sections stay put. */
function reorder(section: string, ids: string[]) {
  const own = ids.map((id) => c.pieces.find((p) => p.id === id)!);
  c.pieces = [...c.pieces.filter((p) => !ids.includes(p.id)), ...own];
  own.forEach((p) => { p.section = section; });
}

const tool = (name: IconName, label: string, click: () => void, disabled = false) => h('button', { class: 'round', type: 'button', 'aria-label': label, title: label, disabled, click }, icon(name));

function pieceEl(p: Piece, v: PieceView, max: number) {
  const body = pieceBody(v, max);
  const li = h('li', { class: 'piece', 'data-id': p.id }, arranging ? h('div', {}, ...body) : h('button', { type: 'button', click: () => openViewer(p.id) }, ...body));
  if (arranging) {
    const move = (by: number, name: 'left' | 'right') => tool(name, `${by < 0 ? t.moveLeft : t.moveRight}: ${v.title}`, () => {
      const ids = inSection(p.section).filter(view).map((x) => x.id);
      const at = ids.indexOf(p.id);
      if (at + by < 0 || at + by >= ids.length) return;
      [ids[at], ids[at + by]] = [ids[at + by], ids[at]];
      reorder(p.section, ids);
      save();
      render();
      shelves.querySelector<HTMLElement>(`[data-id="${p.id}"] .round:nth-child(${by < 0 ? 1 : 2})`)?.focus();
    });
    li.append(h('div', { class: 'piece-tools' }, move(-1, 'left'), move(1, 'right'),
      tool('move', `${t.moveTo}: ${v.title}`, () => moveForm(p)),
      p.own ? tool('edit', `${t.edit}: ${v.title}`, () => ownForm(p)) : undefined,
      tool('trash', `${t.remove}: ${v.title}`, () => { c.pieces = c.pieces.filter((x) => x !== p); save(); render(); })));
  }
  return li;
}

function groupTools(g: Group) {
  const all = groups(c);
  const at = all.findIndex((x) => x.key === g.key);
  const move = (by: number) => {
    [all[at], all[at + by]] = [all[at + by], all[at]];
    c.sections = all.flatMap((x) => x.sections);
    save();
    render();
    shelves.querySelector<HTMLElement>(`#s-${CSS.escape(g.key)} .group-tools .round:nth-child(${by < 0 ? 1 : 2})`)?.focus();
  };
  return h('span', { class: 'sec-tools group-tools' }, tool('up', `${t.moveUp}: ${g.name}`, () => move(-1), at === 0), tool('down', `${t.moveDown}: ${g.name}`, () => move(1), at === all.length - 1));
}
const sectionTools = (_: Group, s: Section) => h('span', { class: 'sec-tools' },
  tool('edit', `${t.editSection}: ${sectionName(s)}`, () => sectionForm(s)),
  tool('trash', `${t.deleteSection}: ${sectionName(s)}`, () => {
    if (inSection(s.id).length && !confirm(t.deleteSectionAsk)) return;
    c.pieces = c.pieces.filter((p) => p.section !== s.id);
    c.sections = c.sections.filter((x) => x !== s);
    save();
    render();
  }));

/** Shows a section after it was added or got a new piece. */
const reveal = (id: string) => shelves.querySelector(`[data-section="${CSS.escape(id)}"]`)?.closest('.sub')?.scrollIntoView({ block: 'center' });

function render() {
  const all = groups(c);
  const views = c.pieces.map(view).filter((v): v is PieceView => !!v);
  const some = c.sections.length > 0;
  $('#empty').hidden = some;
  $('#tools').hidden = !some;
  const details = $('#stats').querySelector<HTMLDetailsElement>('.stat-more')?.open;
  $('#stats').replaceChildren(...(views.length ? [statsEl(views)] : []));
  const more = $('#stats').querySelector<HTMLDetailsElement>('.stat-more');
  if (more && details !== undefined) more.open = details;
  $('#sections').hidden = !some;
  $('#sections').replaceChildren(
    ...all.map((g) => h('a', { class: 'pill', href: `#s-${g.key}` }, g.name, h('small', {}, String(g.sections.reduce((n, s) => n + inSection(s.id).filter(view).length, 0))))),
    h('button', { class: 'pill', type: 'button', id: 'new-section', click: () => sectionForm() }, icon('plus'), t.newSection));
  shelves.replaceChildren(...drawSections(c, items, { piece: pieceEl, groupTools, sectionTools, empty: true }));
  shelves.classList.toggle('arranging', arranging);
  $('#hint').hidden = !arranging;
  $('#arrange').setAttribute('aria-pressed', String(arranging));
  $('#arrange span').textContent = arranging ? t.done : t.arrange;
  $('#arrange').classList.toggle('ghost', !arranging);
  $('#scale').setAttribute('aria-pressed', String(c.scale));
  const shelf = shelves.querySelector('.shelf');
  const cols = c.cols ?? (shelf ? Number(getComputedStyle(shelf).getPropertyValue('--cols')) : 0);
  $('#style').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.value === c.style)));
  $('#cols').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.value) === cols)));

  const open = c.visibility === 'public';
  $('#visibility').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.value === 'public') === open)));
  $('#visibility-note').textContent = open ? `${t.publicText}${c.pieces.some((p) => p.own?.photo) ? ` ${t.ownPhotosNote}` : ''}` : t.privateText;
  $('#share-tools').hidden = !open;
  $('#collection-title').textContent = c.title ?? '';
}

/** Signing in or out, here or in another tab, changes whose collection this is. */
async function reload() {
  c = await store.collection();
  render();
}
document.addEventListener('retro4u:account', reload);

/** The collection leaves this browser only after this dialog. */
async function publish() {
  if (!(await requireAccount())) return;
  await reload();
  formDialog({
    title: t.editCollection, text: t.publicText, submit: c.visibility === 'public' ? t.save : t.publish,
    fields: [{ name: 'title', label: t.collectionTitle, required: true, value: c.title }, { name: 'about', label: t.about, type: 'textarea', value: c.about }],
    onSubmit: async (v) => { Object.assign(c, { title: v.title, about: v.about, visibility: 'public' }); await save(); render(); },
  });
}
$('#visibility').addEventListener('click', async (e) => {
  const b = (e.target as Element).closest('button');
  if (!b || b.value === (c.visibility ?? 'private')) return;
  if (b.value === 'public') return publish();
  c.visibility = 'private';
  await save();
  render();
  toast(t.nowPrivate);
});
$('#edit-collection').addEventListener('click', publish);
const currentLink = async () => {
  const me = await requireAccount();
  if (me) await reload();
  return me && shareUrl(me, c);
};
$('#share').addEventListener('click', async () => {
  const url = await currentLink();
  if (!url) return;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) return void navigator.share({ title: c.title, url }).catch(() => {});
  try { await navigator.clipboard.writeText(url); toast(t.linkCopied); } catch { prompt(t.copyLink, url); }
});
$('#preview').addEventListener('click', async () => { const url = await currentLink(); if (url) location.href = url; });

/* Drag to reorder, for mouse and touch, also between shelves */
shelves.addEventListener('pointerdown', (e) => {
  const el = (e.target as Element).closest<HTMLElement>('.piece');
  if (!arranging || !el || e.button !== 0 || (e.target as Element).closest('.piece-tools')) return;
  e.preventDefault();
  shelves.setPointerCapture(e.pointerId);
  el.classList.add('drag');
  const onMove = (m: PointerEvent) => {
    const under = document.elementsFromPoint(m.clientX, m.clientY);
    const over = under.map((x) => x.closest<HTMLElement>('.piece')).find((x) => x && x !== el && shelves.contains(x));
    if (!over) {
      const shelf = under.find((x) => x.matches('#shelves .shelf'));
      if (shelf && shelf !== el.parentElement) shelf.append(el);
      return;
    }
    const r = over.getBoundingClientRect();
    if (over.parentElement !== el.parentElement) {
      if (m.clientX > r.left + r.width / 2) over.after(el); else over.before(el);
      return;
    }
    const after = el.compareDocumentPosition(over) & Node.DOCUMENT_POSITION_FOLLOWING;
    // swap only past the middle, so that pieces do not flicker back and forth
    const sameRow = Math.abs(r.top - el.getBoundingClientRect().top) < 5;
    if (sameRow && (after ? m.clientX < r.left + r.width / 2 : m.clientX > r.left + r.width / 2)) return;
    if (after) over.after(el); else over.before(el);
  };
  const onUp = () => {
    shelves.removeEventListener('pointermove', onMove);
    shelves.removeEventListener('pointerup', onUp);
    shelves.removeEventListener('pointercancel', onUp);
    shelves.querySelectorAll<HTMLElement>('.shelf').forEach((s) => reorder(s.dataset.section!, [...s.querySelectorAll<HTMLElement>('.piece')].map((x) => x.dataset.id!)));
    save();
    render();
  };
  shelves.addEventListener('pointermove', onMove);
  shelves.addEventListener('pointerup', onUp);
  shelves.addEventListener('pointercancel', onUp);
});

function openViewer(id: string) {
  const ids = inOrder().map((p) => p.id);
  let at = ids.indexOf(id);
  const meta = h('div', { class: 'meta', 'aria-live': 'polite' });
  const pic = h('div', { class: 'pic' });
  const show = (by = 0) => {
    at = (at + by + ids.length) % ids.length;
    const v = view(c.pieces.find((p) => p.id === ids[at])!)!;
    meta.replaceChildren(h('h2', {}, v.title), h('p', {}, [v.designer, v.year, v.manufacturer].filter(Boolean).join(', ')),
      ...(v.pattern ? [h('p', {}, `${t.pattern}: ${v.pattern}`)] : []), ...(v.note ? [h('p', {}, v.note)] : []), ...(v.url ? [h('a', { href: v.url }, t.openPage)] : []));
    pic.replaceChildren(v.src ? h('img', { src: v.src, alt: v.title }) : h('span', { class: 'mono' }, v.title.slice(0, 1)));
  };
  const nav = (by: number, name: 'left' | 'right', label: string) => h('button', { class: 'round', type: 'button', 'aria-label': label, click: () => show(by) }, icon(name));
  const dialog = h('dialog', { class: 'viewer', keydown: (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === 'ArrowLeft') show(-1);
    if (k === 'ArrowRight') show(1);
  } }, meta, pic, h('div', { class: 'ctl' }, nav(-1, 'left', t.previous), h('button', { class: 'round', type: 'button', autofocus: true, 'aria-label': t.close, click: () => dialog.close() }, icon('close')), nav(1, 'right', t.next)));
  dialog.addEventListener('close', () => dialog.remove());
  show();
  document.body.append(dialog);
  dialog.showModal();
}

/* A section picked in a form is one that exists, "new:<category>" to add, or empty for the category of the piece. */
const sectionField = (value?: string, first: [string, string][] = []) => ({
  name: 'section', label: t.section, type: 'select' as const, value, options: [...first,
    ...groups(c).flatMap((g) => g.sections.map((s): [string, string] => [s.id, isMain(g, s) ? g.name : `${g.name} › ${sectionName(s)}`])),
    ...categories.filter((x) => !c.sections.some((s) => s.category === x.id)).map((x): [string, string] => [`new:${x.id}`, `${t.newOne}: ${categoryPath(x.id)}`])],
});
const pickSection = (value: string) => (value.startsWith('new:') ? addSection(c, { category: value.slice(4) }) : value);

function moveForm(p: Piece) {
  formDialog({
    title: t.moveTo, submit: t.save, fields: [sectionField(p.section)],
    onSubmit: async (v) => {
      const id = pickSection(v.section);
      reorder(id, [...inSection(id).filter((x) => x !== p).map((x) => x.id), p.id]);
      await save();
      render();
      reveal(id);
    },
  });
}

/** Shrinks a photo so that a whole collection fits into localStorage. */
async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const k = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL('image/webp', 0.82);
  if (webp.startsWith('data:image/webp')) return webp;
  // Safari cannot encode WebP: flatten to white and use JPEG
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82);
}

function ownForm(p?: Piece) {
  const o = p?.own;
  formDialog({
    title: p ? t.edit : t.ownPiece, text: t.ownPieceText, submit: p ? t.save : t.add,
    fields: [
      { name: 'title', label: t.title, required: true, value: o?.title },
      { name: 'photo', label: t.photo, type: 'file', hint: t.photoHint },
      { name: 'designer', label: t.designer, value: o?.designer },
      { name: 'manufacturer', label: t.manufacturer, value: o?.manufacturer },
      { name: 'year', label: t.year, type: 'number', min: 1800, max: 2100, value: o?.year },
      { name: 'pattern', label: t.pattern, value: o?.pattern },
      { name: 'height', label: t.heightCm, type: 'number', min: 0.1, value: o?.height },
      { name: 'country', label: t.origin, type: 'country', value: o?.country },
      sectionField(p?.section),
      { name: 'note', label: t.note, type: 'textarea', value: o?.note },
    ],
    onSubmit: async (v: Values, files) => {
      const own = { title: v.title, designer: v.designer, manufacturer: v.manufacturer, year: Number(v.year) || undefined, pattern: v.pattern, height: Number(v.height) || undefined, note: v.note, country: v.country || undefined, photo: files.photo ? await shrink(files.photo) : o?.photo };
      const before = c.pieces, sections = [...c.sections];
      const section = pickSection(v.section);
      const next: Piece = { id: p?.id ?? uid(), section, own };
      c.pieces = p ? before.map((x) => (x.id === p.id ? next : x)) : [...before, next];
      if (!(await save())) { c.pieces = before; c.sections = sections; return false; }
      render();
      reveal(section);
    },
  });
}

function sectionForm(s?: Section) {
  // one section per category, unless it carries a name of its own
  const free = categories.filter((x) => x.id === s?.category || !c.sections.some((y) => y.category === x.id));
  formDialog({
    title: s ? t.editSection : t.newSection, submit: t.save,
    fields: [
      { name: 'name', label: t.sectionName, value: s?.name, hint: t.sectionHint },
      { name: 'category', label: t.fromCategory, type: 'select', value: s?.category ?? '', options: [['', `– ${t.ownSection}`], ...free.map((x): [string, string] => [x.id, categoryPath(x.id)])] },
    ],
    onSubmit: async (v) => {
      if (!v.name && !v.category) { toast(t.sectionNeeds); return false; }
      const next = { name: v.name || undefined, category: v.category || undefined };
      const id = s ? Object.assign(s, next).id : addSection(c, next);
      await save();
      render();
      reveal(id);
    },
  });
}

$('#add-own').addEventListener('click', () => ownForm());
$('#add-catalog').addEventListener('click', () => formDialog({
  title: t.fromCatalog, submit: t.add,
  fields: [{ name: 'product', label: t.title, type: 'select', required: true, options: [['', ''], ...[...items].sort((a, b) => a.name.localeCompare(b.name, lang)).map((i): [string, string] => [i.id, `${i.name}, ${i.designer}`])] }, sectionField('', [['', t.byCategory]])],
  onSubmit: async (v) => {
    const section = v.section ? pickSection(v.section) : placeFor(c, items.find((i) => i.id === v.product)!);
    c.pieces.push({ id: uid(), section, productId: v.product });
    await save();
    render();
    reveal(section);
  },
}));
$('#first-section').addEventListener('click', () => sectionForm());
$('#sample').addEventListener('click', () => {
  c.pieces = items.map((i) => ({ id: uid(), section: placeFor(c, i), productId: i.id }));
  c.sections.sort((a, b) => categories.findIndex((x) => x.id === a.category) - categories.findIndex((x) => x.id === b.category));
  save();
  render();
});
$('#arrange').addEventListener('click', () => { arranging = !arranging; render(); });
$('#scale').addEventListener('click', () => { c.scale = !c.scale; save(); render(); });
$('#style').addEventListener('click', (e) => { const b = (e.target as Element).closest('button'); if (b) { c.style = b.value as Collection['style']; save(); render(); } });
$('#cols').addEventListener('click', (e) => { const b = (e.target as Element).closest('button'); if (b) { c.cols = Number(b.value); save(); render(); } });
$<HTMLSelectElement>('#sort').addEventListener('change', (e) => {
  const by = (e.target as HTMLSelectElement).value;
  if (by) {
    for (const s of c.sections) {
      const rows = inSection(s.id).map((p) => ({ id: p.id, v: view(p)! })).filter((x) => x.v);
      rows.sort((a, b) => (by === 'designer' ? a.v.sort.localeCompare(b.v.sort, lang) : by === 'year' ? (a.v.yearNo ?? 9999) - (b.v.yearNo ?? 9999) : (a.v.height ?? 0) - (b.v.height ?? 0)));
      reorder(s.id, rows.map((r) => r.id));
    }
    save();
    render();
  }
  (e.target as HTMLSelectElement).value = '';
});
render();
