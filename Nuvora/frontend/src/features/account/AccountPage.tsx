import { useMemo, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { useOrders } from '../orders/OrdersProvider';
import { useFavorites } from '../favorites/FavoritesProvider';
import { useToast } from '../toast/ToastProvider';
import { PRODUCTS } from '../../data/products';
import { ProductCard } from '../catalog/ProductCard';
import { formatCurrency, formatDate } from '../../lib/format';
import { Skeleton } from '../../components/ui/Skeleton';
import type { Address, Order, OrderStatus } from '../../types';
import { maskCep } from '../../lib/validators';

const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Aguardando',
  paid: 'Pago',
  processing: 'Em separação',
  shipped: 'Enviado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
};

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

/** Pedidos do usuário logado — casa pelo e-mail usado no checkout. */
function useUserOrders(): Order[] {
  const { orders } = useOrders();
  const { user } = useAuth();
  const email = user?.email?.toLowerCase();
  return useMemo(
    () =>
      orders
        .filter((o) => email && o.customer.email.toLowerCase() === email)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [orders, email],
  );
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`order-status order-status-${status}`}>{ORDER_STATUS_LABEL[status]}</span>;
}

export function AccountDashboard() {
  const { user } = useAuth();
  const orders = useUserOrders();
  const { favorites } = useFavorites();
  const recent = orders.slice(0, 3);

  return (
    <section>
      <h2>Olá, {user?.displayName?.split(' ')[0] ?? 'bem-vindo'}!</h2>
      <p className="muted">Acompanhe seus pedidos e favoritos por aqui.</p>
      <div className="account-cards">
        <Link to="/minha-conta/pedidos" className="account-card account-card-link">
          <h3>Pedidos</h3>
          <p className="account-card-stat">{orders.length}</p>
          <p className="muted">{orders.length === 1 ? 'pedido realizado' : 'pedidos realizados'}</p>
        </Link>
        <Link to="/minha-conta/favoritos" className="account-card account-card-link">
          <h3>Favoritos</h3>
          <p className="account-card-stat">{favorites.length}</p>
          <p className="muted">{favorites.length === 1 ? 'produto salvo' : 'produtos salvos'}</p>
        </Link>
      </div>

      {recent.length > 0 && (
        <div className="account-section">
          <h3>Pedidos recentes</h3>
          <ul className="account-order-list">
            {recent.map((o) => (
              <li key={o.id}>
                <Link to={`/pedido/${o.id}`} className="account-order-item">
                  <span>
                    <strong>#{o.id}</strong>
                    <span className="muted"> · {formatDate(o.createdAt)}</span>
                  </span>
                  <span className="account-order-meta">
                    <OrderStatusBadge status={o.status} />
                    <span className="tnum">{formatCurrency(o.total)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Link to="/produtos" className="btn-primary">
        Explorar coleção
      </Link>
    </section>
  );
}

export function AccountOrders() {
  const orders = useUserOrders();

  if (orders.length === 0) {
    return (
      <section>
        <h2>Meus pedidos</h2>
        <div className="catalog-empty">
          <p>Você ainda não fez nenhum pedido.</p>
          <Link to="/produtos" className="btn-primary">Explorar coleção</Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h2>Meus pedidos</h2>
      <ul className="account-order-list">
        {orders.map((o) => (
          <li key={o.id}>
            <Link to={`/pedido/${o.id}`} className="account-order-item">
              <span className="account-order-main">
                <strong>#{o.id}</strong>
                <span className="muted">
                  {' '}
                  · {formatDate(o.createdAt)} · {o.items.reduce((a, i) => a + i.quantity, 0)}{' '}
                  {o.items.reduce((a, i) => a + i.quantity, 0) === 1 ? 'item' : 'itens'}
                </span>
              </span>
              <span className="account-order-meta">
                <OrderStatusBadge status={o.status} />
                <span className="tnum">{formatCurrency(o.total)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AccountFavorites() {
  const { favorites } = useFavorites();
  const items = useMemo(
    () => PRODUCTS.filter((p) => favorites.includes(p.id)),
    [favorites],
  );

  if (items.length === 0) {
    return (
      <section>
        <h2>Favoritos</h2>
        <div className="catalog-empty">
          <p>Sua lista de favoritos está vazia. Toque no coração dos produtos para salvá-los.</p>
          <Link to="/produtos" className="btn-primary">Explorar coleção</Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h2>Favoritos</h2>
      <div className="product-grid">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

/* ---------- Configurações ---------- */

const ADDRESSES_KEY = 'nuvora_addresses';

function loadAddresses(): Address[] {
  try {
    const raw = localStorage.getItem(ADDRESSES_KEY);
    return raw ? (JSON.parse(raw) as Address[]) : [];
  } catch {
    return [];
  }
}

function saveAddresses(list: Address[]) {
  try {
    localStorage.setItem(ADDRESSES_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function AccountSettings() {
  const { user, signOut, updateProfileName, changePassword, isLocalAccount } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.displayName ?? '');
  const [addresses, setAddresses] = useState<Address[]>(loadAddresses);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addr, setAddr] = useState<Address>({ cep: '', street: '', number: '', district: '', city: '', state: '' });
  const [addrError, setAddrError] = useState('');
  const [pwd, setPwd] = useState({ current: '', next: '' });
  const [pwdError, setPwdError] = useState('');

  const handleNameSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      showToast('Informe um nome válido.', 'warning');
      return;
    }
    updateProfileName(name);
  };

  const handleAddrSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (addr.cep.replace(/\D/g, '').length !== 8 || !addr.street || !addr.number || !addr.city || addr.state.length !== 2) {
      setAddrError('Preencha CEP, endereço, número, cidade e UF corretamente.');
      return;
    }
    const next = [...addresses, addr];
    setAddresses(next);
    saveAddresses(next);
    setAddr({ cep: '', street: '', number: '', district: '', city: '', state: '' });
    setShowAddrForm(false);
    setAddrError('');
    showToast('Endereço salvo.', 'success');
  };

  const removeAddress = (index: number) => {
    const next = addresses.filter((_, i) => i !== index);
    setAddresses(next);
    saveAddresses(next);
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPwdError('');
    const res = await changePassword(pwd.current, pwd.next);
    if (res.ok) {
      setPwd({ current: '', next: '' });
    } else {
      setPwdError(res.error ?? 'Não foi possível alterar a senha.');
    }
  };

  return (
    <section className="settings-page">
      <h2>Configurações</h2>

      <div className="settings-section">
        <h3>Perfil</h3>
        <form onSubmit={handleNameSubmit} className="settings-form">
          <div className="form-field">
            <label htmlFor="set-name">Nome</label>
            <input id="set-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="form-field">
            <label htmlFor="set-email">E-mail</label>
            <input id="set-email" value={user?.email ?? ''} disabled />
          </div>
          <button type="submit" className="btn-secondary">Salvar nome</button>
        </form>
      </div>

      <div className="settings-section">
        <h3>Endereços salvos</h3>
        {addresses.length === 0 && !showAddrForm && (
          <p className="muted">Nenhum endereço salvo ainda.</p>
        )}
        <ul className="address-list">
          {addresses.map((a, i) => (
            <li key={i} className="address-item">
              <div>
                <strong>
                  {a.street}, {a.number}
                </strong>
                <span className="muted">
                  {' '}
                  — {a.district}, {a.city}/{a.state} · CEP {maskCep(a.cep)}
                </span>
              </div>
              <button type="button" className="btn-icon" onClick={() => removeAddress(i)} aria-label="Remover endereço">
                ×
              </button>
            </li>
          ))}
        </ul>
        {showAddrForm ? (
          <form onSubmit={handleAddrSubmit} className="settings-form" noValidate>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="addr-cep">CEP</label>
                <input id="addr-cep" inputMode="numeric" value={addr.cep} onChange={(e) => setAddr({ ...addr, cep: maskCep(e.target.value) })} />
              </div>
              <div className="form-field">
                <label htmlFor="addr-number">Número</label>
                <input id="addr-number" value={addr.number} onChange={(e) => setAddr({ ...addr, number: e.target.value })} />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="addr-street">Endereço</label>
              <input id="addr-street" value={addr.street} onChange={(e) => setAddr({ ...addr, street: e.target.value })} />
            </div>
            <div className="form-field">
              <label htmlFor="addr-district">Bairro</label>
              <input id="addr-district" value={addr.district} onChange={(e) => setAddr({ ...addr, district: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="addr-city">Cidade</label>
                <input id="addr-city" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} />
              </div>
              <div className="form-field">
                <label htmlFor="addr-state">UF</label>
                <input id="addr-state" maxLength={2} value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value.toUpperCase() })} />
              </div>
            </div>
            {addrError && <p className="field-error" role="alert">{addrError}</p>}
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowAddrForm(false)}>Cancelar</button>
              <button type="submit" className="btn-primary">Salvar endereço</button>
            </div>
          </form>
        ) : (
          <button type="button" className="btn-secondary" onClick={() => setShowAddrForm(true)}>
            + Adicionar endereço
          </button>
        )}
      </div>

      {isLocalAccount && (
        <div className="settings-section">
          <h3>Segurança</h3>
          <form onSubmit={handlePasswordSubmit} className="settings-form" noValidate>
            <div className="form-field">
              <label htmlFor="pwd-current">Senha atual</label>
              <input id="pwd-current" type="password" autoComplete="current-password" value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} />
            </div>
            <div className="form-field">
              <label htmlFor="pwd-next">Nova senha</label>
              <input id="pwd-next" type="password" autoComplete="new-password" placeholder="Mínimo de 6 caracteres" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} />
            </div>
            {pwdError && <p className="field-error" role="alert">{pwdError}</p>}
            <button type="submit" className="btn-secondary">Alterar senha</button>
          </form>
        </div>
      )}

      <button type="button" className="btn-danger" onClick={() => void signOut()}>
        Sair da conta
      </button>
    </section>
  );
}

