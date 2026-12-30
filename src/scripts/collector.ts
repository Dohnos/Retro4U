import { $, catalog } from './dom';
import { categories, drawSections, pieceView, placeFor, type PieceView } from './pieces';
import { statsEl } from './stats';
import type { Collection } from './store';

/* The page comes with one plain shelf. Here its cards move into sections, the same way as in a shared collection. */
const root = $('#collector');
const items = await catalog();
const cards = new Map([...root.querySelectorAll<HTMLElement>('.piece')].map((el) => [el.dataset.id!, el]));
const c: Collection = { style: root.dataset.style as Collection['style'], scale: false, sections: [], pieces: [] };
for (const i of items) if (cards.has(i.id)) c.pieces.push({ id: i.id, section: placeFor(c, i), productId: i.id });
c.sections.sort((a, b) => categories.findIndex((x) => x.id === a.category) - categories.findIndex((x) => x.id === b.category));
root.replaceChildren(statsEl(c.pieces.map((p) => pieceView(p, items)).filter((v): v is PieceView => !!v)), ...drawSections(c, items, { piece: (p) => cards.get(p.id)! }));
