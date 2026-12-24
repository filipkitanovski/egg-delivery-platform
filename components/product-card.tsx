"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingBasket } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatMKD } from "@/lib/utils";
import { useCart } from "@/components/cart-provider";
import { Badge } from "@/components/ui/badge";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round((1 - product.price / product.compare_at_price) * 100)
      : 0;
  const inStock = product.stock_quantity > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-charcoal/8 bg-eggshell shadow-[0_2px_16px_rgba(36,40,36,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(36,40,36,0.12)]">
      <Link href={`/proizvod/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-fresh-light text-forest">🥚 {product.name}</div>
        )}
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-brown px-2.5 py-1 text-xs font-bold text-white">
            −{discount}%
          </span>
        )}
        {!inStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-charcoal/45 text-sm font-bold text-white">
            Моментално недостапно
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-1.5">
          <Badge>{product.category}</Badge>
          <Badge className="bg-cream text-brown">Пакување од {product.package_quantity} јајца</Badge>
          {product.egg_size && <Badge className="bg-cream text-charcoal/70">Големина {product.egg_size}</Badge>}
        </div>
        <Link href={`/proizvod/${product.slug}`} className="mt-3">
          <h3 className="text-lg font-bold leading-snug text-forest group-hover:underline">{product.name}</h3>
        </Link>
        <p className="mt-1 text-sm text-charcoal/60">
          {inStock ? `На залиха · ${product.stock_quantity} пакувања` : "Нема на залиха"}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <span className="text-xl font-extrabold text-forest">{formatMKD(Number(product.price))}</span>
            {discount > 0 && (
              <span className="ml-2 text-sm text-charcoal/45 line-through">{formatMKD(Number(product.compare_at_price))}</span>
            )}
            <span className="block text-xs text-charcoal/50">
              {(Number(product.price) / product.package_quantity).toFixed(1)} ден. / јајце
            </span>
          </div>
          <button
            type="button"
            disabled={!inStock}
            onClick={() =>
              add({
                productId: product.id,
                name: product.name,
                slug: product.slug,
                price: Number(product.price),
                imageUrl: product.image_url,
                packageQuantity: product.package_quantity,
                stockQuantity: product.stock_quantity,
              })
            }
            className="inline-flex h-11 items-center gap-2 rounded-full bg-forest px-4 text-sm font-semibold text-white transition hover:bg-forest-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingBasket className="size-4" />
            Додај
          </button>
        </div>
      </div>
    </article>
  );
}
