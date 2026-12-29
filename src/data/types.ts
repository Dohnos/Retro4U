export type Lang = 'en' | 'cs';
export type L10n = Record<Lang, string>;

export interface Category {
  id: string;
  slug: L10n;
  name: L10n;
  children?: Category[];
}

export interface Country {
  id: string;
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
  bio: L10n;
}

export interface Manufacturer {
  id: string; // also the URL slug
  name: string;
  city?: string;
  country: string;
  bio: L10n;
}

export interface Product {
  id: string;
  slug: L10n;
  name: L10n;
  /** First designer is the one used in the URL. Empty = unknown designer. */
  designers: string[];
  manufacturer: string;
  /** Leaf category id. */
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
  /** Cloudinary public IDs. Used when PUBLIC_CLOUDINARY_CLOUD is set. */
  cloudinary?: string[];
}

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
  year: number; yearLabel: string; pattern?: string; height: number; src: string; photo: boolean; section: string; offers: number;
}
