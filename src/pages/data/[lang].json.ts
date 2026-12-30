import type { APIRoute } from 'astro';
import type { CatalogItem, Lang } from '../../data/types';
import { products } from '../../data/catalog';
import { categoryTrail, designerById, designerName, designerNames, manufacturerById, offersFor, originById } from '../../lib/catalog';
import { langs, ui } from '../../lib/i18n';
import { pictures } from '../../lib/images';
import { href } from '../../lib/routes';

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
        src: pic.src, photo: pic.flat, category: categoryTrail(p.category).map((c) => c.id),
        offers: offersFor(p.id).length, price: offersFor(p.id)[0]?.price, flag: originById(p.country).flag, country: originById(p.country).name[lang],
        authors: p.designers.map((d) => ({ name: designerName(d), url: href(lang, 'designer', d) })), makerUrl: href(lang, 'manufacturer', p.manufacturer),
      };
    }),
  );
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
};
