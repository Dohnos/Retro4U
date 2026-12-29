/** Pixel work of the photo editor. No DOM apart from canvases, so it can be tested on its own. */
export const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const ctx2d = (c: HTMLCanvasElement) => c.getContext('2d', { willReadFrequently: true })!;
export const copy = (src: HTMLCanvasElement) => { const c = canvas(src.width, src.height); ctx2d(c).drawImage(src, 0, 0); return c; };
export const pixels = (c: HTMLCanvasElement) => ctx2d(c).getImageData(0, 0, c.width, c.height);

export async function open(source: Blob, max = 1600): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(source, { imageOrientation: 'from-image' });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = canvas(bmp.width * k, bmp.height * k);
  const g = ctx2d(c);
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c;
}

export function hasAlpha(c: HTMLCanvasElement) {
  const { data } = pixels(c);
  for (let i = 3; i < data.length; i += 4) if (data[i] < 250) return true;
  return false;
}

/** Smallest box around everything visible. */
export function bounds(c: HTMLCanvasElement, min = 10) {
  const { data, width: w, height: h } = pixels(c);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > min) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? undefined : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

export function crop(c: HTMLCanvasElement, r: { x: number; y: number; w: number; h: number }) {
  const out = canvas(r.w, r.h);
  ctx2d(out).drawImage(c, r.x, r.y, r.w, r.h, 0, 0, out.width, out.height);
  return out;
}

export function turn(c: HTMLCanvasElement) {
  const out = canvas(c.height, c.width);
  const g = ctx2d(out);
  g.translate(out.width, 0);
  g.rotate(Math.PI / 2);
  g.drawImage(c, 0, 0);
  return out;
}
export function mirror(c: HTMLCanvasElement) {
  const out = canvas(c.width, c.height);
  const g = ctx2d(out);
  g.translate(out.width, 0);
  g.scale(-1, 1);
  g.drawImage(c, 0, 0);
  return out;
}
/** Small rotation. A photo with a background is enlarged so that no empty corners appear. */
export function tilt(c: HTMLCanvasElement, degrees: number, cutout: boolean) {
  if (!degrees) return c;
  const a = Math.abs(degrees) * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a), { width: w, height: h } = c;
  const out = cutout ? canvas(w * cos + h * sin, w * sin + h * cos) : canvas(w, h);
  const k = cutout ? 1 : Math.max(cos + (h / w) * sin, cos + (w / h) * sin);
  const g = ctx2d(out);
  g.translate(out.width / 2, out.height / 2);
  g.rotate(degrees * Math.PI / 180);
  g.scale(k, k);
  g.drawImage(c, -w / 2, -h / 2);
  return out;
}

export interface Light { bright: number; contrast: number; saturation: number }
export function adjust(c: HTMLCanvasElement, { bright, contrast, saturation }: Light) {
  if (!bright && !contrast && !saturation) return c;
  const img = pixels(c), d = img.data;
  const gain = 2 ** (bright / 100), k = 1 + contrast / 100, s = 1 + saturation / 100;
  const lut = new Float32Array(256).map((_, i) => ((i / 255) ** (1 / gain) * 255 - 128) * k + 128);
  for (let i = 0; i < d.length; i += 4) {
    const r = lut[d[i]], g = lut[d[i + 1]], b = lut[d[i + 2]], y = .299 * r + .587 * g + .114 * b;
    d[i] = y + (r - y) * s; d[i + 1] = y + (g - y) * s; d[i + 2] = y + (b - y) * s;
  }
  const out = canvas(c.width, c.height);
  ctx2d(out).putImageData(img, 0, 0);
  return out;
}

/** Mean over a (2r+1)² window, in linear time. */
export function box(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  for (let y = 0; y < h; y++) {
    let sum = 0, n = 0;
    for (let x = -r; x < w; x++) {
      if (x + r < w) { sum += src[y * w + x + r]; n++; }
      if (x - r - 1 >= 0) { sum -= src[y * w + x - r - 1]; n--; }
      if (x >= 0) tmp[y * w + x] = sum / n;
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0, n = 0;
    for (let y = -r; y < h; y++) {
      if (y + r < h) { sum += tmp[(y + r) * w + x]; n++; }
      if (y - r - 1 >= 0) { sum -= tmp[(y - r - 1) * w + x]; n--; }
      if (y >= 0) out[y * w + x] = sum / n;
    }
  }
  return out;
}

export type ShadowKind = 'none' | 'contact' | 'cast';
/** Draws a shadow under a cut-out. It is made from the shape itself: legs get their own small shadows. */
export function withShadow(c: HTMLCanvasElement, kind: ShadowKind, strength: number) {
  const b = kind === 'none' || !strength ? undefined : bounds(c, 60);
  if (!b) return c;
  const k = Math.min(1, 500 / Math.max(b.w, b.h));
  const sw = Math.max(1, Math.round(b.w * k)), sh = Math.max(1, Math.round(b.h * k));
  const small = canvas(sw, sh);
  ctx2d(small).drawImage(c, b.x, b.y, b.w, b.h, 0, 0, sw, sh);
  const a = pixels(small).data;
  const side = kind === 'cast' ? Math.round(sh * .34) : Math.round(sw * .12);
  const below = Math.max(4, Math.round(sh * .075));
  const above = kind === 'cast' ? Math.round(sh * .24) : below;
  const W = sw + side * 2, H = above + below;
  let field: Float32Array = new Float32Array(W * H);
  const touch = new Float32Array(sw), any = new Float32Array(sw);
  for (let x = 0; x < sw; x++) for (let y = sh - 1; y >= 0; y--) if (a[(y * sw + x) * 4 + 3] > 128) { any[x] = Math.max(.15, 1 - (sh - 1 - y) / (sh * .45)); touch[x] = Math.max(0, 1 - (sh - 1 - y) / (sh * .1)); break; }
  const line = (v: Float32Array, r: number) => { const f = new Float32Array(W); f.set(v, side); return box(box(f, W, 1, r), W, 1, r); };
  const near = line(touch, Math.max(1, Math.round(sw * .012))), wide = line(any, Math.max(2, Math.round(sw * .05)));
  const s1 = Math.max(1, sh * .009), s2 = Math.max(2, sh * .024);
  for (let y = 0; y < H; y++) {
    const dy = y - above + 1;
    const g1 = Math.exp(-(dy * dy) / (2 * s1 * s1)), g2 = Math.exp(-(dy * dy) / (2 * s2 * s2));
    for (let x = 0; x < W; x++) field[y * W + x] = Math.min(1, near[x] * g1 * .75 + wide[x] * g2 * (kind === 'cast' ? .3 : .42));
  }
  if (kind === 'cast') {
    // the silhouette laid on the floor, leaning to the right and fading out
    let cast: Float32Array = new Float32Array(W * H);
    for (let y = 0; y < above; y++) {
      const up = (above - y) / above;
      const sy = Math.round((1 - up) * (sh - 1));
      for (let x = 0; x < W; x++) {
        const sx = Math.round(x - side - up * side * .95);
        if (sx >= 0 && sx < sw) cast[y * W + x] = (a[(sy * sw + sx) * 4 + 3] / 255) * (1 - up * .75) * .5;
      }
    }
    const r = Math.max(1, Math.round(sh * .012));
    cast = box(box(cast, W, H, r), W, H, r);
    field = field.map((v, i) => 1 - (1 - v) * (1 - cast[i]));
  }
  const shade = canvas(W, H), g = ctx2d(shade), img = g.createImageData(W, H);
  field.forEach((v, i) => { img.data[i * 4 + 3] = Math.round(v * 255 * strength / 100); });
  g.putImageData(img, 0, 0);
  const pad = Math.round(side / k), foot = Math.round(below / k);
  const out = canvas(b.w + pad * 2, b.h + foot), o = ctx2d(out);
  o.imageSmoothingQuality = 'high';
  o.drawImage(shade, 0, b.h - above / k, out.width, H / k);
  o.drawImage(c, b.x, b.y, b.w, b.h, pad, 0, b.w, b.h);
  return out;
}

/* Background removal: model input, and turning its rough mask into clean edges */
export function modelInput(c: HTMLCanvasElement) {
  const s = canvas(320, 320), g = ctx2d(s);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 320, 320);
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0, 0, 320, 320);
  const d = pixels(s).data, out = new Float32Array(3 * 320 * 320), n = 320 * 320;
  let max = 1;
  for (let i = 0; i < d.length; i += 4) max = Math.max(max, d[i], d[i + 1], d[i + 2]);
  const mean = [.485, .456, .406], std = [.229, .224, .225];
  for (let i = 0; i < n; i++) for (let ch = 0; ch < 3; ch++) out[ch * n + i] = (d[i * 4 + ch] / max - mean[ch]) / std[ch];
  return out;
}

export function applyMask(c: HTMLCanvasElement, mask: Float32Array): HTMLCanvasElement | undefined {
  let lo = Infinity, hi = -Infinity;
  for (const v of mask) { if (v < lo) lo = v; if (v > hi) hi = v; }
  if (hi - lo < .2) return;
  const small = canvas(320, 320), sg = ctx2d(small), sm = sg.createImageData(320, 320);
  mask.forEach((v, i) => { sm.data[i * 4 + 3] = 255 * (v - lo) / (hi - lo); });
  sg.putImageData(sm, 0, 0);
  const { width: w, height: h } = c, big = canvas(w, h), bg = ctx2d(big);
  bg.imageSmoothingQuality = 'high';
  bg.drawImage(small, 0, 0, w, h);
  const rough = pixels(big).data, img = pixels(c), d = img.data, n = w * h;

  // Guided filter: the mask edge moves to the nearest edge in the photo
  const p = new Float32Array(n), I = new Float32Array(n), II = new Float32Array(n), Ip = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    p[i] = rough[i * 4 + 3] / 255;
    I[i] = (.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) / 255;
    II[i] = I[i] * I[i]; Ip[i] = I[i] * p[i];
  }
  const r = Math.max(2, Math.round(Math.max(w, h) / 320 * 2));
  const mI = box(I, w, h, r), mp = box(p, w, h, r), mII = box(II, w, h, r), mIp = box(Ip, w, h, r);
  const A = new Float32Array(n), B = new Float32Array(n);
  for (let i = 0; i < n; i++) { A[i] = (mIp[i] - mI[i] * mp[i]) / (mII[i] - mI[i] * mI[i] + 4e-4); B[i] = mp[i] - A[i] * mI[i]; }
  const mA = box(A, w, h, r), mB = box(B, w, h, r);
  const alpha = new Float32Array(n), solid = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const q = Math.max(0, Math.min(1, (mA[i] * I[i] + mB[i] - .3) / .5));
    alpha[i] = q * q * (3 - 2 * q) * (d[i * 4 + 3] / 255);
    solid[i] = alpha[i] > .97 ? 1 : 0;
  }
  // Edge pixels carry the old background colour. Take the colour from inside the object instead.
  const rr = Math.max(2, Math.round(r * .8)), weight = box(solid, w, h, rr);
  for (let ch = 0; ch < 3; ch++) {
    const v = new Float32Array(n);
    for (let i = 0; i < n; i++) v[i] = solid[i] * d[i * 4 + ch];
    const m = box(v, w, h, rr);
    for (let i = 0; i < n; i++) if (alpha[i] > 0 && !solid[i] && weight[i] > .02) d[i * 4 + ch] = d[i * 4 + ch] * alpha[i] + (m[i] / weight[i]) * (1 - alpha[i]);
  }
  for (let i = 0; i < n; i++) d[i * 4 + 3] = Math.round(alpha[i] * 255);
  const out = canvas(w, h);
  ctx2d(out).putImageData(img, 0, 0);
  return bounds(out, 128) ? out : undefined;
}

/** WebP for cut-outs (PNG in Safari, which cannot write WebP), JPEG for photos with a background. */
export async function encode(c: HTMLCanvasElement): Promise<Blob> {
  const blob = (type: string, q: number) => new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), type, q));
  return hasAlpha(c) ? blob('image/webp', .9) : blob('image/jpeg', .9);
}
