import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from './CartProvider';
import { formatCurrency } from '../../lib/format';
import { getShippingOptions } from '../../lib/shop';
import { TrashIcon, CloseIcon } from '../../components/ui/Icons';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export function CartDrawer() {
  const {
    items,
    count,
    total,
    couponCode,
    coupon,
    applyCouponCode,
    clearCoupon,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
  } = useCart();
  const [couponInput, setCouponInput] = useState('');

  useBodyScrollLock(isOpen);

  const discount = coupon?.valid ? coupon.discount : 0;
  const freeShipping = Boolean(coupon?.valid && coupon.freeShipping);
  const shippingOption = getShippingOptions(total, freeShipping)[0];
  const estimatedTotal = Math.max(0, total - discount + shippingOption.price);

  const shippingLabel =
    shippingOption.price === 0
      ? 'Grátis'
      : `${formatCurrency(shippingOption.price)} (frete padrão)`;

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
            <div className="coupon-row">
              {couponCode ? (
                <div className="coupon-applied">
                  <span>
                    Cupom <strong>{couponCode}</strong> aplicado
                  </span>
                  <button type="button" onClick={clearCoupon} aria-label="Remover cupom">
                    ×
                  </button>
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    className="coupon-input"
                    placeholder="Cupom de desconto"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    aria-label="Código do cupom"
                  />
                  <button
                    type="button"
                    className="btn-secondary coupon-btn"
                    onClick={() => {
                      applyCouponCode(couponInput);
                      setCouponInput('');
                    }}
                  >
                    Aplicar
                  </button>
                </>
              )}
            </div>
            <div className="cart-summary-row">
              <span>Subtotal</span>
              <strong className="tnum">{formatCurrency(total)}</strong>
            </div>
            {discount > 0 && (
              <div className="cart-summary-row cart-discount">
                <span>Desconto</span>
                <span className="tnum">− {formatCurrency(discount)}</span>
              </div>
            )}
            <div className="cart-summary-row cart-shipping">
              <span>Frete (estimado)</span>
              <span>{shippingLabel}</span>
            </div>
            <div className="cart-summary-row cart-total-row">
              <span>Total estimado</span>
              <strong className="tnum">{formatCurrency(estimatedTotal)}</strong>
            </div>
            <p className="cart-shipping-note">
              Frete e total finais calculados no checkout.
            </p>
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
