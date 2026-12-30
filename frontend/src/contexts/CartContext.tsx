import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Dish } from '../services/api';

export type CartLine = { dish: Dish; quantity: number };
type CartCtx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (dish: Dish) => void;
  setQty: (dishId: string, qty: number) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = 'sa_cart_v2';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines]);

  const value = useMemo<CartCtx>(() => ({
    lines,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal: lines.reduce((s, l) => s + l.quantity * l.dish.priceCfa, 0),
    add: (dish) => setLines((prev) => {
      const i = prev.findIndex((l) => l.dish.id === dish.id);
      if (i >= 0) { const next = [...prev]; next[i] = { ...next[i], quantity: next[i].quantity + 1 }; return next; }
      return [...prev, { dish, quantity: 1 }];
    }),
    setQty: (dishId, qty) => setLines((prev) => prev.flatMap((l) => l.dish.id !== dishId ? [l] : qty > 0 ? [{ ...l, quantity: qty }] : [])),
    clear: () => setLines([]),
  }), [lines]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useCart = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCart hors provider');
  return v;
};
