// Makes every brand file from one source: node brand/src/build.mjs (needs Playwright with Chromium).
// Change the sentence, photos or colours here and run it again.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { manual } from './manual.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const logo = JSON.parse(readFileSync('src/lib/logo.json', 'utf8'));
const INK = '#0a0a0a';
export const slogan = {
  cs: 'Kupujte, prodávejte, sbírejte evropské retro a&nbsp;veďte si svou sbírku.',
  en: 'Buy, sell and collect European retro, and keep track of your collection.',
};
const data = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const chair = data('src/assets/products/halabala-h269/1.webp', 'image/webp');
const sideboard = data('src/assets/products/jiroutek-u452/1.webp', 'image/webp');

const drawing = data('brand/src/quote.webp', 'image/webp');
/** Quote about human work, the same as on the home page. */
const quote = {
  cs: ['Navrhli lidé. Dávno před\u00a0AI.', 'Čím víc toho vytvoří AI, tím větší cenu má to, co\u00a0vytvořil člověk.'],
  en: ['Designed by people. Long before\u00a0AI.', 'The more AI creates, the\u00a0more human work is\u00a0worth.'],
};

const wordmark = (ink, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${logo.width} ${logo.height}" ${attrs}><path fill="${ink}" d="${logo.wordmark}"/></svg>`;
const symbol = (ink, attrs = '', d = logo.symbol) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" ${attrs}><path fill="${ink}" d="${d}"/></svg>`;
/** Full square for places that cut the corners themselves. k = size of the 4U. */
const square = (k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="${INK}" d="M0 0h100v100H0z"/><path fill="#fff" transform="translate(50 50) scale(${k}) translate(-50 -50)" d="${logo.line}"/></svg>`;

/** For icons that cannot follow the dark mode: the line is white inside the circle, not cut out. */
const plate = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><clipPath id="p"><circle cx="50" cy="50" r="50"/></clipPath><g clip-path="url(#p)"><path fill="${INK}" d="M0 0h100v100H0z"/><path fill="#fff" d="${d}"/></g></svg>`;

const face = (family, file, range) => `@font-face{font-family:${family};font-weight:200 900;src:url(${data(`node_modules/@fontsource-variable/${file}`, 'font/woff2')});unicode-range:${range}}`;
const latin = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215';
const ext = 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F';
const fonts = [['Unbounded', 'unbounded/files/unbounded'], ['Instrument', 'instrument-sans/files/instrument-sans']]
  .flatMap(([f, p]) => [face(f, `${p}-latin-wght-normal.woff2`, latin), face(f, `${p}-latin-ext-wght-normal.woff2`, ext)]).join('');
const base = `${fonts}*{box-sizing:border-box;margin:0}body{color:${INK};font-family:Instrument}
h1,h2{font-family:Unbounded;font-weight:400;letter-spacing:-.035em;line-height:1.16;text-wrap:balance}svg,img{display:block}
.b{position:relative;overflow:hidden;background:#fff}.b>*{position:absolute}.disc{border-radius:50%}
.shelf{left:0;right:0;bottom:0;background:linear-gradient(#e2e2e5,#f1f1f3 70%,#c9c9cd 70%,#dcdcdf)}
.dark{background:${INK};color:#fff}.dark .shelf{background:linear-gradient(#242427,#38383c 70%,#050505 70%,#151517)}`;

/** Texts for profiles. Limits: Facebook 101 characters, Instagram 150, Pinterest 500. */
export const bio = {
  cs: { facebook: 'Kupujte, prodávejte, sbírejte evropské retro a veďte si svou sbírku.', instagram: 'Kupujte, prodávejte, sbírejte evropské retro a veďte si svou sbírku. Design 1920–1989 s autory a výrobci.', pinterest: 'Kupujte, prodávejte, sbírejte evropské retro a veďte si svou sbírku. Katalog designu z let 1920–1989: křesla, svítidla, sklo a keramika s autory a výrobci.' },
  en: { facebook: 'Buy, sell and collect European retro, and keep track of your collection.', instagram: 'Buy, sell and collect European retro, and keep track of your collection. Design 1920–1989 with its makers.', pinterest: 'Buy, sell and collect European retro, and keep track of your collection. A catalogue of design from 1920 to 1989: chairs, lamps, glass and ceramics with their designers and makers.' },
};
for (const l of ['cs', 'en']) for (const [net, max] of [['facebook', 101], ['instagram', 150], ['pinterest', 500]]) if (bio[l][net].length > max) throw new Error(`Bio too long: ${net} ${l}`);

/** Left edge x, bottom y and width of a photo standing on the shelf. */
const piece = (src, x, bottom, w) => `<img src="${src}" style="left:${x}px;bottom:${bottom}px;width:${w}px">`;
const disc = (x, bottom, d, color) => `<i class="disc" style="left:${x}px;bottom:${bottom}px;width:${d}px;height:${d}px;background:${color}"></i>`;
const banners = {};
for (const l of ['cs', 'en']) {
  // Phones cut the sides: everything important stays in the middle 1120 px (291–1411)
  banners[`facebook-cover-${l}`] = [1702, 630, `<div class="b" style="width:1702px;height:630px"><i class="shelf" style="height:118px"></i>
    <div style="left:340px;top:92px;width:560px">${wordmark(INK, 'height="92"')}<h2 style="font-size:37px;margin-top:38px">${slogan[l]}</h2></div>
    ${disc(940, 74, 410, '#e6e6e9')}${piece(chair, 912, 62, 464)}${piece(sideboard, 1430, 66, 420)}</div>`];
  // The profile picture can cover the middle of the bottom edge
  banners[`pinterest-cover-${l}`] = [1600, 900, `<div class="b dark" style="width:1600px;height:900px"><i class="shelf" style="height:150px"></i>
    <div style="left:110px;top:150px;width:660px">${wordmark('#fff', 'height="122"')}<h2 style="font-size:43px;margin-top:52px">${slogan[l]}</h2></div>
    ${disc(850, 92, 650, '#fff')}${piece(chair, 830, 78, 690)}</div>`];
}
// Quote with the drawing: a post for Instagram and Facebook, a taller one for Pinterest
const quotes = {};
for (const l of ['cs', 'en']) for (const [net, w, h, top] of [['instagram', 1080, 1350, 74], ['pinterest', 1000, 1500, 96]]) {
  quotes[`quote-${net}-${l}`] = [w, h, `<div class="b" style="width:${w}px;height:${h}px;background:url(${drawing}) 50% 100%/cover">
    <div style="left:80px;top:${top}px">${wordmark(INK, 'height="58"')}</div>
    <h1 style="left:80px;top:${top + 128}px;width:${w - 150}px;font-size:${net === 'pinterest' ? 66 : 70}px">${quote[l][0]}</h1>
    <p style="left:80px;top:${top + 320}px;width:${w - 320}px;font-size:37px;line-height:1.36;text-wrap:balance">${quote[l][1]}</p></div>`];
}

// One picture across three posts. The profile shows 3:4, so 34 px at the sides of each post are hidden there.
const panorama = `<div class="b" style="width:3240px;height:1350px"><i class="shelf" style="height:270px"></i>
  ${disc(120, 178, 840, '#e6e6e9')}${piece(chair, 90, 150, 900)}
  <div style="left:1200px;bottom:178px">${symbol(INK, 'width="840"')}</div>
  ${disc(2280, 178, 840, '#e6e6e9')}${piece(sideboard, 2250, 158, 900)}</div>`;

// Preview of a link to the website, no language
const share = `<div class="b" style="width:1200px;height:630px"><i class="shelf" style="height:120px"></i><div style="left:80px;top:64px">${wordmark(INK, 'height="104"')}</div>
  ${disc(130, 74, 370, '#e6e6e9')}${piece(chair, 105, 62, 420)}${disc(690, 74, 370, '#e6e6e9')}${piece(sideboard, 652, 66, 446)}</div>`;

for (const d of ['logo', 'social']) mkdirSync(`brand/${d}`, { recursive: true });
const browser = await chromium.launch();
async function shoot(html, width, height, file, { transparent = false, clip, type } = {}) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>${base}body>svg{width:${width}px;height:${height}px}</style>${html}`);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ omitBackground: transparent, clip, ...(type && { type, quality: 93 }) });
  await page.close();
  if (file) writeFileSync(file, png);
  return png;
}

/* Logo */
const versions = { black: INK, white: '#fff' };
await Promise.all(Object.entries(versions).flatMap(([name, ink]) => {
  writeFileSync(`brand/logo/logo-${name}.svg`, wordmark(ink));
  writeFileSync(`brand/logo/symbol-${name}.svg`, symbol(ink));
  return [shoot(wordmark(ink), 2400, Math.round(2400 * logo.height / logo.width), `brand/logo/logo-${name}.png`, { transparent: true }),
    shoot(symbol(ink), 1200, 1200, `brand/logo/symbol-${name}.png`, { transparent: true })];
}));

/* Website icons */
writeFileSync('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><style>path{fill:${INK}}@media(prefers-color-scheme:dark){path{fill:#fff}}</style><path d="${logo.tiny}"/></svg>\n`);
const tiny = await Promise.all([16, 32, 48].map((n) => shoot(plate(logo.lineTiny), n, n, undefined, { transparent: true })));
const head = Buffer.alloc(6 + 16 * tiny.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(tiny.length, 4);
tiny.forEach((png, i) => {
  const at = 6 + 16 * i, n = [16, 32, 48][i];
  head.writeUInt8(n, at); head.writeUInt8(n, at + 1); head.writeUInt16LE(1, at + 4); head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(png.length, at + 8);
  head.writeUInt32LE(head.length + tiny.slice(0, i).reduce((s, x) => s + x.length, 0), at + 12);
});
writeFileSync('public/favicon.ico', Buffer.concat([head, ...tiny]));
await Promise.all([
  shoot(square(1), 180, 180, 'public/apple-touch-icon.png'),
  ...[192, 512].map((n) => shoot(plate(logo.line), n, n, `public/icon-${n}.png`, { transparent: true })),
  shoot(square(.8), 512, 512, 'public/icon-maskable-512.png'),
  shoot(share, 1200, 630, 'public/share.png'),
]);

/* Social networks */
const shots = Object.fromEntries(await Promise.all([
  shoot(square(.9), 1080, 1080, 'brand/social/profile.png').then((p) => ['profile', p]),
  ...Object.entries(banners).map(async ([name, [w, h, html]]) => [name, await shoot(html, w, h, `brand/social/${name}.png`)]),
  ...[1, 2, 3].map(async (n) => [`ig${n}`, await shoot(panorama, 3240, 1350, `brand/social/instagram-${n}.png`, { clip: { x: (n - 1) * 1080, y: 0, width: 1080, height: 1350 } })]),
]));

await Promise.all(Object.entries(quotes).map(([name, [w, h, html]]) => shoot(html, w, h, `brand/social/${name}.jpg`, { type: 'jpeg' })));

/* Manual */
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const img = (name) => `data:image/png;base64,${shots[name].toString('base64')}`;
await page.setContent(manual({ base, wordmark, symbol, logo, chair, sideboard, slogan, bio, img, INK }));
await page.evaluate(() => document.fonts.ready);
// Czech one-letter words must not end a line
await page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/(^|[\s\u00a0(])([ksvzouaiKSVZOUAI])\s/g, '$1$2\u00a0'); });
const over = await page.evaluate(() => [...document.querySelectorAll('section')].map((s, i) => [i + 1, s.scrollHeight, s.scrollWidth]).filter(([, h, w]) => h > 900 || w > 1600));
if (over.length) console.error('Manual pages that overflow:', over);
await page.pdf({ path: 'brand/Retro4U-manual-znacky.pdf', width: '1600px', height: '900px', printBackground: true });
await browser.close();
console.log('Brand files are ready.');
