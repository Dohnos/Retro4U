/** Categories with a drawing of their own in public/categories.svg. */
const drawn = new Set([
  'seating', 'armchairs', 'lounge-chairs', 'dining-chairs', 'office-chairs', 'rocking-chairs', 'sofas', 'daybeds',
  'benches', 'stools', 'seating-groups', 'lighting', 'desk-lamps', 'floor-lamps', 'hanging-lamps', 'ceiling-lamps',
  'wall-lamps', 'tables', 'coffee-tables', 'dining-tables', 'side-tables', 'nesting-tables', 'serving-trolleys', 'writing-desks',
  'storage', 'cabinets', 'sideboards', 'chests-of-drawers', 'wall-units', 'various', 'vases', 'ceramics',
  'audio', 'art', 'clocks', 'mirrors', 'coat-racks', 'magazine-holders', 'childrens-furniture', 'dining-sets',
  'miscellaneous',
]);

/** Name of the drawing: a category added later borrows the one of its closest parent. */
export function categoryIcon(id: string, parentOf: (id: string) => string | null | undefined): string {
  for (let i: string | null | undefined = id; i; i = parentOf(i)) if (drawn.has(i)) return i;
  return 'miscellaneous';
}
