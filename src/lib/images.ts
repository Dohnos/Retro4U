import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Product } from '../data/types';
import { asset } from './routes';

/**
 * A photo in the catalogue data is a path inside src/assets ("products/halabala-h269/1.webp")
 * or "cloudinary:<public id>" once PUBLIC_CLOUDINARY_CLOUD is set.
 */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/*/*/*.{jpg,jpeg,png,webp,avif}', { eager: true });
const cloud = import.meta.env.PUBLIC_CLOUDINARY_CLOUD as string | undefined;
const widths = [320, 640, 1200];

export interface Picture {
  src: string;
  srcset?: string;
  placeholder: boolean;
  /** Opaque photo on a white background: blended into the shelf instead of standing on it. */
  flat: boolean;
  width?: number;
  height?: number;
}

const local = (path: string) => files[`../assets/${path}`]?.default;

export async function picture(path: string | undefined): Promise<Picture | undefined> {
  if (!path) return;
  if (path.startsWith('cloudinary:')) {
    if (!cloud) return;
    const at = (w: number) => `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,c_limit,w_${w}/${path.slice(11)}`;
    return { src: at(640), srcset: widths.map((w) => `${at(w)} ${w}w`).join(', '), placeholder: false, flat: true };
  }
  const src = local(path);
  if (!src) throw new Error(`Catalogue data: photo src/assets/${path} does not exist`);
  const img = await getImage({ src, format: 'webp', width: Math.min(640, src.width), widths: widths.filter((w) => w <= src.width) });
  return { src: img.src, srcset: img.srcSet.attribute || undefined, placeholder: false, flat: src.format === 'jpg', width: src.width, height: src.height };
}

const illustration = (id: string) =>
  existsSync(join(process.cwd(), 'public/illustrations', `${id}.svg`)) ? `illustrations/${id}.svg` : 'illustrations/placeholder.svg';

/** Photos of a piece, or its placeholder drawing. Never empty. */
export async function pictures(p: Product): Promise<Picture[]> {
  const found = (await Promise.all(p.photos.map(picture))).filter((x): x is Picture => !!x);
  return found.length ? found : [{ src: asset(illustration(p.id)), placeholder: true, flat: false }];
}

/** Address of the unprocessed file, so that the admin can open it in the photo editor. */
export const originals = () => Object.fromEntries(Object.entries(files).map(([k, v]) => [k.replace('../assets/', ''), v.default.src]));
