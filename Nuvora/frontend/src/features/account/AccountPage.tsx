import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { Skeleton } from '../../components/ui/Skeleton';

export function AccountPage() {
  const { user, status, signOut } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <main className="account-page">
        <Skeleton height={40} width="30%" />
        <Skeleton height={200} style={{ marginTop: 24 }} />
      </main>
    );
  }

  if (status === 'unauthenticated') {
    return <Navigate to={`/entrar?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  const displayName = user?.displayName ?? 'Usuário';
  const email = user?.email ?? '';
  const photo = user?.photoURL;
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <main id="main-content" className="account-page">
      <header className="account-header">
        <div className="account-avatar">
          {photo ? (
            <img src={photo} alt="" width={64} height={64} />
          ) : (
            <span className="avatar-initials">{initials}</span>
          )}
        </div>
        <div>
          <h1>{displayName}</h1>
          <p className="muted">{email}</p>
        </div>
      </header>

      <nav className="account-tabs" aria-label="Área da conta">
        <NavLink to="/minha-conta" end className={({ isActive }) => (isActive ? 'active' : '')}>
          Dashboard
        </NavLink>
        <NavLink to="/minha-conta/pedidos" className={({ isActive }) => (isActive ? 'active' : '')}>
          Pedidos
        </NavLink>
        <NavLink to="/minha-conta/favoritos" className={({ isActive }) => (isActive ? 'active' : '')}>
          Favoritos
        </NavLink>
        <NavLink to="/minha-conta/configuracoes" className={({ isActive }) => (isActive ? 'active' : '')}>
          Configurações
        </NavLink>
      </nav>

      <div className="account-content">
        <Outlet context={{ user, signOut }} />
      </div>
    </main>
  );
}

export function AccountDashboard() {
  const { user } = useAuth();
  return (
    <section>
      <h2>Olá, {user?.displayName?.split(' ')[0] ?? 'bem-vindo'}!</h2>
      <p className="muted">Acompanhe seus pedidos e favoritos por aqui.</p>
      <div className="account-cards">
        <div className="account-card">
          <h3>Pedidos recentes</h3>
          <p className="muted">Nenhum pedido ainda. Explore a coleção!</p>
        </div>
      </div>
    </section>
  );
}

export function AccountOrders() {
  return (
    <section>
      <h2>Meus pedidos</h2>
      <p className="muted">Quando você finalizar uma compra, os pedidos aparecerão aqui.</p>
    </section>
  );
}

export function AccountFavorites() {
  return (
    <section>
      <h2>Favoritos</h2>
      <p className="muted">Seus produtos favoritos aparecerão aqui.</p>
      {/* Lista real via useFavorites + ProductCard pode ser adicionada */}
    </section>
  );
}

export function AccountSettings() {
  const { user, signOut } = useAuth();
  return (
    <section>
      <h2>Configurações</h2>
      <div className="settings-list">
        <div className="settings-item">
          <span>Nome</span>
          <strong>{user?.displayName ?? '—'}</strong>
        </div>
        <div className="settings-item">
          <span>E-mail</span>
          <strong>{user?.email ?? '—'}</strong>
        </div>
      </div>
      <button type="button" className="btn-secondary" onClick={() => void signOut()}>
        Sair da conta
      </button>
    </section>
  );
}
