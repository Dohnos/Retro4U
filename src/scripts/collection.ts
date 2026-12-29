import { requireAccount } from './auth';
import { $, catalog, formDialog, h, icon, lang, t, toast, type Values } from './dom';
import { pieceBody, pieceView, sectionName, type PieceView } from './pieces';
import { shareUrl } from './share';
import { store, uid, type Collection, type Piece } from './store';

const items = await catalog();
const c: Collection = await store.collection();
let current = sessionStorage.getItem('retro4u:section') ?? c.sections[0].id;
let arranging = false;
const shelf = $('#shelf');

const inSection = () => c.pieces.filter((p) => p.section === current);
const section = () => c.sections.find((s) => s.id === current)!;

const view = (p: Piece) => pieceView(p, items);

async function save() {
  try {
    await store.saveCollection(c);
    return true;
  } catch {
    toast(t.storageFull);
    return false;
  }
}

/** Puts the pieces of the open section into the given order; other sections stay put. */
function reorder(ids: string[]) {
  const own = ids.map((id) => c.pieces.find((p) => p.id === id)!);
  c.pieces = [...c.pieces.filter((p) => p.section !== current), ...own];
}

function pieceEl(p: Piece, v: PieceView, max: number) {
  const body = pieceBody(v, max);
  const li = h('li', { class: 'piece', 'data-id': p.id }, arranging ? h('div', {}, ...body) : h('button', { type: 'button', click: () => openViewer(p.id) }, ...body));
  if (arranging) {
    const move = (by: number, name: 'left' | 'right') => h('button', {
      class: 'round', type: 'button', 'aria-label': `${by < 0 ? t.moveLeft : t.moveRight}: ${v.title}`,
      click: () => {
        const ids = inSection().map((x) => x.id);
        const at = ids.indexOf(p.id);
        if (at + by < 0 || at + by >= ids.length) return;
        [ids[at], ids[at + by]] = [ids[at + by], ids[at]];
        reorder(ids);
        save();
        render();
        shelf.querySelector<HTMLElement>(`[data-id="${p.id}"] .round:nth-child(${by < 0 ? 1 : 2})`)?.focus();
      },
    }, icon(name));
    li.append(h('div', { class: 'piece-tools' }, move(-1, 'left'), move(1, 'right'),
      ...(p.own ? [h('button', { class: 'round', type: 'button', 'aria-label': `${t.edit}: ${v.title}`, click: () => ownForm(p) }, icon('edit'))] : []),
      h('button', { class: 'round', type: 'button', 'aria-label': `${t.remove}: ${v.title}`, click: () => { c.pieces = c.pieces.filter((x) => x !== p); save(); render(); } }, icon('trash'))));
  }
  return li;
}

function render() {
  if (!c.sections.some((s) => s.id === current)) current = c.sections[0].id;
  sessionStorage.setItem('retro4u:section', current);
  $('#sections').replaceChildren(
    ...c.sections.map((s) => h('button', { class: 'pill', type: 'button', 'aria-pressed': String(s.id === current), click: () => { current = s.id; render(); } },
      sectionName(s), h('small', {}, String(c.pieces.filter((p) => p.section === s.id).length)))),
    h('button', { class: 'pill', type: 'button', click: () => nameForm() }, icon('plus'), t.newSection));

  const pieces = inSection().map((p) => ({ p, v: view(p) })).filter((x): x is { p: Piece; v: PieceView } => !!x.v);
  const max = Math.max(1, ...pieces.map((x) => x.v.height ?? 0));
  shelf.replaceChildren(...pieces.map((x) => pieceEl(x.p, x.v, max)));
  shelf.hidden = !pieces.length;
  shelf.dataset.style = c.style;
  shelf.classList.toggle('scaled', c.scale);
  shelf.classList.toggle('dense', (c.cols ?? 0) >= 6);
  shelf.classList.toggle('arranging', arranging);
  if (c.cols) shelf.style.setProperty('--cols', String(c.cols));
  $('#empty').hidden = pieces.length > 0;
  $('#sample').hidden = c.pieces.length > 0;
  $('#hint').hidden = !arranging;
  $('#delete').hidden = c.sections.length < 2;
  $('#arrange').setAttribute('aria-pressed', String(arranging));
  $('#arrange span').textContent = arranging ? t.done : t.arrange;
  $('#arrange').classList.toggle('ghost', !arranging);
  $('#scale').setAttribute('aria-pressed', String(c.scale));
  const cols = c.cols ?? Number(getComputedStyle(shelf).getPropertyValue('--cols'));
  $('#style').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.value === c.style)));
  $('#cols').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.value) === cols)));

  const open = c.visibility === 'public';
  $('#visibility').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.value === 'public') === open)));
  $('#visibility-note').textContent = open ? `${t.publicText}${c.pieces.some((p) => p.own?.photo) ? ` ${t.ownPhotosNote}` : ''}` : t.privateText;
  $('#share-tools').hidden = !open;
  $('#collection-title').textContent = c.title ?? '';
}

/** The collection leaves this browser only after this dialog. */
async function publish() {
  if (!(await requireAccount())) return;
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
  return me && shareUrl(me, c);
};
$('#share').addEventListener('click', async () => {
  const url = await currentLink();
  if (!url) return;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) return void navigator.share({ title: c.title, url }).catch(() => {});
  try { await navigator.clipboard.writeText(url); toast(t.linkCopied); } catch { prompt(t.copyLink, url); }
});
$('#preview').addEventListener('click', async () => { const url = await currentLink(); if (url) location.href = url; });

/* Drag to reorder, for mouse and touch */
shelf.addEventListener('pointerdown', (e) => {
  const el = (e.target as Element).closest<HTMLElement>('.piece');
  if (!arranging || !el || e.button !== 0 || (e.target as Element).closest('.piece-tools')) return;
  e.preventDefault();
  shelf.setPointerCapture(e.pointerId);
  el.classList.add('drag');
  const onMove = (m: PointerEvent) => {
    const over = document.elementsFromPoint(m.clientX, m.clientY).map((x) => x.closest<HTMLElement>('.piece')).find((x) => x && x !== el);
    if (!over) return;
    const r = over.getBoundingClientRect();
    const after = el.compareDocumentPosition(over) & Node.DOCUMENT_POSITION_FOLLOWING;
    // swap only past the middle, so that pieces do not flicker back and forth
    const sameRow = Math.abs(r.top - el.getBoundingClientRect().top) < 5;
    if (sameRow && (after ? m.clientX < r.left + r.width / 2 : m.clientX > r.left + r.width / 2)) return;
    if (after) over.after(el); else over.before(el);
  };
  const onUp = () => {
    shelf.removeEventListener('pointermove', onMove);
    shelf.removeEventListener('pointerup', onUp);
    shelf.removeEventListener('pointercancel', onUp);
    reorder([...shelf.querySelectorAll<HTMLElement>('.piece')].map((x) => x.dataset.id!));
    save();
    render();
  };
  shelf.addEventListener('pointermove', onMove);
  shelf.addEventListener('pointerup', onUp);
  shelf.addEventListener('pointercancel', onUp);
});

function openViewer(id: string) {
  const ids = inSection().map((p) => p.id);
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

const sectionField = (value = current) => ({ name: 'section', label: t.section, type: 'select' as const, value, options: c.sections.map((s): [string, string] => [s.id, sectionName(s)]) });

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
      sectionField(p?.section),
      { name: 'note', label: t.note, type: 'textarea', value: o?.note },
    ],
    onSubmit: async (v: Values, files) => {
      const own = { title: v.title, designer: v.designer, manufacturer: v.manufacturer, year: Number(v.year) || undefined, pattern: v.pattern, height: Number(v.height) || undefined, note: v.note, photo: files.photo ? await shrink(files.photo) : o?.photo };
      const before = c.pieces;
      const next: Piece = { id: p?.id ?? uid(), section: v.section, own };
      c.pieces = p ? before.map((x) => (x.id === p.id ? next : x)) : [...before, next];
      if (!(await save())) { c.pieces = before; return false; }
      current = v.section;
      render();
    },
  });
}

function nameForm(rename = false) {
  formDialog({
    title: rename ? t.renameSection : t.newSection, submit: t.save,
    fields: [{ name: 'name', label: t.sectionName, required: true, value: rename ? sectionName(section()) : undefined }],
    onSubmit: async (v) => {
      if (rename) section().name = v.name;
      else { current = uid(); c.sections.push({ id: current, name: v.name }); }
      await save();
      render();
    },
  });
}

$('#add-own').addEventListener('click', () => ownForm());
$('#add-catalog').addEventListener('click', () => formDialog({
  title: t.fromCatalog, submit: t.add,
  fields: [{ name: 'product', label: t.title, type: 'select', required: true, options: [['', ''], ...[...items].sort((a, b) => a.name.localeCompare(b.name, lang)).map((i): [string, string] => [i.id, `${i.name}, ${i.designer}`])] }, sectionField()],
  onSubmit: async (v) => {
    c.pieces.push({ id: uid(), section: v.section, productId: v.product });
    current = v.section;
    await save();
    render();
  },
}));
$('#sample').addEventListener('click', () => {
  const known = (id: string) => (c.sections.some((s) => s.id === id) ? id : c.sections[0].id);
  c.pieces = items.map((i) => ({ id: uid(), section: known(i.section), productId: i.id }));
  current = known('glass');
  save();
  render();
});
$('#rename').addEventListener('click', () => nameForm(true));
$('#delete').addEventListener('click', () => {
  if (inSection().length && !confirm(t.deleteSectionAsk)) return;
  c.pieces = c.pieces.filter((p) => p.section !== current);
  c.sections = c.sections.filter((s) => s.id !== current);
  save();
  render();
});
$('#arrange').addEventListener('click', () => { arranging = !arranging; render(); });
$('#scale').addEventListener('click', () => { c.scale = !c.scale; save(); render(); });
$('#style').addEventListener('click', (e) => { const b = (e.target as Element).closest('button'); if (b) { c.style = b.value as Collection['style']; save(); render(); } });
$('#cols').addEventListener('click', (e) => { const b = (e.target as Element).closest('button'); if (b) { c.cols = Number(b.value); save(); render(); } });
$<HTMLSelectElement>('#sort').addEventListener('change', (e) => {
  const by = (e.target as HTMLSelectElement).value;
  const rows = inSection().map((p) => ({ id: p.id, v: view(p)! })).filter((x) => x.v);
  rows.sort((a, b) => (by === 'designer' ? a.v.sort.localeCompare(b.v.sort, lang) : by === 'year' ? (a.v.yearNo ?? 9999) - (b.v.yearNo ?? 9999) : (a.v.height ?? 0) - (b.v.height ?? 0)));
  if (by) { reorder(rows.map((r) => r.id)); save(); render(); }
  (e.target as HTMLSelectElement).value = '';
});
render();
