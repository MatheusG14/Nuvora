import { useMemo, useState, type FormEvent } from 'react';
import { formatCurrency, formatDate } from '../../lib/format';
import { PRODUCTS } from '../../data/products';
import { COUPONS } from '../../lib/shop';
import { useOrders } from '../orders/OrdersProvider';
import type { OrderStatus, PaymentStatus } from '../../types';

/* Painel administrativo SIMULADO.
   Em produção, o acesso deve ser validado no servidor (role 'admin' no Firebase
   + Firestore rules). Aqui usamos uma senha de demonstração guardada apenas
   na sessão do navegador. */
const ADMIN_PASSWORD = 'admin123';
const SESSION_KEY = 'nuvora_admin_session';

type Tab = 'overview' | 'orders' | 'products' | 'customers' | 'coupons';

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Visão geral' },
  { id: 'orders', label: 'Pedidos' },
  { id: 'products', label: 'Produtos' },
  { id: 'customers', label: 'Clientes' },
  { id: 'coupons', label: 'Cupons' },
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Aguardando',
  paid: 'Pago',
  processing: 'Em separação',
  shipped: 'Enviado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
};

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  pending: 'Pendente',
  approved: 'Aprovado',
  refused: 'Recusado',
  expired: 'Expirado',
};

function isAdminSession(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function AdminPage() {
  const [unlocked, setUnlocked] = useState(isAdminSession);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('overview');
  const { orders } = useOrders();

  const customers = useMemo(() => {
    const map = new Map<string, { name: string; email: string; orders: number; total: number }>();
    for (const o of orders) {
      const key = o.customer.email.toLowerCase();
      const c = map.get(key) ?? { name: o.customer.name, email: o.customer.email, orders: 0, total: 0 };
      c.orders += 1;
      c.total += o.total;
      map.set(key, c);
    }
    return [...map.values()].sort((a, b) => b.total - a.total);
  }, [orders]);

  if (!unlocked) {
    const handleLogin = (e: FormEvent) => {
      e.preventDefault();
      if (password === ADMIN_PASSWORD) {
        try {
          sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // ignore
        }
        setUnlocked(true);
      } else {
        setError('Senha incorreta.');
      }
    };

    return (
      <main id="main-content" className="login-page">
        <div className="login-card">
          <h1>Painel administrativo</h1>
          <p className="login-subtitle">
            Área restrita. Em produção, o acesso é validado no servidor.
          </p>
          <form onSubmit={handleLogin} className="auth-form" noValidate>
            <div className="form-field">
              <label htmlFor="admin-pass">Senha de demonstração</label>
              <input
                id="admin-pass"
                type="password"
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="admin123"
              />
            </div>
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="btn-primary btn-block">
              Entrar
            </button>
            <p className="field-hint" style={{ textAlign: 'center' }}>
              Acesso simulado — use a senha <code>admin123</code>.
            </p>
          </form>
        </div>
      </main>
    );
  }

  const paidOrders = orders.filter((o) => o.paymentStatus === 'approved');
  const revenue = paidOrders.reduce((a, o) => a + o.total, 0);
  const avgTicket = paidOrders.length ? revenue / paidOrders.length : 0;
  const lowStock = PRODUCTS.filter((p) => !p.inStock || (p.stock !== undefined && p.stock <= 5));

  return (
    <main id="main-content" className="admin-page">
      <header className="admin-header">
        <div>
          <h1>Painel Nuvora</h1>
          <p className="muted">Administração da loja — dados simulados (sandbox)</p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            try {
              sessionStorage.removeItem(SESSION_KEY);
            } catch {
              // ignore
            }
            setUnlocked(false);
          }}
        >
          Sair
        </button>
      </header>

      <nav className="admin-tabs" aria-label="Seções do painel">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={tab === t.id ? 'active' : ''}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'overview' && (
        <section className="admin-section">
          <div className="admin-stats">
            <div className="admin-stat">
              <span className="muted">Receita (pedidos pagos)</span>
              <strong className="tnum">{formatCurrency(revenue)}</strong>
            </div>
            <div className="admin-stat">
              <span className="muted">Pedidos</span>
              <strong className="tnum">{orders.length}</strong>
            </div>
            <div className="admin-stat">
              <span className="muted">Ticket médio</span>
              <strong className="tnum">{formatCurrency(avgTicket)}</strong>
            </div>
            <div className="admin-stat">
              <span className="muted">Alertas de estoque</span>
              <strong className="tnum">{lowStock.length}</strong>
            </div>
          </div>
          <h2>Pedidos por status</h2>
          <ul className="admin-status-list">
            {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => (
              <li key={s}>
                <span>{STATUS_LABEL[s]}</span>
                <strong className="tnum">{orders.filter((o) => o.status === s).length}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'orders' && (
        <section className="admin-section">
          <h2>Pedidos ({orders.length})</h2>
          {orders.length === 0 ? (
            <p className="muted">Nenhum pedido registrado ainda.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Data</th>
                    <th>Status</th>
                    <th>Pagamento</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>#{o.id}</td>
                      <td>{o.customer.name}</td>
                      <td>{formatDate(o.createdAt)}</td>
                      <td>{STATUS_LABEL[o.status]}</td>
                      <td>{PAYMENT_LABEL[o.paymentStatus]}</td>
                      <td className="tnum">{formatCurrency(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'products' && (
        <section className="admin-section">
          <h2>Produtos ({PRODUCTS.length})</h2>
          {lowStock.length > 0 && (
            <p className="admin-warning">
              {lowStock.length} produto(s) com estoque baixo ou esgotado.
            </p>
          )}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th>Preço</th>
                  <th>Estoque</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {PRODUCTS.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td className="tnum">{formatCurrency(p.price)}</td>
                    <td className="tnum">{p.stock ?? '—'}</td>
                    <td>{p.inStock ? 'Ativo' : 'Esgotado'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'customers' && (
        <section className="admin-section">
          <h2>Clientes ({customers.length})</h2>
          {customers.length === 0 ? (
            <p className="muted">Nenhum cliente ainda — os clientes são derivados dos pedidos.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>E-mail</th>
                    <th>Pedidos</th>
                    <th>Total gasto</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.email}>
                      <td>{c.name}</td>
                      <td>{c.email}</td>
                      <td className="tnum">{c.orders}</td>
                      <td className="tnum">{formatCurrency(c.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'coupons' && (
        <section className="admin-section">
          <h2>Cupons</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Tipo</th>
                  <th>Valor</th>
                  <th>Mínimo</th>
                  <th>Descrição</th>
                </tr>
              </thead>
              <tbody>
                {COUPONS.map((c) => (
                  <tr key={c.code}>
                    <td><code>{c.code}</code></td>
                    <td>{c.type === 'percent' ? 'Percentual' : c.type === 'fixed' ? 'Valor fixo' : 'Frete grátis'}</td>
                    <td className="tnum">
                      {c.type === 'percent' ? `${c.value}%` : c.type === 'fixed' ? formatCurrency(c.value) : '—'}
                    </td>
                    <td className="tnum">{c.minSubtotal ? formatCurrency(c.minSubtotal) : '—'}</td>
                    <td>{c.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="field-hint">
            Cupons de teste: <code>BEMVINDO10</code>, <code>NUVORA50</code>, <code>FRETEGRATIS</code>.
          </p>
        </section>
      )}
    </main>
  );
}

