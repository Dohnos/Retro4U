export type Lang = 'en' | 'cs';
export type L10n = Record<Lang, string>;

/* The five catalogue tables. One JSON file each in src/data/catalog, one D1 table each later. */
export interface Category {
  id: string;
  /** Null for a top-level category. Categories nest to any depth. */
  parent: string | null;
  /** Position among siblings. */
  order: number;
  slug: L10n;
  name: L10n;
  /** Drawing picked in the admin, a name from src/lib/category-icon.ts. Without it the category has its default one. */
  icon?: string;
  /** Shown instead of the icon. */
  photo?: string;
}

/** Country of origin, historical states included. */
export interface Country {
  id: string;
  /** File name in public/flags. */
  flag: string;
  slug: L10n;
  name: L10n;
}

export interface Designer {
  id: string; // also the URL slug
  first: string;
  last: string;
  born?: number;
  died?: number;
  country: string;
  bio?: L10n;
  photo?: string;
  /** False until the owner has checked the facts. */
  verified?: boolean;
}

export interface Manufacturer {
  id: string; // also the URL slug
  name: string;
  city?: string;
  country: string;
  bio?: L10n;
  photo?: string;
  verified?: boolean;
}

export interface Product {
  id: string;
  slug: L10n;
  name: L10n;
  /** First designer is the one used in the URL. Empty = unknown designer. */
  designers: string[];
  manufacturer: string;
  category: string;
  /** Country of origin, as it was called when the piece was made. */
  country: string;
  yearFrom: number;
  yearTo?: number;
  yearLabel: L10n;
  pattern?: string;
  materials: L10n;
  /** Centimetres. */
  size: { w?: number; d?: number; h: number; diameter?: number };
  text: L10n;
  /** Paths inside src/assets, or "cloudinary:<public id>". The first one is the main photo. */
  photos: string[];
  /** Place on the shelf at the top of the home page, from 1 to 10. `true` in older drafts means shown, with no order. */
  featured?: number | boolean;
  /** Day the piece was added in the admin, YYYY-MM-DD. */
  addedAt?: string;
}

export interface CatalogData {
  products: Product[];
  categories: Category[];
  designers: Designer[];
  manufacturers: Manufacturer[];
  countries: Country[];
}
export type Table = keyof CatalogData;

export type Condition = 'excellent' | 'very-good' | 'good' | 'restore';

export interface Review {
  author: string;
  rating: number;
  date: string;
  text: L10n;
}

export interface Seller {
  id: string;
  name: string;
  type: 'company' | 'private';
  country: string; // ISO code, EU member states only
  city: string;
  since: number;
  sold: number;
  about: L10n;
  reviews: Review[];
}

export interface Offer {
  id: string;
  productId: string;
  sellerId: string;
  price: number; // EUR
  condition: Condition;
  note: string;
  createdAt: string;
}

export interface Demand {
  id: string;
  productId: string;
  name: string;
  country: string; // ISO code
  maxPrice?: number;
  note: string;
  createdAt: string;
}

/** Catalogue summary for the browser scripts. Becomes GET /api/products later. */
export interface CatalogItem {
  id: string; url: string; name: string; designer: string; designerSort: string; manufacturer: string;
  year: number; yearLabel: string; pattern?: string; height: number; src: string; photo: boolean;
  /** From the main category down. */
  category: string[];
  offers: number; price?: number; flag: string; country: string; authors: { name: string; url: string }[]; makerUrl: string;
}

/** A collection its owner made public. */
export interface PublicCollection {
  id: string;
  title: L10n;
  about: L10n;
  owner: string;
  country: string; // ISO code
  style: 'white' | 'black' | 'line';
  products: string[];
}
