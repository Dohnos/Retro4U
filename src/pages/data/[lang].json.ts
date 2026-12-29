import type { APIRoute } from 'astro';
import type { CatalogItem, Lang } from '../../data/types';
import { products } from '../../data/products';
import { categoryPath, designerById, designerNames, manufacturerById, offersFor } from '../../lib/catalog';
import { langs, ui } from '../../lib/i18n';
import { pictures } from '../../lib/images';
import { href } from '../../lib/routes';


const section = (category: string) => {
  const { group, leaf } = categoryPath(category);
  if (leaf.id === 'vases') return 'glass';
  if (leaf.id === 'ceramics') return 'ceramics';
  if (group.id === 'seating' || group.id === 'lighting') return group.id;
  return group.id === 'various' ? 'other' : 'storage';
};

export const getStaticPaths = () => langs.map((lang) => ({ params: { lang } }));

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as Lang;
  const items: CatalogItem[] = await Promise.all(
    products.map(async (p) => {
      const [pic] = await pictures(p);
      return {
        id: p.id, url: href(lang, 'product', p.id), name: p.name[lang],
        designer: designerNames(p, ui[lang].unknownDesigner),
        designerSort: p.designers.length ? designerById(p.designers[0]).last : 'zzz',
        manufacturer: manufacturerById(p.manufacturer).name,
        year: p.yearFrom, yearLabel: p.yearLabel[lang], pattern: p.pattern, height: p.size.h,
        src: pic.src, photo: !pic.placeholder, section: section(p.category), offers: offersFor(p.id).length,
      };
    }),
  );
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
};
