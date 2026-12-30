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
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(raw) ? raw.filter((l: any) => l && l.dish && typeof l.quantity === 'number') : [];
    } catch { return []; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines]);

  const safeLines = Array.isArray(lines) ? lines : [];
  const value = useMemo<CartCtx>(() => ({
    lines: safeLines,
    count: safeLines.reduce((s, l) => s + (Number(l.quantity) || 0), 0),
    subtotal: safeLines.reduce((s, l) => s + (Number(l.quantity) || 0) * (Number(l?.dish?.priceCfa) || 0), 0),
    add: (dish) => setLines((prev) => {
      const safe = Array.isArray(prev) ? prev : [];
      const i = safe.findIndex((l) => l?.dish?.id === dish.id);
      if (i >= 0) { const next = [...safe]; next[i] = { ...next[i], quantity: (Number(next[i].quantity) || 0) + 1 }; return next; }
      return [...safe, { dish, quantity: 1 }];
    }),
    setQty: (dishId, qty) => setLines((prev) => (Array.isArray(prev) ? prev : []).flatMap((l) => l?.dish?.id !== dishId ? [l] : qty > 0 ? [{ ...l, quantity: qty }] : [])),
    clear: () => setLines([]),
  }), [safeLines]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useCart = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCart hors provider');
  return v;
};
