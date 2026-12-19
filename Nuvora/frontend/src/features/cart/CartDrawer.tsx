import { Link } from 'react-router-dom';
import { useCart } from './CartProvider';
import { formatCurrency } from '../../lib/format';
import { TrashIcon, CloseIcon } from '../../components/ui/Icons';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

const FREE_SHIPPING_THRESHOLD = 299;
const SHIPPING_COST = 29.9;

export function CartDrawer() {
  const {
    items,
    count,
    total,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
  } = useCart();

  useBodyScrollLock(isOpen);

  const shippingLabel =
    total >= FREE_SHIPPING_THRESHOLD
      ? 'Grátis'
      : `${formatCurrency(SHIPPING_COST)} (faltam ${formatCurrency(FREE_SHIPPING_THRESHOLD - total)} p/ frete grátis)`;

  return (
    <>
      <div
        className={`cart-overlay ${isOpen ? 'open' : ''}`}
        onClick={closeCart}
        aria-hidden={!isOpen}
      />
      <aside
        className={`cart-drawer ${isOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Sua sacola"
        aria-hidden={!isOpen}
      >
        <div className="cart-header">
          <h2>Sua Sacola ({count})</h2>
          <button
            type="button"
            className="btn-icon"
            onClick={closeCart}
            aria-label="Fechar sacola"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">
              <p>Sua sacola está vazia.</p>
              <Link to="/produtos" className="btn-primary" onClick={closeCart}>
                Explorar Produtos
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt="" width={80} height={80} />
                <div className="cart-item-info">
                  <h4>{item.name}</h4>
                  <p className="cart-item-price">{formatCurrency(item.price)}</p>
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateQuantity(item.id, -1)}
                      aria-label="Diminuir quantidade"
                    >
                      −
                    </button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateQuantity(item.id, 1)}
                      aria-label="Aumentar quantidade"
                    >
                      +
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-remove"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remover ${item.name}`}
                >
                  <TrashIcon />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary-row">
              <span>Subtotal</span>
              <strong>{formatCurrency(total)}</strong>
            </div>
            <div className="cart-summary-row cart-shipping">
              <span>Frete</span>
              <span>{shippingLabel}</span>
            </div>
            <Link
              to="/checkout"
              className="btn-primary btn-block"
              onClick={closeCart}
            >
              Finalizar Compra
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
