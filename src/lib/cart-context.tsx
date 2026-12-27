'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cartApi } from './endpoints';
import { useAuth } from './auth';
import type { Cart } from './types';

interface CartContextValue {
  cart: Cart | null;
  count: number;
  loading: boolean;
  refresh: () => Promise<void>;
  add: (productId: string, quantity?: number) => Promise<void>;
  update: (itemId: string, quantity: number) => Promise<void>;
  remove: (itemId: string) => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      setCart(await cartApi.get());
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const add = useCallback(async (productId: string, quantity = 1) => {
    setCart(await cartApi.add(productId, quantity));
  }, []);

  const update = useCallback(async (itemId: string, quantity: number) => {
    setCart(await cartApi.update(itemId, quantity));
  }, []);

  const remove = useCallback(async (itemId: string) => {
    setCart(await cartApi.remove(itemId));
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({ cart, count: cart?.itemCount ?? 0, loading, refresh, add, update, remove }),
    [cart, loading, refresh, add, update, remove],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within <CartProvider>');
  return ctx;
}
