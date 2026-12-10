import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import type { CartItem, Product } from '@/lib/store';

type StoreState = {
  items: CartItem[];
  ready: boolean;
  add: (product: Product, quantity?: number, dedication?: string, personalization?: string) => boolean;
  quantity: (key: string, quantity: number) => void;
  details: (key: string, dedication: string, personalization: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
};

const StoreContext = createContext<StoreState | null>(null);
const CART_KEY = 'yquevivanlasflores-cart';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed as CartItem[]);
      }
    } catch {
      window.localStorage.removeItem(CART_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [hydrated, items]);

  function add(product: Product, quantity = 1, dedication = '', personalization = 'Tonos del ramo') {
    const key = `${product.id}:${dedication}:${personalization}`;
    const current = items.filter(item => item.product.id === product.id).reduce((sum, item) => sum + item.quantity, 0);
    if (current + quantity > product.stock) {
      toast.error('No hay más unidades disponibles.');
      return false;
    }
    setItems(previous => {
      const existing = previous.find(item => item.key === key);
      return existing
        ? previous.map(item => item.key === key ? { ...item, quantity: item.quantity + quantity } : item)
        : [...previous, { key, product, quantity, dedication, personalization }];
    });
    toast.success(`${product.name} agregado al carrito`);
    return true;
  }

  function quantity(key: string, nextQuantity: number) {
    const item = items.find(candidate => candidate.key === key);
    if (!item) return;
    const others = items
      .filter(candidate => candidate.product.id === item.product.id && candidate.key !== key)
      .reduce((sum, candidate) => sum + candidate.quantity, 0);
    if (nextQuantity + others > item.product.stock) {
      toast.error('No hay más unidades disponibles.');
      return;
    }
    setItems(previous => previous.map(candidate => candidate.key === key ? { ...candidate, quantity: Math.max(1, nextQuantity) } : candidate));
  }

  function details(key: string, dedication: string, personalization: string) {
    setItems(previous => previous.map(item => item.key === key ? { ...item, dedication, personalization } : item));
  }

  return (
    <StoreContext.Provider value={{
      items,
      ready: hydrated,
      add,
      quantity,
      details,
      remove: key => setItems(previous => previous.filter(item => item.key !== key)),
      clear: () => setItems([]),
      cartOpen,
      setCartOpen,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('La tienda no está disponible');
  return context;
}
