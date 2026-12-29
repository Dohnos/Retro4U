import type { APIRoute } from 'astro';
import type { CatalogItem, Lang } from '../../data/types';
import { products } from '../../data/catalog';
import { designerById, designerNames, manufacturerById, offersFor, originById, shelfSection } from '../../lib/catalog';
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
        src: pic.src, photo: pic.flat, section: shelfSection(p.category), offers: offersFor(p.id).length, flag: originById(p.country).flag,
      };
    }),
  );
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
};
