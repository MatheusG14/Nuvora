import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from './AuthProvider';
import { Skeleton } from '../../components/ui/Skeleton';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="page-skeleton" role="status" aria-label="Carregando">
        <Skeleton height={48} width="40%" />
        <Skeleton height={200} style={{ marginTop: 24 }} />
        <Skeleton height={120} style={{ marginTop: 16 }} />
      </div>
    );
  }

  if (status === 'unauthenticated') {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/entrar?redirect=${redirect}`} replace />;
  }

  return <>{children}</>;
}
