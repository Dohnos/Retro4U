-- Draft of the Cloudflare D1 database. Not used yet: the site reads src/data and
-- keeps visitor data in localStorage. Column names follow src/data/types.ts.
PRAGMA foreign_keys = ON;

CREATE TABLE designers (
  id TEXT PRIMARY KEY, first TEXT NOT NULL, last TEXT NOT NULL,
  born INTEGER, died INTEGER, country TEXT NOT NULL, bio_en TEXT, bio_cs TEXT
);

CREATE TABLE manufacturers (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, city TEXT, country TEXT NOT NULL, bio_en TEXT, bio_cs TEXT
);

CREATE TABLE products (
  id TEXT PRIMARY KEY,
  slug_en TEXT NOT NULL, slug_cs TEXT NOT NULL, name_en TEXT NOT NULL, name_cs TEXT NOT NULL,
  manufacturer_id TEXT NOT NULL REFERENCES manufacturers(id),
  category TEXT NOT NULL, country TEXT NOT NULL,
  year_from INTEGER NOT NULL CHECK (year_from BETWEEN 1920 AND 1989), year_to INTEGER,
  pattern TEXT, materials_en TEXT, materials_cs TEXT, text_en TEXT, text_cs TEXT,
  width REAL, depth REAL, height REAL, diameter REAL
);
CREATE INDEX products_category ON products(category);

CREATE TABLE product_designers (
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  designer_id TEXT NOT NULL REFERENCES designers(id),
  position INTEGER NOT NULL DEFAULT 0, -- 0 = the designer used in the URL
  PRIMARY KEY (product_id, designer_id)
);

CREATE TABLE product_photos (
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  position INTEGER NOT NULL, cloudinary_id TEXT NOT NULL,
  PRIMARY KEY (product_id, position)
);

-- One account can sell, buy and collect.
CREATE TABLE users (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'private' CHECK (type IN ('private', 'company')),
  country TEXT NOT NULL, city TEXT, about TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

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

-- The whole collection is one JSON document, same shape as in src/scripts/store.ts.
CREATE TABLE collections (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
