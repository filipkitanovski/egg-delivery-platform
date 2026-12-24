import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Banknote, CheckCircle2, Package, Ruler, Truck } from "lucide-react";
import { getProductBySlug, getSettings } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { formatMKD } from "@/lib/utils";
import { ProductCard } from "@/components/product-card";
import { AddToCart } from "@/components/add-to-cart";
import { Badge } from "@/components/ui/badge";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Производ не е пронајден" };
  return {
    title: `${p.name} — пакување од ${p.package_quantity} јајца`,
    description: p.description ?? `Свежи јајца ${p.name}, пакување од ${p.package_quantity}. Цена ${formatMKD(Number(p.price))} со достава до дома.`,
    openGraph: {
      title: `${p.name} | ЈајцеДоДома`,
      description: `Пакување од ${p.package_quantity} јајца · ${formatMKD(Number(p.price))} · плаќање при достава`,
      ...(p.image_url ? { images: [{ url: p.image_url }] } : {}),
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.is_active) notFound();
  const settings = await getSettings();

  const supabase = await createClient();
  const { data: rel } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .eq("category", product.category)
    .neq("id", product.id)
    .limit(3);
  const related = (rel as Product[] | null) ?? [];

  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round((1 - product.price / product.compare_at_price) * 100)
      : 0;
  const inStock = product.stock_quantity > 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.name} — пакување од ${product.package_quantity} јајца`,
    description: product.description ?? "",
    ...(product.image_url ? { image: product.image_url } : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "MKD",
      price: Number(product.price),
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Патека" className="text-sm text-charcoal/55">
        <Link href="/" className="hover:text-forest hover:underline">Почетна</Link> /{" "}
        <Link href="/proizvodi" className="hover:text-forest hover:underline">Производи</Link> /{" "}
        <span className="font-semibold text-forest">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-fresh-light shadow-sm">
          {product.image_url ? (
            <Image src={product.image_url} alt={product.name} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl">🥚</div>
          )}
          {discount > 0 && (
            <span className="absolute left-4 top-4 rounded-full bg-brown px-3 py-1.5 text-sm font-bold text-white">
              Попуст −{discount}%
            </span>
          )}
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            <Badge>{product.category}</Badge>
            {product.is_featured && <Badge className="bg-brown text-white">Издвоено</Badge>}
          </div>
          <h1 className="mt-3 text-3xl font-extrabold text-forest sm:text-4xl">{product.name}</h1>
          <p className="mt-2 text-charcoal/65">Пакување од {product.package_quantity} свежи јајца{product.egg_size ? `, големина ${product.egg_size}` : ""}.</p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-forest">{formatMKD(Number(product.price))}</span>
            {discount > 0 && (
              <span className="text-lg text-charcoal/45 line-through">{formatMKD(Number(product.compare_at_price))}</span>
            )}
          </div>
          <p className="mt-1 text-sm text-charcoal/55">
            ≈ {(Number(product.price) / product.package_quantity).toFixed(1)} ден. по јајце · цената е со пресметан ДДВ доколку е применливо
          </p>

          {product.description && (
            <p className="mt-5 leading-relaxed text-charcoal/75">{product.description}</p>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-eggshell p-4">
              <dt className="flex items-center gap-1.5 font-semibold text-charcoal/60"><Package className="size-4" /> Пакување</dt>
              <dd className="mt-1 font-bold text-forest">{product.package_quantity} јајца</dd>
            </div>
            <div className="rounded-2xl bg-eggshell p-4">
              <dt className="flex items-center gap-1.5 font-semibold text-charcoal/60"><Ruler className="size-4" /> Големина</dt>
              <dd className="mt-1 font-bold text-forest">{product.egg_size ?? "—"}</dd>
            </div>
            <div className="rounded-2xl bg-eggshell p-4">
              <dt className="flex items-center gap-1.5 font-semibold text-charcoal/60"><CheckCircle2 className="size-4" /> Залиха</dt>
              <dd className="mt-1 font-bold text-forest">{inStock ? `${product.stock_quantity} пакувања` : "Недостапно"}</dd>
            </div>
            <div className="rounded-2xl bg-eggshell p-4">
              <dt className="flex items-center gap-1.5 font-semibold text-charcoal/60"><Truck className="size-4" /> Достава</dt>
              <dd className="mt-1 font-bold text-forest">
                {formatMKD(settings.default_delivery_fee)}
                {settings.free_delivery_threshold != null && ` · бесплатна над ${formatMKD(settings.free_delivery_threshold)}`}
              </dd>
            </div>
          </dl>

          <div className="mt-7">
            {inStock ? (
              <AddToCart product={product} large />
            ) : (
              <p className="rounded-2xl bg-fresh-light p-4 font-semibold text-forest">
                Овој производ моментално не е на залиха. Погледнете ги останатите производи.
              </p>
            )}
          </div>

          <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-brown">
            <Banknote className="size-4" /> Начин на плаќање: Готовина при достава
          </p>

          <Link href="/korpa" className="mt-3 inline-block text-sm font-bold text-forest underline">
            Оди на кошничка →
          </Link>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold text-forest">Можеби ќе ви се допадне и</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
