export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  image: string;
  images?: string[];
  tag?: string;
  description: string;
  specs: string[];
  inStock: boolean;
  stock?: number;
  rating: number;
  reviewCount: number;
  reviews?: Review[];
  variants?: ProductVariant[];
}

export interface ProductVariant {
  name: string;
  options: { label: string; priceDelta?: number }[];
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
}

export type PaymentMethod = 'pix' | 'card' | 'boleto';
export type PaymentStatus = 'pending' | 'approved' | 'refused' | 'expired';
export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Address {
  cep: string;
  street: string;
  number: string;
  district: string;
  city: string;
  state: string;
  complement?: string;
}

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  shippingMethod: 'standard' | 'express';
  customer: { name: string; email: string; phone: string };
  address: Address;
  createdAt: string;
  idempotencyKey: string;
}

export interface Coupon {
  code: string;
  type: 'percent' | 'fixed' | 'free-shipping';
  value: number;
  minSubtotal?: number;
  description: string;
}

export interface ShippingOption {
  id: 'standard' | 'express';
  label: string;
  price: number;
  etaDays: string;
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

/** Usuário de sessão mínimo — compatível com Firebase User e com a conta local simulada. */
export interface SessionUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  /** 'local' = conta simulada do sandbox; ausente = provedor externo (Google/Firebase). */
  providerId?: string;
}
