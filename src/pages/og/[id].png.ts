import type { APIRoute } from 'astro';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { products } from '../../data/catalog';
import logo from '../../lib/logo.json';

/** 1200 × 630 share images: the piece on a shelf with our logo. The home page uses public/share.png. */
export const getStaticPaths = () => products.map((p) => ({ params: { id: p.id } }));

const source = (id: string) => {
  const photo = products.find((p) => p.id === id)?.photos.find((x) => !x.startsWith('cloudinary:'));
  if (photo) return join(process.cwd(), 'src/assets', photo);
  const drawing = (name: string) => join(process.cwd(), 'public/illustrations', `${name}.svg`);
  return existsSync(drawing(id)) ? drawing(id) : drawing('placeholder');
};
const centre = 800, floor = 566;
const backdrop = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#e2e2e5"/><stop offset=".7" stop-color="#f1f1f3"/><stop offset=".7" stop-color="#c9c9cd"/><stop offset="1" stop-color="#dcdcdf"/></linearGradient></defs>
  <path fill="#fff" d="M0 0h1200v630H0z"/><path fill="url(#s)" d="M0 510h1200v120H0z"/><circle cx="${centre}" cy="311" r="245" fill="#e6e6e9"/>
  <g transform="translate(70 64) scale(.64)"><path d="${logo.letters}"/><circle cx="${logo.cx}" cy="${logo.cy}" r="${logo.r}"/><path fill="#fff" d="${logo.four}"/></g></svg>`);

export const GET: APIRoute = async ({ params }) => {
  const file = source(params.id!);
  const { data, info } = await sharp(file, { density: 200 }).trim({ threshold: 1 }).resize(620, 440, { fit: 'inside' }).png().toBuffer({ resolveWithObject: true });
  // JPG photos have a white background, which disappears by multiplying
  const png = await sharp(backdrop)
    .composite([{ input: data, left: Math.round(centre - info.width / 2), top: floor - info.height, blend: file.endsWith('.jpg') ? 'multiply' : 'over' }])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
