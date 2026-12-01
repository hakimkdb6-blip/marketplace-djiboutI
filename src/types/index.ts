export type Locale = "fr" | "en" | "ar" | "so";

export type ListingType = "sale" | "exchange" | "both";
export type ProductCondition = "new" | "like_new" | "good" | "fair";
export type ExchangeProposalStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled";

export interface Category {
  id: string;
  name: Record<Locale, string>;
  icon: string;
  image: string;
  count: number;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  location: string;
  rating: number;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  priceDJF: number;
  exchangeValueDJF?: number;
  condition: ProductCondition;
  size: string;
  categoryId: string;
  listingType: ListingType;
  images: string[];
  seller: User;
  createdAt: string;
  featured?: boolean;
  brand?: string;
  color?: Record<Locale, string>;
}
