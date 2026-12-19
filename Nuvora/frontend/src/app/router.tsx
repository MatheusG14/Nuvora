import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from './RootLayout';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { Skeleton } from '../components/ui/Skeleton';
import { ProtectedRoute } from '../features/auth/ProtectedRoute';

const HomePage = lazy(() =>
  import('../features/home/HomePage').then((m) => ({ default: m.HomePage })),
);
const CatalogPage = lazy(() =>
  import('../features/catalog/CatalogPage').then((m) => ({ default: m.CatalogPage })),
);
const ProductPage = lazy(() =>
  import('../features/product/ProductPage').then((m) => ({ default: m.ProductPage })),
);
const CheckoutPage = lazy(() =>
  import('../features/checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);
const LoginPage = lazy(() =>
  import('../features/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const AccountPage = lazy(() =>
  import('../features/account/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const AccountDashboard = lazy(() =>
  import('../features/account/AccountPage').then((m) => ({ default: m.AccountDashboard })),
);
const AccountOrders = lazy(() =>
  import('../features/account/AccountPage').then((m) => ({ default: m.AccountOrders })),
);
const AccountFavorites = lazy(() =>
  import('../features/account/AccountPage').then((m) => ({ default: m.AccountFavorites })),
);
const AccountSettings = lazy(() =>
  import('../features/account/AccountPage').then((m) => ({ default: m.AccountSettings })),
);

function PageFallback() {
  return (
    <div className="page-skeleton" role="status" aria-label="Carregando página">
      <Skeleton height={32} width="40%" />
      <Skeleton height={240} style={{ marginTop: 24 }} />
      <Skeleton height={120} style={{ marginTop: 16 }} />
    </div>
  );
}

function Lazy({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageFallback />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: (
          <Lazy>
            <HomePage />
          </Lazy>
        ),
      },
      {
        path: 'produtos',
        element: (
          <Lazy>
            <CatalogPage />
          </Lazy>
        ),
      },
      {
        path: 'produto/:id',
        element: (
          <Lazy>
            <ProductPage />
          </Lazy>
        ),
      },
      {
        path: 'checkout',
        element: (
          <Lazy>
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          </Lazy>
        ),
      },
      {
        path: 'entrar',
        element: (
          <Lazy>
            <LoginPage />
          </Lazy>
        ),
      },
      {
        path: 'minha-conta',
        element: (
          <Lazy>
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          </Lazy>
        ),
        children: [
          { index: true, element: <AccountDashboard /> },
          { path: 'pedidos', element: <AccountOrders /> },
          { path: 'favoritos', element: <AccountFavorites /> },
          { path: 'configuracoes', element: <AccountSettings /> },
        ],
      },
      {
        path: '*',
        element: (
          <main className="not-found">
            <h1>Página não encontrada</h1>
            <p>O endereço que você acessou não existe.</p>
            <a href="/" className="btn-primary">
              Voltar ao início
            </a>
          </main>
        ),
      },
    ],
  },
  {
    path: '/home',
    element: <Navigate to="/" replace />,
  },
]);
