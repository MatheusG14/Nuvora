import type { ReactNode } from 'react';
import { ToastProvider } from '../features/toast/ToastProvider';
import { CartProvider } from '../features/cart/CartProvider';
import { FavoritesProvider } from '../features/favorites/FavoritesProvider';
import { AuthProvider } from '../features/auth/AuthProvider';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>{children}</FavoritesProvider>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
