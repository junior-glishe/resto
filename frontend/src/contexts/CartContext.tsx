import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Dish } from '../services/api';

export type CartLine = { dish: Dish; quantity: number };
type CartCtx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (dish: Dish, qty?: number) => void;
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
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | null>(null);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines]);
  useEffect(() => () => { if (toastTimer.current) window.clearTimeout(toastTimer.current); }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 1800);
  };

  const safeLines = Array.isArray(lines) ? lines : [];
  const value = useMemo<CartCtx>(() => ({
    lines: safeLines,
    count: safeLines.reduce((s, l) => s + (Number(l.quantity) || 0), 0),
    subtotal: safeLines.reduce((s, l) => s + (Number(l.quantity) || 0) * (Number(l?.dish?.priceCfa) || 0), 0),
    add: (dish, qty = 1) => {
      const n = Math.max(1, Number(qty) || 1);
      setLines((prev) => {
        const safe = Array.isArray(prev) ? prev : [];
        const i = safe.findIndex((l) => l?.dish?.id === dish.id);
        if (i >= 0) { const next = [...safe]; next[i] = { ...next[i], quantity: (Number(next[i].quantity) || 0) + n }; return next; }
        return [...safe, { dish, quantity: n }];
      });
      showToast(n > 1 ? `${n} × ${dish.name} ajoutés au panier` : `${dish.name} ajouté au panier`);
    },
    setQty: (dishId, qty) => setLines((prev) => (Array.isArray(prev) ? prev : []).flatMap((l) => l?.dish?.id !== dishId ? [l] : qty > 0 ? [{ ...l, quantity: qty }] : [])),
    clear: () => setLines([]),
  }), [safeLines]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {toast && (
        <div
          aria-live="polite"
          style={{ position: 'fixed', left: '50%', bottom: 24, transform: 'translateX(-50%)', background: '#141311', color: '#fff', padding: '12px 18px', borderRadius: 999, fontSize: 14, fontWeight: 600, boxShadow: '0 10px 30px rgba(0,0,0,.18)', zIndex: 1000, maxWidth: 'calc(100vw - 32px)', textAlign: 'center', pointerEvents: 'none' }}
        >
          {toast}
        </div>
      )}
    </Ctx.Provider>
  );
}
export const useCart = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCart hors provider');
  return v;
};
