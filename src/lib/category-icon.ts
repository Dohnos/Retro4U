import type { Category } from '../data/types';

/** Drawings in public/categories.svg, each named after the category it was made for. */
export const categoryIcons: ReadonlySet<string> = new Set([
  'seating', 'armchairs', 'lounge-chairs', 'dining-chairs', 'office-chairs', 'rocking-chairs', 'sofas', 'daybeds',
  'benches', 'stools', 'seating-groups', 'lighting', 'desk-lamps', 'floor-lamps', 'hanging-lamps', 'ceiling-lamps',
  'wall-lamps', 'tables', 'coffee-tables', 'dining-tables', 'side-tables', 'nesting-tables', 'serving-trolleys', 'writing-desks',
  'storage', 'cabinets', 'sideboards', 'chests-of-drawers', 'wall-units', 'various', 'vases', 'ceramics',
  'audio', 'art', 'clocks', 'mirrors', 'coat-racks', 'magazine-holders', 'childrens-furniture', 'dining-sets',
  'miscellaneous',
]);

type Find = (id: string) => Pick<Category, 'icon' | 'parent'> | undefined;

/** Name of the drawing: the picked one, then its own, then the one of the closest parent. */
export function categoryIcon(id: string, find: Find): string {
  for (let i: string | null | undefined = id; i; i = find(i)?.parent) {
    const picked = find(i)?.icon;
    if (picked && categoryIcons.has(picked)) return picked;
    if (categoryIcons.has(i)) return i;
  }
  return 'miscellaneous';
}
