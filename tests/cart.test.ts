import { describe, expect, it } from "vitest";
import { addToCart, cartCount, cartSubtotal, removeFromCart, setQuantity, type CartItem } from "@/lib/cart";

const item: Omit<CartItem, "quantity"> = {
  productId: "p1",
  name: "Јајца L",
  slug: "jajca-l-10",
  price: 129,
  imageUrl: null,
  packageQuantity: 10,
  stockQuantity: 5,
};

describe("cart", () => {
  it("adds a new item", () => {
    const c = addToCart([], item, 2);
    expect(c).toHaveLength(1);
    expect(c[0].quantity).toBe(2);
    expect(cartSubtotal(c)).toBe(258);
    expect(cartCount(c)).toBe(2);
  });

  it("merges duplicates and caps at stock", () => {
    const c1 = addToCart([], item, 4);
    const c2 = addToCart(c1, item, 4);
    expect(c2[0].quantity).toBe(5);
  });

  it("quantity updates and removal", () => {
    let c = addToCart([], item, 2);
    c = setQuantity(c, "p1", 3);
    expect(c[0].quantity).toBe(3);
    c = setQuantity(c, "p1", 0);
    expect(c).toHaveLength(0);
    const c2 = removeFromCart(addToCart([], item, 1), "p1");
    expect(c2).toHaveLength(0);
  });
});
