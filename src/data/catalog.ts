import type { CatalogData } from './types';
import categoriesJson from './catalog/categories.json';
import countriesJson from './catalog/countries.json';
import designersJson from './catalog/designers.json';
import manufacturersJson from './catalog/manufacturers.json';
import productsJson from './catalog/products.json';
import { validateCatalog } from '../lib/validate';

/** The owner edits these files through /admin/, which commits them to the repository. */
export const data = {
  products: productsJson,
  categories: categoriesJson,
  designers: designersJson,
  manufacturers: manufacturersJson,
  countries: countriesJson,
} as unknown as CatalogData;

const problems = validateCatalog(data);
if (problems.length) throw new Error(`Catalogue data:\n${problems.map((p) => `${p.table}/${p.id}: ${p.code} ${p.detail ?? ''}`).join('\n')}`);

export const { products, categories, designers, manufacturers, countries } = data;
