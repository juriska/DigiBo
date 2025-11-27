/**
 * Product domain type definitions
 */

export interface Product {
  id: number;
  imagePath: string;
  product_name: string;
  categories: string[];
  date: string;
  status: boolean;
  base_price: number;
  dealPrice: number;
  description: string;
  media?: ProductMedia;
  discountPercent?: number;
  gender?: ProductGender;
  rating?: number;
}

export interface ProductMedia {
  images?: string[];
  videos?: string[];
  thumbnail?: string;
}

export type ProductGender = 'men' | 'women' | 'kids' | 'unisex';

export interface ProductCard {
  id: number;
  imgSrc: string;
  title: string;
  price: string;
  rprice: string;
  date: string;
}

export interface ProductFilter {
  searchText?: string;
  categories?: string[];
  gender?: ProductGender;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
}

export interface ProductUpdateEvent {
  product: Product;
  action: ProductAction;
  timestamp: Date;
}

export type ProductAction = 'add' | 'edit' | 'delete' | 'view';