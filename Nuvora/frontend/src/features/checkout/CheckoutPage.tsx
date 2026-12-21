import { useState, useEffect, useRef, type FormEvent, type HTMLAttributes } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../cart/CartProvider';
import { useAuth } from '../auth/AuthProvider';
import { useOrders } from '../orders/OrdersProvider';
import { useToast } from '../toast/ToastProvider';
import { formatCurrency } from '../../lib/format';
import {
  isValidCpf,
  isValidEmail,
  isValidCep,
  isValidLuhn,
  maskCpf,
  maskPhone,
  maskCep,
  maskCardNumber,
  maskCardExpiry,
} from '../../lib/validators';
import { fetchAddressByCep } from '../../lib/cep';
import {
  IS_SANDBOX,
  createOrder,
  getShippingOptions,
  simulatePayment,
} from '../../lib/shop';
import type { PaymentMethod, ShippingOption } from '../../types';

interface CheckoutForm {
  email: string;
  name: string;
  cpf: string;
  phone: string;
  cep: string;
  street: string;
  number: string;
  district: string;
  city: string;
  state: string;
  complement: string;
  shippingMethod: 'standard' | 'express';
  paymentMethod: PaymentMethod;
  cardNumber: string;
  cardName: string;
  cardExpiry: string;
  cardCvv: string;
}

const INITIAL: CheckoutForm = {
  email: '',
  name: '',
  cpf: '',
  phone: '',
  cep: '',
  street: '',
  number: '',
  district: '',
  city: '',
  state: '',
  complement: '',
  shippingMethod: 'standard',
  paymentMethod: 'pix',
  cardNumber: '',
  cardName: '',
  cardExpiry: '',
  cardCvv: '',
};

const STEPS = [1, 2, 3, 4, 5];
const STEP_TITLES = ['', 'Identificação', 'Endereço', 'Entrega', 'Pagamento', 'Revisão'];

export function CheckoutPage() {
  const { items, total, couponCode, coupon, clearCart, clearCoupon } = useCart();
  const { user } = useAuth();
  const { orders, addOrder } = useOrders();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [data, setData] = useState<CheckoutForm>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [cepLoading, setCepLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef(
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `key-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  useEffect(() => {
    if (user) {
      setData((prev) => ({
        ...prev,
        email: user.email ?? prev.email,
        name: user.displayName ?? prev.name,
      }));
    }
  }, [user]);

  const subtotal = total;
  const discount = coupon?.valid ? coupon.discount : 0;
  const freeShipCoupon = Boolean(coupon?.valid && coupon.freeShipping);
  const shippingOptions = getShippingOptions(subtotal, freeShipCoupon);
  const shipping =
    shippingOptions.find((o) => o.id === data.shippingMethod)?.price ?? 0;
  const orderTotal = Math.max(0, subtotal - discount + shipping);

  if (items.length === 0 && step < 5) {
    return (
      <main id="main-content" className="checkout-page">
        <div className="catalog-empty">
          <h1>Sua sacola está vazia</h1>
          <p>Adicione produtos antes de finalizar a compra.</p>
          <Link to="/produtos" className="btn-primary">
            Explorar coleção
          </Link>
        </div>
      </main>
    );
  }

  const setField = (key: keyof CheckoutForm, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleCepBlur = async () => {
    const clean = data.cep.replace(/\D/g, '');
    if (!isValidCep(clean)) return;
    setCepLoading(true);
    const addr = await fetchAddressByCep(clean);
    setCepLoading(false);
    if (addr) {
      setData((prev) => ({
        ...prev,
        street: addr.address || prev.street,
        district: addr.bairro || prev.district,
        city: addr.city || prev.city,
        state: addr.state || prev.state,
      }));
    } else {
      setErrors((prev) => ({ ...prev, cep: 'CEP não encontrado' }));
    }
  };

  const goNext = () => setStep((s) => Math.min(5, s + 1));
  const goBack = () => setStep((s) => Math.max(1, s - 1));

  const handleStep1 = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!isValidEmail(data.email)) errs.email = 'Informe um e-mail válido';
    if (data.name.trim().length < 3) errs.name = 'Informe seu nome completo';
    if (!isValidCpf(data.cpf)) errs.cpf = 'CPF inválido';
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    goNext();
  };

  const handleStep2 = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!isValidCep(data.cep)) errs.cep = 'CEP inválido';
    if (data.street.trim().length < 3) errs.street = 'Informe o endereço';
    if (!data.number.trim()) errs.number = 'Informe o número';
    if (!data.city.trim()) errs.city = 'Informe a cidade';
    if (data.state.trim().length !== 2) errs.state = 'Informe a UF';
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    goNext();
  };

  const handleStep3 = () => goNext();

  const handleStep4 = (e: FormEvent) => {
    e.preventDefault();
    if (data.paymentMethod === 'card') {
      const errs: Record<string, string> = {};
      if (!isValidLuhn(data.cardNumber)) errs.cardNumber = 'Número de cartão inválido';
      if (!data.cardName.trim()) errs.cardName = 'Nome no cartão obrigatório';
      if (data.cardExpiry.replace(/\D/g, '').length < 4) errs.cardExpiry = 'Validade inválida';
      if (data.cardCvv.replace(/\D/g, '').length < 3) errs.cardCvv = 'CVV inválido';
      if (Object.keys(errs).length) {
        setErrors(errs);
        return;
      }
    }
    goNext();
  };

  const handleConfirm = async () => {
    if (submitting) return; // evita pedido duplicado por clique repetido
    setSubmitting(true);

    const cardLast4 = data.cardNumber.replace(/\D/g, '').slice(-4);
    const payment = simulatePayment(data.paymentMethod, cardLast4);

    if (payment.status === 'refused') {
      setSubmitting(false);
      showToast(payment.message, 'warning');
      setStep(4);
      return;
    }

    const result = await createOrder({
      items: items.map((i) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        image: i.image,
      })),
      couponCode: coupon?.valid ? couponCode : undefined,
      shippingMethod: data.shippingMethod,
      paymentMethod: data.paymentMethod,
      customer: {
        name: data.name.trim(),
        email: data.email.trim(),
        phone: data.phone,
      },
      address: {
        cep: data.cep,
        street: data.street,
        number: data.number,
        district: data.district,
        city: data.city,
        state: data.state,
        complement: data.complement || undefined,
      },
      idempotencyKey: idempotencyKey.current,
    });

    setSubmitting(false);

    if (result.error || !result.order) {
      showToast(result.error ?? 'Não foi possível finalizar o pedido.', 'warning');
      return;
    }

    const order = {
      ...result.order,
      paymentStatus: payment.status,
      status: payment.status === 'approved' ? ('paid' as const) : ('pending' as const),
    };

    const added = addOrder(order);
    if (!added) {
      // duplicado por idempotencyKey — redireciona para o pedido já registrado
      const existing = orders.find((o) => o.idempotencyKey === order.idempotencyKey);
      clearCart();
      clearCoupon();
      if (existing) navigate(`/pedido/${existing.id}`, { replace: true });
      return;
    }

    clearCart();
    clearCoupon();
    showToast(payment.message, 'success');
    navigate(`/pedido/${order.id}`, { replace: true });
  };

  return (
    <main id="main-content" className="checkout-page">
      <h1>Checkout</h1>
      {IS_SANDBOX && (
        <p className="sandbox-note" role="note">
          Ambiente de testes: pagamentos e frete são simulados. Nenhum dado de cartão é armazenado.
        </p>
      )}
      <div className="checkout-steps" aria-label="Progresso do pedido">
        {STEPS.map((s) => (
          <div
            key={s}
            className={`checkout-step ${step >= s ? 'active' : ''}`}
            aria-current={step === s ? 'step' : undefined}
          >
            {s}
          </div>
        ))}
      </div>
      <p className="checkout-step-title">{STEP_TITLES[step]}</p>

      <div className="checkout-layout">
        <div className="checkout-forms">
          {step === 1 && (
            <form onSubmit={handleStep1} noValidate>
              <Field label="E-mail" id="email" type="email" autoComplete="email" inputMode="email" value={data.email} error={errors.email} onChange={(v) => setField('email', v)} />
              <Field label="Nome completo" id="name" autoComplete="name" value={data.name} error={errors.name} onChange={(v) => setField('name', v)} />
              <Field label="CPF" id="cpf" inputMode="numeric" autoComplete="off" value={data.cpf} error={errors.cpf} onChange={(v) => setField('cpf', maskCpf(v))} />
              <Field label="Telefone" id="phone" type="tel" inputMode="tel" autoComplete="tel" value={data.phone} error={errors.phone} onChange={(v) => setField('phone', maskPhone(v))} />
              <button type="submit" className="btn-primary btn-block">Continuar</button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleStep2} noValidate>
              <Field label="CEP" id="cep" inputMode="numeric" autoComplete="postal-code" value={data.cep} error={errors.cep} onChange={(v) => setField('cep', maskCep(v))} onBlur={() => void handleCepBlur()} hint={cepLoading ? 'Buscando endereço…' : undefined} />
              <Field label="Endereço" id="street" autoComplete="street-address" value={data.street} error={errors.street} onChange={(v) => setField('street', v)} />
              <div className="form-row">
                <Field label="Número" id="number" value={data.number} error={errors.number} onChange={(v) => setField('number', v)} />
                <Field label="Complemento" id="complement" value={data.complement} onChange={(v) => setField('complement', v)} />
              </div>
              <Field label="Bairro" id="district" value={data.district} onChange={(v) => setField('district', v)} />
              <div className="form-row">
                <Field label="Cidade" id="city" autoComplete="address-level2" value={data.city} error={errors.city} onChange={(v) => setField('city', v)} />
                <Field label="UF" id="state" autoComplete="address-level1" value={data.state} error={errors.state} onChange={(v) => setField('state', v.slice(0, 2).toUpperCase())} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={goBack}>Voltar</button>
                <button type="submit" className="btn-primary">Continuar</button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div>
              <h2>Entrega</h2>
              <div className="shipping-options">
                {shippingOptions.map((opt: ShippingOption) => (
                  <label
                    key={opt.id}
                    className={`pay-option shipping-option ${data.shippingMethod === opt.id ? 'active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={data.shippingMethod === opt.id}
                      onChange={() => setField('shippingMethod', opt.id)}
                    />
                    <span className="shipping-option-info">
                      <strong>{opt.label}</strong>
                      <span className="muted">{opt.etaDays}</span>
                    </span>
                    <span className="tnum">{opt.price === 0 ? 'Grátis' : formatCurrency(opt.price)}</span>
                  </label>
                ))}
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={goBack}>Voltar</button>
                <button type="button" className="btn-primary" onClick={handleStep3}>Continuar</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <form onSubmit={handleStep4} noValidate>
              <h2>Pagamento</h2>
              <div className="payment-methods">
                <label className={`pay-option ${data.paymentMethod === 'pix' ? 'active' : ''}`}>
                  <input type="radio" name="payment" checked={data.paymentMethod === 'pix'} onChange={() => setField('paymentMethod', 'pix')} />
                  Pix
                </label>
                <label className={`pay-option ${data.paymentMethod === 'card' ? 'active' : ''}`}>
                  <input type="radio" name="payment" checked={data.paymentMethod === 'card'} onChange={() => setField('paymentMethod', 'card')} />
                  Cartão
                </label>
                <label className={`pay-option ${data.paymentMethod === 'boleto' ? 'active' : ''}`}>
                  <input type="radio" name="payment" checked={data.paymentMethod === 'boleto'} onChange={() => setField('paymentMethod', 'boleto')} />
                  Boleto
                </label>
              </div>
              {data.paymentMethod === 'card' && (
                <>
                  {/* Sandbox: dados de cartão existem apenas em estado efêmero e nunca são persistidos */}
                  <Field label="Número do cartão" id="cardNumber" inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" value={data.cardNumber} error={errors.cardNumber} onChange={(v) => setField('cardNumber', maskCardNumber(v))} />
                  <Field label="Nome no cartão" id="cardName" autoComplete="cc-name" value={data.cardName} error={errors.cardName} onChange={(v) => setField('cardName', v)} />
                  <div className="form-row">
                    <Field label="Validade" id="cardExpiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" value={data.cardExpiry} error={errors.cardExpiry} onChange={(v) => setField('cardExpiry', maskCardExpiry(v))} />
                    <Field label="CVV" id="cardCvv" inputMode="numeric" autoComplete="cc-csc" value={data.cardCvv} error={errors.cardCvv} onChange={(v) => setField('cardCvv', v.replace(/\D/g, '').slice(0, 4))} />
                  </div>
                  <p className="field-hint">Teste: cartão terminado em 0000 é recusado (sandbox).</p>
                </>
              )}
              {data.paymentMethod === 'boleto' && (
                <p className="field-hint">O boleto será gerado e enviado para {data.email || 'seu e-mail'} (simulado).</p>
              )}
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={goBack}>Voltar</button>
                <button type="submit" className="btn-primary">Revisar pedido</button>
              </div>
            </form>
          )}

          {step === 5 && (
            <div className="checkout-review">
              <h2>Revisão</h2>
              <p><strong>Cliente:</strong> {data.name} ({data.email})</p>
              <p>
                <strong>Entrega:</strong> {data.street}, {data.number}
                {data.complement ? ` — ${data.complement}` : ''} — {data.district},{' '}
                {data.city}/{data.state} · {data.cep}
              </p>
              <p>
                <strong>Frete:</strong>{' '}
                {shippingOptions.find((o) => o.id === data.shippingMethod)?.label} (
                {shippingOptions.find((o) => o.id === data.shippingMethod)?.etaDays})
              </p>
              <p>
                <strong>Pagamento:</strong>{' '}
                {data.paymentMethod === 'pix' ? 'Pix' : data.paymentMethod === 'card' ? 'Cartão' : 'Boleto'}
              </p>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={goBack} disabled={submitting}>Voltar</button>
                <button type="button" className="btn-primary" onClick={() => void handleConfirm()} disabled={submitting}>
                  {submitting ? 'Processando…' : `Confirmar pedido · ${formatCurrency(orderTotal)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="checkout-summary">
          <h3>Resumo do pedido</h3>
          <ul>
            {items.map((i) => (
              <li key={i.id}>
                <span>{i.quantity}× {i.name}</span>
                <span className="tnum">{formatCurrency(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="cart-summary-row">
            <span>Subtotal</span>
            <span className="tnum">{formatCurrency(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="cart-summary-row cart-discount">
              <span>Desconto{couponCode ? ` (${couponCode})` : ''}</span>
              <span className="tnum">− {formatCurrency(discount)}</span>
            </div>
          )}
          <div className="cart-summary-row">
            <span>Frete</span>
            <span className="tnum">
              {shipping === 0 ? 'Grátis' : formatCurrency(shipping)}
            </span>
          </div>
          <div className="checkout-total">
            <span>Total</span>
            <strong className="tnum">{formatCurrency(orderTotal)}</strong>
          </div>
        </aside>
      </div>
    </main>
  );
}

function Field({
  label,
  id,
  error,
  hint,
  onChange,
  ...rest
}: {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  type?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode'];
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <div className={`form-field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        {...rest}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
      />
      {hint && !error && <span id={`${id}-hint`} className="field-hint">{hint}</span>}
      {error && (
        <span id={`${id}-err`} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
