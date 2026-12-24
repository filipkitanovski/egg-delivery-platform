"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  type CartItem,
  addToCart as addPure,
  cartCount,
  cartSubtotal,
  removeFromCart,
  setQuantity as setQtyPure,
} from "@/lib/cart";
import { toast } from "sonner";

const KEY = "egg-cart-v1";

interface CartCtx {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  setQuantity: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable */
    }
  }, [items]);

  const add = useCallback((item: Omit<CartItem, "quantity">, qty = 1) => {
    setItems((prev) => addPure(prev, item, qty));
    toast.success("Додадено во кошничка", { description: `${item.name} × ${qty}` });
  }, []);
  const setQuantity = useCallback((productId: string, qty: number) => {
    setItems((prev) => setQtyPure(prev, productId, qty));
  }, []);
  const remove = useCallback((productId: string) => {
    setItems((prev) => removeFromCart(prev, productId));
  }, []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartCtx>(
    () => ({
      items,
      count: cartCount(items),
      subtotal: cartSubtotal(items),
      add,
      setQuantity,
      remove,
      clear,
    }),
    [items, add, setQuantity, remove, clear]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
