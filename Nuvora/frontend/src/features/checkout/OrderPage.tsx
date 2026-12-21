import { Link, useParams } from 'react-router-dom';
import { useOrders } from '../orders/OrdersProvider';
import { formatCurrency, formatDate } from '../../lib/format';
import { IS_SANDBOX } from '../../lib/shop';
import type { OrderStatus, PaymentStatus } from '../../types';

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  pending: 'Pendente',
  approved: 'Aprovado',
  refused: 'Recusado',
  expired: 'Expirado',
};

const STATUS_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'pending', label: 'Pedido recebido' },
  { key: 'paid', label: 'Pagamento confirmado' },
  { key: 'processing', label: 'Em separação' },
  { key: 'shipped', label: 'Enviado' },
  { key: 'delivered', label: 'Entregue' },
];

const STATUS_ORDER: OrderStatus[] = ['pending', 'paid', 'processing', 'shipped', 'delivered'];

export function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { getOrder } = useOrders();
  const order = id ? getOrder(id) : undefined;

  if (!order) {
    return (
      <main id="main-content" className="checkout-page">
        <div className="catalog-empty">
          <h1>Pedido não encontrado</h1>
          <p>Não localizamos o pedido #{id}. Ele pode ter sido feito em outro dispositivo.</p>
          <Link to="/" className="btn-primary">Voltar ao início</Link>
        </div>
      </main>
    );
  }

  const currentIdx = STATUS_ORDER.indexOf(order.status);
  const paymentOk = order.paymentStatus === 'approved';

  return (
    <main id="main-content" className="order-page">
      <div className="order-hero">
        <h1>
          {paymentOk ? 'Pedido confirmado!' : 'Pedido registrado'}
        </h1>
        <p className="order-id">
          Pedido <strong>#{order.id}</strong> · {formatDate(order.createdAt)}
        </p>
        {IS_SANDBOX && (
          <p className="sandbox-note">Ambiente de testes — pagamento simulado.</p>
        )}
      </div>

      <div className="order-grid">
        <section className="order-card">
          <h2>Pagamento</h2>
          <p>
            <strong>{order.paymentMethod === 'pix' ? 'Pix' : order.paymentMethod === 'card' ? 'Cartão' : 'Boleto'}</strong>
            {' — '}
            <span className={`payment-badge payment-${order.paymentStatus}`}>
              {PAYMENT_LABEL[order.paymentStatus]}
            </span>
          </p>
          {order.paymentStatus === 'pending' && order.paymentMethod === 'boleto' && (
            <p className="muted">O boleto será enviado para {order.customer.email} (simulado).</p>
          )}
          {order.paymentStatus === 'pending' && order.paymentMethod === 'pix' && (
            <p className="muted">Aguardando confirmação do pagamento Pix (simulado).</p>
          )}
        </section>

        <section className="order-card">
          <h2>Rastreio</h2>
          <ol className="tracking-steps">
            {STATUS_STEPS.map((s, i) => {
              const done = currentIdx >= i;
              const current = currentIdx === i;
              return (
                <li key={s.key} className={done ? 'done' : ''} aria-current={current ? 'step' : undefined}>
                  <span className="tracking-dot" />
                  <span>{s.label}</span>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="order-card order-items-card">
          <h2>Itens</h2>
          <ul className="order-items">
            {order.items.map((i) => (
              <li key={i.id}>
                <img src={i.image} alt="" width={56} height={56} />
                <span className="order-item-name">
                  {i.quantity}× {i.name}
                </span>
                <span className="tnum">{formatCurrency(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="cart-summary-row">
            <span>Subtotal</span>
            <span className="tnum">{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="cart-summary-row cart-discount">
              <span>Desconto{order.couponCode ? ` (${order.couponCode})` : ''}</span>
              <span className="tnum">− {formatCurrency(order.discount)}</span>
            </div>
          )}
          <div className="cart-summary-row">
            <span>Frete</span>
            <span className="tnum">{order.shipping === 0 ? 'Grátis' : formatCurrency(order.shipping)}</span>
          </div>
          <div className="cart-summary-row cart-total-row">
            <span>Total</span>
            <strong className="tnum">{formatCurrency(order.total)}</strong>
          </div>
        </section>

        <section className="order-card">
          <h2>Entrega</h2>
          <p>
            {order.address.street}, {order.address.number}
            {order.address.complement ? ` — ${order.address.complement}` : ''}
            <br />
            {order.address.district} — {order.address.city}/{order.address.state}
            <br />
            CEP {order.address.cep}
          </p>
          <p className="muted">
            {order.shippingMethod === 'express' ? 'Frete expresso' : 'Frete padrão'} ·{' '}
            {order.shippingMethod === 'express' ? '1 a 3 dias úteis' : '5 a 7 dias úteis'}
          </p>
        </section>
      </div>

      <div className="form-actions order-actions">
        <Link to="/produtos" className="btn-primary">Continuar comprando</Link>
        <Link to="/" className="btn-secondary">Voltar ao início</Link>
      </div>
    </main>
  );
}
