import type { ReactNode } from 'react';
import { ToastProvider } from '../features/toast/ToastProvider';
import { CartProvider } from '../features/cart/CartProvider';
import { FavoritesProvider } from '../features/favorites/FavoritesProvider';
import { AuthProvider } from '../features/auth/AuthProvider';
import { OrdersProvider } from '../features/orders/OrdersProvider';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <OrdersProvider>
          <CartProvider>
            <FavoritesProvider>{children}</FavoritesProvider>
          </CartProvider>
        </OrdersProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
