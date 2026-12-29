import type { APIRoute } from 'astro';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { products } from '../../data/catalog';

/** 1200 × 630 share images, built from the first local photo or the illustration. */
export const getStaticPaths = () => ['default', ...products.map((p) => p.id)].map((id) => ({ params: { id } }));

const shown = [...products.filter((p) => p.featured), ...products].slice(0, 3);
const source = (id: string) => {
  const photo = products.find((p) => p.id === id)?.photos.find((x) => !x.startsWith('cloudinary:'));
  if (photo) return join(process.cwd(), 'src/assets', photo);
  const drawing = (name: string) => join(process.cwd(), 'public/illustrations', `${name}.svg`);
  return existsSync(drawing(id)) ? drawing(id) : drawing('placeholder');
};
const fit = (id: string, width: number, height: number) =>
  sharp(source(id)).resize(width, height, { fit: 'contain', position: 'bottom', background: '#ffffff' }).flatten({ background: '#ffffff' }).png().toBuffer();

export const GET: APIRoute = async ({ params }) => {
  const ids = params.id === 'default' ? shown.map((p) => p.id) : [params.id!];
  const w = Math.floor(1000 / ids.length);
  const images = await Promise.all(ids.map((id) => fit(id, w, 490)));
  const png = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#ffffff' } })
    .composite([
      { input: { create: { width: 1200, height: 90, channels: 3, background: '#ececee' } }, left: 0, top: 540 },
      ...images.map((input, i) => ({ input, left: 100 + i * w, top: 70 })),
    ])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
