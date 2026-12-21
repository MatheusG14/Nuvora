import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, Product } from '../../types';
import { applyCoupon, type CouponResult } from '../../lib/shop';
import { useToast } from '../toast/ToastProvider';

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  couponCode: string;
  coupon: CouponResult | null;
  applyCouponCode: (code: string) => void;
  clearCoupon: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, delta: number) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = 'nuvora_cart';
const COUPON_KEY = 'nuvora_coupon';

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItemsState] = useState<CartItem[]>(loadCart);
  const [isOpen, setIsOpen] = useState(false);
  const [couponCode, setCouponCode] = useState(
    () => localStorage.getItem(COUPON_KEY) ?? '',
  );
  const { showToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const setItems = useCallback((next: CartItem[]) => {
    setItemsState(next);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (product: Product, quantity = 1) => {
      if (!product.inStock) {
        showToast('Produto indisponível no momento.', 'warning');
        return;
      }
      setItemsState((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing) {
          return prev.map((i) =>
            i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i,
          );
        }
        return [...prev, { ...product, quantity }];
      });
      showToast(
        `${quantity > 1 ? `${quantity}x ` : ''}${product.name} adicionado à sacola!`,
      );
      setIsOpen(true);
    },
    [showToast],
  );

  const removeItem = useCallback(
    (id: number) => {
      setItemsState((prev) => {
        const item = prev.find((i) => i.id === id);
        if (item) showToast(`${item.name} removido da sacola.`, 'info');
        return prev.filter((i) => i.id !== id);
      });
    },
    [showToast],
  );

  const updateQuantity = useCallback((id: number, delta: number) => {
    setItemsState((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }),
    );
  }, []);

  const clearCart = useCallback(() => setItemsState([]), []);

  const count = useMemo(
    () => items.reduce((acc, i) => acc + i.quantity, 0),
    [items],
  );
  const total = useMemo(
    () => items.reduce((acc, i) => acc + i.price * i.quantity, 0),
    [items],
  );

  const coupon = useMemo(
    () => (couponCode ? applyCoupon(couponCode, total) : null),
    [couponCode, total],
  );

  const applyCouponCode = useCallback(
    (code: string) => {
      const clean = code.trim().toUpperCase();
      if (!clean) return;
      const result = applyCoupon(clean, total);
      if (result.valid) {
        setCouponCode(clean);
        try {
          localStorage.setItem(COUPON_KEY, clean);
        } catch {
          // ignore
        }
        showToast(result.message);
      } else {
        showToast(result.message, 'warning');
      }
    },
    [showToast, total],
  );

  const clearCoupon = useCallback(() => {
    setCouponCode('');
    try {
      localStorage.removeItem(COUPON_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo(
    () => ({
      items,
      count,
      total,
      couponCode,
      coupon,
      applyCouponCode,
      clearCoupon,
      isOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      setItems,
    }),
    [
      items,
      count,
      total,
      couponCode,
      coupon,
      applyCouponCode,
      clearCoupon,
      isOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      setItems,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de CartProvider');
  return ctx;
}
