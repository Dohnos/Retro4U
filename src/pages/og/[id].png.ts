import type { APIRoute } from 'astro';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { products } from '../../data/products';

/** 1200 × 630 share images, built from the first local photo or the illustration. */
export const getStaticPaths = () => ['default', ...products.map((p) => p.id)].map((id) => ({ params: { id } }));

const source = (id: string) => {
  const dir = join(process.cwd(), 'src/assets/products', id);
  const photo = existsSync(dir) && readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).sort()[0];
  return photo ? join(dir, photo) : join(process.cwd(), 'public/illustrations', `${id}.svg`);
};
const fit = (id: string, width: number, height: number) =>
  sharp(source(id)).resize(width, height, { fit: 'contain', position: 'bottom', background: '#ffffff' }).flatten({ background: '#ffffff' }).png().toBuffer();

export const GET: APIRoute = async ({ params }) => {
  const ids = params.id === 'default' ? ['jurnikl-692', 'jacobsen-3107', 'vizner-13139'] : [params.id!];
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
