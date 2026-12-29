import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import type { Product } from '../data/types';
import { asset } from './routes';

/**
 * Photo lookup, in order:
 * 1. Cloudinary, when PUBLIC_CLOUDINARY_CLOUD is set and the product has public IDs
 * 2. src/assets/products/<product id>/*.{jpg,png,webp,avif}, sorted by file name
 * 3. the placeholder illustration
 */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/products/*/*.{jpg,jpeg,png,webp,avif}', { eager: true });
const cloud = import.meta.env.PUBLIC_CLOUDINARY_CLOUD as string | undefined;
const widths = [320, 640, 1200];

export interface Picture {
  src: string;
  srcset?: string;
  placeholder: boolean;
  /** Opaque photo on a white background: blended into the shelf instead of standing on it. */
  flat: boolean;
}

export async function pictures(p: Product): Promise<Picture[]> {
  if (cloud && p.cloudinary?.length) {
    const at = (id: string, w: number) => `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,c_limit,w_${w}/${id}`;
    return p.cloudinary.map((id) => ({
      src: at(id, 640),
      srcset: widths.map((w) => `${at(id, w)} ${w}w`).join(', '),
      placeholder: false,
      flat: true,
    }));
  }
  const local = Object.keys(files).filter((f) => f.includes(`/products/${p.id}/`)).sort();
  if (local.length) {
    return Promise.all(
      local.map(async (f) => {
        const src = files[f].default;
        const img = await getImage({ src, format: 'webp', width: Math.min(640, src.width), widths: widths.filter((w) => w <= src.width) });
        return { src: img.src, srcset: img.srcSet.attribute || undefined, placeholder: false, flat: src.format === 'jpg' };
      }),
    );
  }
  return [{ src: asset(`illustrations/${p.id}.svg`), placeholder: true, flat: false }];
}
