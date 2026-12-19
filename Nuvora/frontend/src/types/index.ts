export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  image: string;
  tag?: string;
  description: string;
  specs: string[];
  inStock: boolean;
  rating: number;
  reviewCount: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ToastMessage {
  id: number;
  text: string;
  type?: 'success' | 'info' | 'warning';
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  cep: string;
  address: string;
  number: string;
  city: string;
  state: string;
}

export type SortOrder = 'newest' | 'price-high' | 'price-low' | 'top-rated';

export interface CatalogFilters {
  category: string[];
  price: number;
  q: string;
  ordem: SortOrder;
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';
