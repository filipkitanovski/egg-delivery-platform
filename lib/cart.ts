export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  packageQuantity: number;
  quantity: number;
  stockQuantity: number;
}

export function addToCart(items: CartItem[], item: Omit<CartItem, "quantity">, qty = 1): CartItem[] {
  const wanted = Math.max(1, Math.min(qty, item.stockQuantity));
  const existing = items.find((i) => i.productId === item.productId);
  if (!existing) return [...items, { ...item, quantity: wanted }];
  return items.map((i) =>
    i.productId === item.productId
      ? { ...i, quantity: Math.min(i.quantity + wanted, i.stockQuantity) }
      : i
  );
}

export function setQuantity(items: CartItem[], productId: string, qty: number): CartItem[] {
  if (qty < 1) return items.filter((i) => i.productId !== productId);
  return items.map((i) =>
    i.productId === productId ? { ...i, quantity: Math.min(qty, i.stockQuantity) } : i
  );
}

export function removeFromCart(items: CartItem[], productId: string): CartItem[] {
  return items.filter((i) => i.productId !== productId);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.price * i.quantity, 0);
}
