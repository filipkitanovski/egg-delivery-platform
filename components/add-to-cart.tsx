"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBasket } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/cart-provider";

export function AddToCart({ product, large = false }: { product: Product; large?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const max = Math.max(1, product.stock_quantity);

  return (
    <div className="flex items-center gap-3">
      <div className="inline-flex items-center rounded-full border border-charcoal/15 bg-eggshell" aria-label="Количина">
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="flex size-11 items-center justify-center rounded-full text-forest hover:bg-fresh-light disabled:opacity-40"
          disabled={qty <= 1}
          aria-label="Намали количина"
        >
          <Minus className="size-4" />
        </button>
        <span className="w-8 text-center font-bold" aria-live="polite">{qty}</span>
        <button
          type="button"
          onClick={() => setQty((q) => Math.min(max, q + 1))}
          className="flex size-11 items-center justify-center rounded-full text-forest hover:bg-fresh-light disabled:opacity-40"
          disabled={qty >= max}
          aria-label="Зголеми количина"
        >
          <Plus className="size-4" />
        </button>
      </div>
      <button
        type="button"
        disabled={product.stock_quantity <= 0}
        onClick={() =>
          add(
            {
              productId: product.id,
              name: product.name,
              slug: product.slug,
              price: Number(product.price),
              imageUrl: product.image_url,
              packageQuantity: product.package_quantity,
              stockQuantity: product.stock_quantity,
            },
            qty
          )
        }
        className={`inline-flex items-center gap-2 rounded-full bg-forest font-semibold text-white transition hover:bg-forest-dark disabled:cursor-not-allowed disabled:opacity-40 ${large ? "h-12 px-7 text-base" : "h-11 px-5 text-sm"}`}
      >
        <ShoppingBasket className="size-4" />
        Додај во кошничка
      </button>
    </div>
  );
}
