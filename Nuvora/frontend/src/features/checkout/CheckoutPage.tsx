import { useState, useEffect, type FormEvent, type HTMLAttributes } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useCart } from '../cart/CartProvider';
import { useAuth } from '../auth/AuthProvider';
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
import { CheckIcon } from '../../components/ui/Icons';

interface CheckoutForm {
  email: string;
  name: string;
  cpf: string;
  phone: string;
  cep: string;
  address: string;
  number: string;
  bairro: string;
  city: string;
  state: string;
  paymentMethod: 'pix' | 'card';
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
  address: '',
  number: '',
  bairro: '',
  city: '',
  state: '',
  paymentMethod: 'pix',
  cardNumber: '',
  cardName: '',
  cardExpiry: '',
  cardCvv: '',
};

export function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<CheckoutForm>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [cepLoading, setCepLoading] = useState(false);
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    if (user) {
      setData((prev) => ({
        ...prev,
        email: user.email ?? prev.email,
        name: user.displayName ?? prev.name,
      }));
    }
  }, [user]);

  if (items.length === 0 && step < 5) {
    return <Navigate to="/produtos" replace />;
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
        address: addr.address || prev.address,
        bairro: addr.bairro || prev.bairro,
        city: addr.city || prev.city,
        state: addr.state || prev.state,
      }));
    } else {
      setErrors((prev) => ({ ...prev, cep: 'CEP não encontrado' }));
    }
  };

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
    setStep(2);
  };

  const handleStep2 = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!isValidCep(data.cep)) errs.cep = 'CEP inválido';
    if (data.address.trim().length < 3) errs.address = 'Informe o endereço';
    if (!data.number.trim()) errs.number = 'Informe o número';
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setStep(3);
  };

  const handleStep3 = (e: FormEvent) => {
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
    // TODO: integrar gateway de pagamento (Stripe / Mercado Pago)
    // Nunca persistir cardNumber / cardCvv
    setStep(4);
  };

  const handleConfirm = () => {
    const id = `NV-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderId(id);
    clearCart();
    setStep(5);
  };

  if (step === 5) {
    return (
      <main id="main-content" className="checkout-success">
        <CheckIcon />
        <h1>Pedido confirmado!</h1>
        <p>
          Obrigado por escolher a Nuvora
          {data.name ? `, ${data.name.split(' ')[0]}` : ''}.
        </p>
        <p className="order-id">
          Pedido <strong>#{orderId}</strong>
        </p>
        <p className="muted">Enviamos a confirmação para {data.email || 'seu e-mail'}.</p>
        <Link to="/" className="btn-primary">
          Continuar comprando
        </Link>
      </main>
    );
  }

  return (
    <main id="main-content" className="checkout-page">
      <h1>Checkout</h1>
      <div className="checkout-steps" aria-label="Progresso">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`checkout-step ${step >= s ? 'active' : ''}`}
            aria-current={step === s ? 'step' : undefined}
          >
            {s}
          </div>
        ))}
      </div>

      <div className="checkout-layout">
        <div className="checkout-forms">
          {step === 1 && (
            <form onSubmit={handleStep1} noValidate>
              <h2>Seus dados</h2>
              <Field label="E-mail" id="email" type="email" autoComplete="email" inputMode="email" value={data.email} error={errors.email} onChange={(v) => setField('email', v)} />
              <Field label="Nome completo" id="name" autoComplete="name" value={data.name} error={errors.name} onChange={(v) => setField('name', v)} />
              <Field label="CPF" id="cpf" inputMode="numeric" autoComplete="off" value={data.cpf} error={errors.cpf} onChange={(v) => setField('cpf', maskCpf(v))} />
              <Field label="Telefone" id="phone" type="tel" inputMode="tel" autoComplete="tel" value={data.phone} onChange={(v) => setField('phone', maskPhone(v))} />
              <button type="submit" className="btn-primary btn-block">Continuar</button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleStep2} noValidate>
              <h2>Endereço de entrega</h2>
              <Field label="CEP" id="cep" inputMode="numeric" autoComplete="postal-code" value={data.cep} error={errors.cep} onChange={(v) => setField('cep', maskCep(v))} onBlur={() => void handleCepBlur()} hint={cepLoading ? 'Buscando endereço…' : undefined} />
              <Field label="Endereço" id="address" autoComplete="street-address" value={data.address} error={errors.address} onChange={(v) => setField('address', v)} />
              <div className="form-row">
                <Field label="Número" id="number" value={data.number} error={errors.number} onChange={(v) => setField('number', v)} />
                <Field label="Bairro" id="bairro" value={data.bairro} onChange={(v) => setField('bairro', v)} />
              </div>
              <div className="form-row">
                <Field label="Cidade" id="city" autoComplete="address-level2" value={data.city} onChange={(v) => setField('city', v)} />
                <Field label="UF" id="state" autoComplete="address-level1" value={data.state} onChange={(v) => setField('state', v.slice(0, 2).toUpperCase())} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setStep(1)}>Voltar</button>
                <button type="submit" className="btn-primary">Continuar</button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleStep3} noValidate>
              <h2>Pagamento</h2>
              <div className="payment-methods">
                <label className={`pay-option ${data.paymentMethod === 'pix' ? 'active' : ''}`}>
                  <input type="radio" name="payment" checked={data.paymentMethod === 'pix'} onChange={() => setField('paymentMethod', 'pix')} />
                  PIX
                </label>
                <label className={`pay-option ${data.paymentMethod === 'card' ? 'active' : ''}`}>
                  <input type="radio" name="payment" checked={data.paymentMethod === 'card'} onChange={() => setField('paymentMethod', 'card')} />
                  Cartão
                </label>
              </div>
              {data.paymentMethod === 'card' && (
                <>
                  {/* TODO: integrar gateway de pagamento — dados de cartão são apenas UI/mock e ficam em estado efêmero */}
                  <Field label="Número do cartão" id="cardNumber" inputMode="numeric" autoComplete="cc-number" value={data.cardNumber} error={errors.cardNumber} onChange={(v) => setField('cardNumber', maskCardNumber(v))} />
                  <Field label="Nome no cartão" id="cardName" autoComplete="cc-name" value={data.cardName} error={errors.cardName} onChange={(v) => setField('cardName', v)} />
                  <div className="form-row">
                    <Field label="Validade" id="cardExpiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" value={data.cardExpiry} error={errors.cardExpiry} onChange={(v) => setField('cardExpiry', maskCardExpiry(v))} />
                    <Field label="CVV" id="cardCvv" inputMode="numeric" autoComplete="cc-csc" value={data.cardCvv} error={errors.cardCvv} onChange={(v) => setField('cardCvv', v.replace(/\D/g, '').slice(0, 4))} />
                  </div>
                </>
              )}
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setStep(2)}>Voltar</button>
                <button type="submit" className="btn-primary">Revisar pedido</button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="checkout-review">
              <h2>Revisão</h2>
              <p><strong>Cliente:</strong> {data.name} ({data.email})</p>
              <p><strong>Entrega:</strong> {data.address}, {data.number} — {data.city}/{data.state}</p>
              <p><strong>Pagamento:</strong> {data.paymentMethod === 'pix' ? 'PIX' : 'Cartão'}</p>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setStep(3)}>Voltar</button>
                <button type="button" className="btn-primary" onClick={handleConfirm}>
                  Confirmar pedido · {formatCurrency(total)}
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
                <span>{formatCurrency(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="checkout-total">
            <span>Total</span>
            <strong>{formatCurrency(total)}</strong>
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
