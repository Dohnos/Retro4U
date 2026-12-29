import { adminUi } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { base, h, icon, lang, t, toast } from '../dom';
import type { Model } from './cutout.worker';
import { adjust, applyMask, bounds, canvas, copy, crop, ctx2d, encode, hasAlpha, mirror, modelInput, open, tilt, turn, withShadow, type ShadowKind } from './imaging';

const a = adminUi[lang];
type Tool = 'crop' | 'back' | 'shadow' | 'light';

let worker: Worker | undefined;
function findObject(model: Model, input: Float32Array, onProgress: (p: number) => void): Promise<Float32Array> {
  worker ??= new Worker(new URL('./cutout.worker.ts', import.meta.url), { type: 'module' });
  const w = worker;
  return new Promise((resolve, reject) => {
    w.onmessage = ({ data }) => { if (data.mask) resolve(data.mask); else if (data.error) reject(new Error(data.error)); else onProgress(data.progress); };
    w.onerror = (e) => { worker = undefined; reject(new Error(e.message)); };
    w.postMessage({ base, model, input }, [input.buffer]);
  });
}

/**
 * Full-screen photo editor. "round" is for portraits and logos: a square crop shown as a circle.
 * Resolves with the finished file, or undefined when cancelled.
 */
export async function editPhoto(source: Blob, round = false): Promise<Blob | undefined> {
  let work: HTMLCanvasElement;
  try { work = await open(source); } catch { toast(a.badImage); return; }
  let original = copy(work); // for the "bring back" brush, always aligned with work
  const undo: { work: HTMLCanvasElement; original: HTMLCanvasElement }[] = [];
  let cut = hasAlpha(work);
  let tool: Tool = 'crop';
  let mode: 'look' | 'erase' | 'restore' = 'look';
  let rect = { x: 0, y: 0, w: 1, h: 1 }; // crop box, 0–1
  let angle = 0, zoom = 1, brush = 5, busy = false;
  let shadow: ShadowKind = 'none', strength = 60;
  let backdrop = 'grid';
  const light = { bright: 0, contrast: 0, saturation: 0 };

  const view = h('canvas', { class: 'ed-canvas' });
  const cropBox = h('div', { class: `ed-crop${round ? ' circle' : ''}` }, ...['nw', 'ne', 'sw', 'se'].map((c) => h('i', { 'data-corner': c })));
  const sheet = h('div', { class: 'ed-sheet' }, view, cropBox);
  const stage = h('div', { class: 'ed-stage' }, sheet);
  const panel = h('div', { class: 'ed-panel' });
  const status = h('p', { class: 'ed-status', role: 'status', hidden: true });

  const remember = () => { undo.push({ work: copy(work), original: copy(original) }); if (undo.length > 8) undo.shift(); };
  const both = (f: (c: HTMLCanvasElement) => HTMLCanvasElement) => { work = f(work); original = f(original); };
  /** Makes the straighten slider permanent before a step that depends on positions. */
  const bake = () => { if (angle) { const k = angle; remember(); both((c) => tilt(c, k, cut)); angle = 0; } };
  const resetCrop = () => {
    const k = work.width / work.height;
    rect = !round ? { x: 0, y: 0, w: 1, h: 1 } : k > 1 ? { x: (1 - 1 / k) / 2, y: 0, w: 1 / k, h: 1 } : { x: 0, y: (1 - k) / 2, w: 1, h: k };
  };
  const full = () => rect.x < .002 && rect.y < .002 && rect.w > .996 && rect.h > .996;
  const cropNow = () => { if (full()) return; const r = { x: rect.x * work.width, y: rect.y * work.height, w: rect.w * work.width, h: rect.h * work.height }; both((c) => crop(c, r)); resetCrop(); };

  let preview: { of: HTMLCanvasElement; small: HTMLCanvasElement } | undefined;
  function paint() {
    if (preview?.of !== work || tool === 'back') {
      const k = Math.min(1, 1000 / Math.max(work.width, work.height));
      const small = canvas(work.width * k, work.height * k);
      ctx2d(small).drawImage(work, 0, 0, small.width, small.height);
      preview = { of: work, small };
    }
    let c = adjust(tilt(preview.small, angle, cut), light);
    if (cut && !round && tool !== 'crop' && tool !== 'back') c = withShadow(c, shadow, strength);
    view.width = c.width;
    view.height = c.height;
    const g = view.getContext('2d')!;
    if (tool === 'back' && mode === 'restore') { g.globalAlpha = .28; g.drawImage(original, 0, 0, view.width, view.height); g.globalAlpha = 1; }
    g.drawImage(c, 0, 0);
    view.dataset.flat = String(!cut);
    layout();
  }
  function layout() {
    const box = stage.getBoundingClientRect(), pad = 28;
    const k = Math.min((box.width - pad) / view.width, (box.height - pad) / view.height) * (tool === 'back' ? zoom : 1);
    sheet.style.width = `${view.width * k}px`;
    sheet.style.height = `${view.height * k}px`;
    cropBox.hidden = tool !== 'crop';
    Object.assign(cropBox.style, { left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%`, height: `${rect.h * 100}%` });
    stage.dataset.backdrop = round ? 'grid' : backdrop;
    stage.classList.toggle('painting', tool === 'back' && mode !== 'look');
  }

  /* Crop box */
  cropBox.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const corner = (e.target as HTMLElement).dataset.corner ?? '';
    const box = sheet.getBoundingClientRect(), from = { ...rect }, x0 = e.clientX, y0 = e.clientY, min = .06;
    cropBox.setPointerCapture(e.pointerId);
    const move = (m: PointerEvent) => {
      const dx = (m.clientX - x0) / box.width, dy = (m.clientY - y0) / box.height;
      const r = { ...from };
      if (!corner) {
        r.x = Math.min(1 - r.w, Math.max(0, from.x + dx));
        r.y = Math.min(1 - r.h, Math.max(0, from.y + dy));
      } else if (round) {
        const k = box.width / box.height, sx = corner.includes('w') ? -1 : 1, sy = corner.includes('n') ? -1 : 1;
        const right = sx > 0 ? 1 - from.x : from.x + from.w, down = sy > 0 ? 1 - from.y : from.y + from.h;
        r.w = Math.max(min, Math.min(from.w + Math.max(sx * dx, (sy * dy) / k), right, down / k));
        r.h = r.w * k;
        if (sx < 0) r.x = from.x + from.w - r.w;
        if (sy < 0) r.y = from.y + from.h - r.h;
      } else {
        const right = from.x + from.w, bottom = from.y + from.h;
        if (corner.includes('w')) { r.x = Math.min(right - min, Math.max(0, from.x + dx)); r.w = right - r.x; } else r.w = Math.max(min, Math.min(1 - from.x, from.w + dx));
        if (corner.includes('n')) { r.y = Math.min(bottom - min, Math.max(0, from.y + dy)); r.h = bottom - r.y; } else r.h = Math.max(min, Math.min(1 - from.y, from.h + dy));
      }
      rect = r;
      layout();
    };
    const up = () => { cropBox.removeEventListener('pointermove', move); cropBox.removeEventListener('pointerup', up); cropBox.removeEventListener('pointercancel', up); };
    cropBox.addEventListener('pointermove', move);
    cropBox.addEventListener('pointerup', up);
    cropBox.addEventListener('pointercancel', up);
  });

  /* Brush. One finger paints, two fingers move the photo. */
  const fingers = new Map<number, { x: number; y: number }>();
  let last: { x: number; y: number } | undefined;
  const dab = (x: number, y: number) => {
    const g = ctx2d(work), r = Math.max(work.width, work.height) * brush / 200;
    g.save();
    if (mode === 'erase') {
      const s = g.createRadialGradient(x, y, r * .7, x, y, r);
      s.addColorStop(0, '#000'); s.addColorStop(1, 'transparent');
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = s;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    } else {
      g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
      g.clearRect(x - r, y - r, r * 2, r * 2);
      g.drawImage(original, 0, 0);
    }
    g.restore();
  };
  const point = (e: PointerEvent) => { const b = view.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * work.width, y: (e.clientY - b.top) / b.height * work.height }; };
  let frame = 0;
  view.addEventListener('pointerdown', (e) => {
    if (tool !== 'back' || mode === 'look' || busy) return;
    e.preventDefault();
    view.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size > 1) { last = undefined; return; }
    remember();
    last = point(e);
    dab(last.x, last.y);
    cut = true;
    paint();
  });
  view.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    if (fingers.size > 1) { stage.scrollBy((f.x - e.clientX) / fingers.size, (f.y - e.clientY) / fingers.size); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); return; }
    if (!last) return;
    const p = point(e), step = Math.max(work.width, work.height) * brush / 800, n = Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / step);
    for (let i = 1; i <= n; i++) dab(last.x + (p.x - last.x) * i / n, last.y + (p.y - last.y) * i / n);
    last = p;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paint);
  });
  const lift = (e: PointerEvent) => { fingers.delete(e.pointerId); if (!fingers.size) last = undefined; };
  view.addEventListener('pointerup', lift);
  view.addEventListener('pointercancel', lift);

  async function removeBackground(model: Model) {
    if (busy) return;
    bake();
    busy = true;
    dialog.classList.add('busy');
    status.hidden = false;
    status.textContent = a.working;
    try {
      const mask = await findObject(model, modelInput(original), (p) => { status.textContent = p < 1 ? `${a.downloading} ${Math.round(p * 100)} %` : a.working; });
      const done = applyMask(original, mask);
      if (!done) toast(a.nothingFound);
      else { remember(); work = done; cut = true; if (shadow === 'none' && !round) shadow = 'contact'; }
    } catch (err) {
      console.error(err);
      toast(a.cutFail);
    } finally {
      busy = false;
      dialog.classList.remove('busy');
      status.hidden = true;
      draw();
    }
  }

  /* Tool panels */
  const act = (ic: IconName, label: string, run: () => void, extra = '') => h('button', { class: `btn small ghost ${extra}`, type: 'button', click: run }, icon(ic), label);
  const slider = (label: string, value: number, min: number, max: number, set: (v: number) => void, step = 1) => {
    const out = h('output', {}, String(value));
    return h('label', { class: 'ed-slider' }, h('span', {}, label, out), h('input', { type: 'range', min, max, step, value, input: (e) => { const v = Number((e.target as HTMLInputElement).value); out.textContent = String(v); set(v); paint(); } }));
  };
  const seg = <T extends string>(options: [T, string][], value: T, set: (v: T) => void) =>
    h('div', { class: 'seg', role: 'group' }, ...options.map(([v, l]) => h('button', { type: 'button', 'aria-pressed': String(v === value), click: () => { set(v); draw(); } }, l)));

  const panels: Record<Tool, () => (Node | string)[]> = {
    crop: () => [
      h('div', { class: 'btns' },
        h('button', { class: 'btn small', type: 'button', click: () => { bake(); remember(); cropNow(); draw(); } }, icon('crop'), a.cropApply),
        act('rotate', a.rotate, () => { bake(); remember(); both(turn); resetCrop(); draw(); }),
        act('flip', a.flip, () => { bake(); remember(); both(mirror); draw(); })),
      slider(a.straighten, angle, -15, 15, (v) => { angle = v; }, .5),
      h('p', { class: 'note' }, a.cropHint)],
    back: () => [
      h('div', { class: 'btns' },
        h('button', { class: 'btn small', type: 'button', click: () => removeBackground('silueta') }, icon('wand'), `${a.removeBg}: ${a.precise.toLowerCase()}`),
        act('wand', a.quick, () => removeBackground('u2netp'))),
      h('p', { class: 'note' }, `${a.precise}: ${a.preciseHint}. ${a.quick}: ${a.quickHint}.`),
      seg([['look', a.look], ['erase', a.erase], ['restore', a.restore]], mode, (v) => { bake(); mode = v; }),
      ...(mode === 'look' ? [] : [slider(a.brush, brush, 1, 20, (v) => { brush = v; }), h('p', { class: 'note' }, a.brushHint)]),
      slider(a.zoom, zoom, 1, 5, (v) => { zoom = v; }, .5)],
    shadow: () => (cut ? [
      seg<ShadowKind>([['none', a.shNone], ['contact', a.shContact], ['cast', a.shCast]], shadow, (v) => { shadow = v; }),
      ...(shadow === 'none' ? [] : [slider(a.strength, strength, 10, 100, (v) => { strength = v; }, 5)])] : [h('p', {}, a.shadowHint), act('wand', a.removeBg, () => { tool = 'back'; draw(); })]),
    light: () => [
      slider(a.bright, light.bright, -60, 60, (v) => { light.bright = v; }),
      slider(a.contrast, light.contrast, -50, 50, (v) => { light.contrast = v; }),
      slider(a.saturation, light.saturation, -100, 60, (v) => { light.saturation = v; }),
      h('button', { class: 'link', type: 'button', click: () => { Object.assign(light, { bright: 0, contrast: 0, saturation: 0 }); draw(); } }, a.reset)],
  };
  const tabs = h('div', { class: 'ed-tabs', role: 'tablist' });
  const undoButton = h('button', { class: 'round', type: 'button', 'aria-label': a.undo, title: a.undo, click: () => { const s = undo.pop(); if (!s) return; ({ work, original } = s); angle = 0; cut = hasAlpha(work); resetCrop(); draw(); } }, icon('undo'));
  const backdrops = h('div', { class: 'ed-back' });

  function draw() {
    const list: [Tool, IconName, string][] = [['crop', 'crop', a.tCrop], ['back', 'wand', a.tBack], ...(round ? [] : [['shadow', 'shadow', a.tShadow] as [Tool, IconName, string]]), ['light', 'sun', a.tLight]];
    tabs.replaceChildren(...list.map(([id, ic, label]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(id === tool), click: () => { if (id !== tool) { if (tool === 'crop') bake(); tool = id; draw(); } } }, h('span', { class: 'disc' }, icon(ic)), label)));
    backdrops.replaceChildren(...(round ? [] : [['grid', a.bgGrid], ['white', a.bgWhite], ['black', a.bgBlack]].map(([id, label]) => h('button', { type: 'button', class: `swatch ${id}`, 'aria-label': label, title: label, 'aria-pressed': String(id === backdrop), click: () => { backdrop = id; draw(); } }))));
    panel.replaceChildren(...panels[tool]());
    undoButton.disabled = !undo.length;
    paint();
  }

  let result: Blob | undefined;
  const finish = async () => {
    if (busy) return;
    if (tool === 'crop' || round) bake();
    cropNow();
    let c = adjust(tilt(work, angle, cut), light);
    if (round) {
      const s = canvas(Math.min(640, c.width), Math.min(640, c.width)), g = ctx2d(s);
      g.fillStyle = '#fff';
      g.fillRect(0, 0, s.width, s.height);
      g.imageSmoothingQuality = 'high';
      g.drawImage(c, 0, 0, s.width, s.height);
      c = s;
    } else if (cut) {
      c = withShadow(c, shadow, strength);
      const b = bounds(c, 3); // the piece has to touch the bottom edge to stand on the shelf
      if (b) c = crop(c, b);
    }
    result = await encode(c);
    dialog.close();
  };
  const dialog = h('dialog', { class: 'editor', 'aria-label': a.editor },
    h('header', {}, h('button', { class: 'round', type: 'button', 'aria-label': t.close, click: () => dialog.close() }, icon('close')), undoButton, backdrops, h('button', { class: 'btn small', type: 'button', click: finish }, icon('check'), a.apply)),
    stage, status, h('div', { class: 'ed-tools' }, panel, tabs));
  const onResize = () => layout();
  addEventListener('resize', onResize);
  document.body.append(dialog);
  dialog.showModal();
  resetCrop();
  draw();
  return new Promise((resolve) => dialog.addEventListener('close', () => { removeEventListener('resize', onResize); dialog.remove(); resolve(result); }));
}
