import type {
  Coupon,
  Order,
  OrderItem,
  PaymentMethod,
  PaymentStatus,
  ShippingOption,
} from '../types';

/* ============================================================
   CAMADA DE SERVIÇOS SIMULADA (SANDBOX)
   Não existe backend nesta versão: preços, cupons, frete e
   pagamento são calculados localmente com latência artificial.
   Quando o Firebase/backend estiver configurado, estas funções
   devem ser substituídas por chamadas reais.
   ============================================================ */

export const IS_SANDBOX = true;

/* ---------- Cupons ---------- */
export const COUPONS: Coupon[] = [
  { code: 'BEMVINDO10', type: 'percent', value: 10, description: '10% de desconto' },
  { code: 'NUVORA50', type: 'fixed', value: 50, minSubtotal: 300, description: 'R$ 50 de desconto em compras acima de R$ 300' },
  { code: 'FRETEGRATIS', type: 'free-shipping', value: 0, description: 'Frete grátis' },
];

export interface CouponResult {
  valid: boolean;
  coupon?: Coupon;
  discount: number;
  freeShipping: boolean;
  message: string;
}

export function applyCoupon(code: string, subtotal: number): CouponResult {
  const coupon = COUPONS.find((c) => c.code === code.trim().toUpperCase());
  if (!coupon) {
    return { valid: false, discount: 0, freeShipping: false, message: 'Cupom inválido ou expirado.' };
  }
  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
    return {
      valid: false,
      coupon,
      discount: 0,
      freeShipping: false,
      message: `Este cupom exige subtotal mínimo de R$ ${coupon.minSubtotal.toLocaleString('pt-BR')}.`,
    };
  }
  const discount =
    coupon.type === 'percent'
      ? Math.round((subtotal * coupon.value) / 100 * 100) / 100
      : coupon.type === 'fixed'
        ? Math.min(coupon.value, subtotal)
        : 0;
  return {
    valid: true,
    coupon,
    discount,
    freeShipping: coupon.type === 'free-shipping',
    message: 'Cupom aplicado com sucesso!',
  };
}

/* ---------- Frete (simulado por CEP/faixa) ---------- */
const FREE_SHIPPING_THRESHOLD = 299;
const STANDARD_PRICE = 29.9;
const EXPRESS_PRICE = 39.9;

export function getShippingOptions(subtotal: number, freeShippingByCoupon = false): ShippingOption[] {
  const standardFree = subtotal >= FREE_SHIPPING_THRESHOLD || freeShippingByCoupon;
  return [
    {
      id: 'standard',
      label: standardFree ? 'Frete grátis' : 'Frete padrão',
      price: standardFree ? 0 : STANDARD_PRICE,
      etaDays: '5 a 7 dias úteis',
    },
    {
      id: 'express',
      label: 'Frete expresso',
      price: freeShippingByCoupon ? 0 : EXPRESS_PRICE,
      etaDays: '1 a 3 dias úteis',
    },
  ];
}

/* ---------- Pagamento (sandbox determinístico) ----------
   Regras de teste documentadas:
   - Pix: sempre "approved" após confirmação (simula pagamento instantâneo)
   - Cartão: "refused" se o número terminar em 0000; senão "approved"
   - Boleto: sempre "pending" (compensação em D+1/2)
   Nunca persistimos dados de cartão — apenas a bandeira simulada. */
export function simulatePayment(
  method: PaymentMethod,
  cardNumberLast4?: string,
): { status: PaymentStatus; message: string } {
  switch (method) {
    case 'pix':
      return { status: 'approved', message: 'Pagamento via Pix aprovado (simulado).' };
    case 'boleto':
      return { status: 'pending', message: 'Boleto gerado. Pagamento pendente de compensação (simulado).' };
    case 'card':
      if (cardNumberLast4 === '0000') {
        return { status: 'refused', message: 'Pagamento recusado pela operadora (simulado — cartão de teste).' };
      }
      return { status: 'approved', message: 'Pagamento no cartão aprovado (simulado).' };
  }
}

/* ---------- Criação de pedido (idempotente) ---------- */
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface CreateOrderInput {
  items: OrderItem[];
  couponCode?: string;
  shippingMethod: 'standard' | 'express';
  paymentMethod: PaymentMethod;
  customer: { name: string; email: string; phone: string };
  address: {
    cep: string;
    street: string;
    number: string;
    district: string;
    city: string;
    state: string;
    complement?: string;
  };
  idempotencyKey: string;
}

export interface CreateOrderResult {
  order?: Order;
  error?: string;
}

export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  await delay(600); // latência simulada de "servidor"

  if (input.items.length === 0) {
    return { error: 'Sacola vazia. Não é possível finalizar o pedido.' };
  }
  const outOfStock = input.items.filter((i) => i.price <= 0 || i.quantity <= 0);
  if (outOfStock.length > 0) {
    return { error: 'Há itens inválidos na sacola. Revise os produtos.' };
  }

  const subtotal = input.items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const couponResult: CouponResult = input.couponCode
    ? applyCoupon(input.couponCode, subtotal)
    : { valid: true, discount: 0, freeShipping: false, message: '' };
  if (input.couponCode && !couponResult.valid) {
    return { error: couponResult.message };
  }

  const options = getShippingOptions(subtotal, couponResult.freeShipping);
  const shipping = options.find((o) => o.id === input.shippingMethod)?.price ?? STANDARD_PRICE;
  const total = Math.max(0, subtotal - couponResult.discount + shipping);

  const order: Order = {
    id: `NV-${Math.floor(1000 + Math.random() * 9000)}`,
    items: input.items,
    subtotal: Math.round(subtotal * 100) / 100,
    discount: couponResult.discount,
    shipping,
    total: Math.round(total * 100) / 100,
    couponCode: input.couponCode?.toUpperCase(),
    paymentMethod: input.paymentMethod,
    paymentStatus: 'pending',
    status: 'pending',
    shippingMethod: input.shippingMethod,
    customer: input.customer,
    address: input.address,
    createdAt: new Date().toISOString(),
    idempotencyKey: input.idempotencyKey,
  };

  return { order };
}
