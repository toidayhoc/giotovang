import type { PortableTextBlock } from '@portabletext/types';

export interface Source {
  title: string;
  url?: string;
}

export interface SanityImage {
  asset: { _ref: string };
  alt?: string;
}

export interface Post {
  _id: string;
  _updatedAt: string;
  title: string;
  path: string;
  excerpt: string;
  body: (PortableTextBlock | (SanityImage & { _type: 'image' }))[];
  mainImage?: SanityImage;
  calendar?: { year?: number; place?: string };
  sources?: Source[];
  publishedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface Ceremony {
  _id: string;
  place: string;
  year: number;
  lunarDate: string;
  solarDate: string;
  solarEndDate?: string;
  status: string;
  sources: Source[];
  verifiedAt: string;
  note?: string;
}

export interface Temple {
  _id: string;
  name: string;
  kind: string;
  province: string;
  address: string;
  location: { lat: number; lng: number };
  approximate?: boolean;
  honoree?: string;
  ceremonyDay?: string;
  summary?: string;
  sources?: Source[];
}

export interface Photo {
  _id: string;
  _createdAt: string;
  title: string;
  image?: SanityImage;
  url?: string;
  thumbUrl?: string;
  place?: string;
  order?: number;
  fromReader?: boolean;
  period?: string;
  credit: string;
  license: string;
  licenseUrl?: string;
  sourceUrl?: string;
}

export interface HomeSettings {
  heroTitle?: string;
  heroText?: string;
  heroVideoUrl?: string;
  heroPoster?: SanityImage;
}
