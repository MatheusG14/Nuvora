import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { doc, setDoc } from 'firebase/firestore';
import type { Order } from '../../types';
import { auth, db, hasValidConfig } from '../../lib/firebase';

interface OrdersContextValue {
  orders: Order[];
  /** Retorna false se o pedido já existir (idempotencyKey duplicada). */
  addOrder: (order: Order) => boolean;
  getOrder: (id: string) => Order | undefined;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

const STORAGE_KEY = 'nuvora_orders';

function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Order[]) : [];
  } catch {
    return [];
  }
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(loadOrders);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // Sincroniza com Firestore quando configurado e autenticado (best-effort)
  const syncToFirestore = useCallback(
    (order: Order) => {
      if (!hasValidConfig() || !db || !auth?.currentUser) return;
      const uid = auth.currentUser.uid;
      void setDoc(doc(db, 'users', uid, 'orders', order.id), {
        ...order,
        updatedAt: new Date().toISOString(),
      }).catch(() => {
        // sincronização é best-effort; pedido local já está salvo
      });
    },
    [],
  );

  const addOrder = useCallback(
    (order: Order): boolean => {
      let added = false;
      setOrders((prev) => {
        if (prev.some((o) => o.idempotencyKey === order.idempotencyKey)) {
          return prev;
        }
        added = true;
        return [order, ...prev];
      });
      if (added) syncToFirestore(order);
      return added;
    },
    [syncToFirestore],
  );

  const getOrder = useCallback(
    (id: string) => orders.find((o) => o.id === id),
    [orders],
  );

  const value = useMemo(
    () => ({ orders, addOrder, getOrder }),
    [orders, addOrder, getOrder],
  );

  return (
    <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
  );
}

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders deve ser usado dentro de OrdersProvider');
  return ctx;
}
