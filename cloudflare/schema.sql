-- Draft of the Cloudflare D1 database. Not used yet: the site reads src/data/catalog/*.json and
-- keeps visitor data in localStorage. Column names follow src/data/types.ts.
-- Catalogue rows for these tables: npm run db:seed (writes cloudflare/seed.sql).
PRAGMA foreign_keys = ON;

/* Catalogue */

CREATE TABLE countries (
  id TEXT PRIMARY KEY, flag TEXT NOT NULL, -- file in /flags
  slug_en TEXT NOT NULL UNIQUE, slug_cs TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_cs TEXT NOT NULL
);

-- Nested to any depth. parent_id NULL = top level.
CREATE TABLE categories (
  id TEXT PRIMARY KEY, parent_id TEXT REFERENCES categories(id) ON DELETE RESTRICT,
  position INTEGER NOT NULL DEFAULT 0,
  slug_en TEXT NOT NULL, slug_cs TEXT NOT NULL, name_en TEXT NOT NULL, name_cs TEXT NOT NULL, icon TEXT, photo TEXT,
  CHECK (parent_id IS NOT id)
);
CREATE UNIQUE INDEX categories_slug_en ON categories(ifnull(parent_id, ''), slug_en);
CREATE UNIQUE INDEX categories_slug_cs ON categories(ifnull(parent_id, ''), slug_cs);

CREATE TABLE designers (
  id TEXT PRIMARY KEY, first TEXT NOT NULL DEFAULT '', last TEXT NOT NULL,
  born INTEGER, died INTEGER, country_id TEXT NOT NULL REFERENCES countries(id),
  bio_en TEXT, bio_cs TEXT, photo TEXT, verified INTEGER NOT NULL DEFAULT 0 CHECK (verified IN (0, 1)),
  CHECK (died IS NULL OR born IS NULL OR died > born)
);
CREATE INDEX designers_country ON designers(country_id);
CREATE INDEX designers_last ON designers(last);

CREATE TABLE manufacturers (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, city TEXT, country_id TEXT NOT NULL REFERENCES countries(id),
  bio_en TEXT, bio_cs TEXT, photo TEXT, verified INTEGER NOT NULL DEFAULT 0 CHECK (verified IN (0, 1))
);
CREATE INDEX manufacturers_country ON manufacturers(country_id);
CREATE INDEX manufacturers_name ON manufacturers(name);

CREATE TABLE products (
  id TEXT PRIMARY KEY,
  slug_en TEXT NOT NULL, slug_cs TEXT NOT NULL, name_en TEXT NOT NULL, name_cs TEXT NOT NULL,
  manufacturer_id TEXT NOT NULL REFERENCES manufacturers(id),
  category_id TEXT NOT NULL REFERENCES categories(id), country_id TEXT NOT NULL REFERENCES countries(id),
  year_from INTEGER NOT NULL CHECK (year_from BETWEEN 1920 AND 1989), year_to INTEGER CHECK (year_to IS NULL OR year_to >= year_from),
  year_label_en TEXT NOT NULL, year_label_cs TEXT NOT NULL,
  pattern TEXT, materials_en TEXT, materials_cs TEXT, text_en TEXT, text_cs TEXT,
  width REAL, depth REAL, height REAL NOT NULL CHECK (height > 0), diameter REAL,
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured BETWEEN 0 AND 10), -- place on the home page, 0 = not there
  added_at TEXT
);
CREATE INDEX products_category ON products(category_id);
CREATE INDEX products_manufacturer ON products(manufacturer_id);
CREATE INDEX products_country ON products(country_id);

CREATE TABLE product_designers (
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  designer_id TEXT NOT NULL REFERENCES designers(id),
  position INTEGER NOT NULL DEFAULT 0, -- 0 = the designer used in the URL
  PRIMARY KEY (product_id, designer_id)
);
CREATE INDEX product_designers_designer ON product_designers(designer_id);

CREATE TABLE product_photos (
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  position INTEGER NOT NULL, path TEXT NOT NULL, -- Cloudinary public ID or a path in src/assets
  PRIMARY KEY (product_id, position)
);

-- Only makers with a piece are shown on the site.
CREATE VIEW active_designers AS
  SELECT d.*, count(*) AS pieces FROM designers d JOIN product_designers pd ON pd.designer_id = d.id GROUP BY d.id;
CREATE VIEW active_manufacturers AS
  SELECT m.*, count(*) AS pieces FROM manufacturers m JOIN products p ON p.manufacturer_id = m.id GROUP BY m.id;
-- Every category with all its ancestors, itself included.
CREATE VIEW category_ancestors AS
  WITH RECURSIVE up(category_id, ancestor_id, depth) AS (
    SELECT id, id, 0 FROM categories
    UNION ALL SELECT up.category_id, c.parent_id, up.depth + 1 FROM up JOIN categories c ON c.id = up.ancestor_id WHERE c.parent_id IS NOT NULL
  ) SELECT * FROM up;

/* Members and trade */

-- One account can sell, buy and collect.
CREATE TABLE users (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'private' CHECK (type IN ('private', 'company')),
  country TEXT NOT NULL, city TEXT, about TEXT, -- ISO code
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Signed-in devices. Only a SHA-256 of the cookie is stored, expires_at is in Unix seconds.
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX sessions_user ON sessions(user_id);

CREATE TABLE offers (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id), seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  price INTEGER NOT NULL CHECK (price > 0), -- EUR
  condition TEXT NOT NULL CHECK (condition IN ('excellent', 'very-good', 'good', 'restore')),
  note TEXT, status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'sold', 'withdrawn')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX offers_product ON offers(product_id, status);
CREATE INDEX offers_seller ON offers(seller_id, status);

CREATE TABLE demands (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id), user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  max_price INTEGER, note TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (product_id, user_id)
);

CREATE TABLE threads (
  id TEXT PRIMARY KEY, product_id TEXT REFERENCES products(id),
  from_user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, to_user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE messages (
  id TEXT PRIMARY KEY, thread_id TEXT NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reviews (
  id TEXT PRIMARY KEY, seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  offer_id TEXT REFERENCES offers(id), rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5), body TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (offer_id, author_id)
);

/* Private list of pieces a member likes. Unlike a demand, nobody else can see it. */
CREATE TABLE wishes (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id)
);

/* Collections */

CREATE TABLE collections (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE, slug TEXT UNIQUE,
  title TEXT, about TEXT,
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'public')),
  style TEXT NOT NULL DEFAULT 'white' CHECK (style IN ('white', 'black', 'line')), true_scale INTEGER NOT NULL DEFAULT 0,
  cols INTEGER CHECK (cols BETWEEN 1 AND 12), -- pieces on one shelf, NULL = by the screen
  revision TEXT NOT NULL, -- changes with every save, so two devices do not overwrite each other
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX collections_public ON collections(visibility, updated_at);
-- Ids of sections and pieces come from the browser, so they are unique only inside one collection.
CREATE TABLE collection_sections (
  collection_id TEXT NOT NULL REFERENCES collections(id) ON DELETE CASCADE, id TEXT NOT NULL,
  -- name chosen by the owner, or a catalogue category, or both. Neither = one of the oldest sections, named by its id
  name TEXT, category_id TEXT REFERENCES categories(id) ON DELETE SET NULL, position INTEGER NOT NULL,
  PRIMARY KEY (collection_id, id)
);
-- Either a catalogue piece, or the owner's own piece with its own details.
CREATE TABLE collection_pieces (
  collection_id TEXT NOT NULL, id TEXT NOT NULL, section_id TEXT NOT NULL, position INTEGER NOT NULL,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  title TEXT, designer TEXT, manufacturer TEXT, year INTEGER, pattern TEXT, height REAL, note TEXT, photo TEXT, country TEXT,
  PRIMARY KEY (collection_id, id),
  FOREIGN KEY (collection_id, section_id) REFERENCES collection_sections(collection_id, id) ON DELETE CASCADE
);
CREATE INDEX collection_pieces_section ON collection_pieces(collection_id, section_id);
CREATE INDEX collection_pieces_product ON collection_pieces(product_id);
