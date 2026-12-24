import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = {
  title: "Производи — свежи јајца со достава",
  description: "Каталог на свежи јајца: пакувања од 10, 15 и 30 јајца, различни големини. Нарачка онлајн, плаќање при достава.",
};

type SP = { q?: string; category?: string; size?: string; sort?: string };

export default async function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const supabase = await createClient();

  const { data: catData } = await supabase.from("products").select("category").eq("is_active", true);
  const categories = [...new Set((catData ?? []).map((c: { category: string }) => c.category))];

  let query = supabase.from("products").select("*").eq("is_active", true);
  if (sp.q) query = query.or(`name.ilike.%${sp.q.replace(/[%_,()]/g, " ")}%,description.ilike.%${sp.q.replace(/[%_,()]/g, " ")}%`);
  if (sp.category) query = query.eq("category", sp.category);
  if (sp.size) query = query.eq("egg_size", sp.size);
  if (sp.sort === "price-asc") query = query.order("price", { ascending: true });
  else if (sp.sort === "price-desc") query = query.order("price", { ascending: false });
  else query = query.order("is_featured", { ascending: false }).order("created_at", { ascending: true });

  const { data } = await query;
  const products = (data as Product[] | null) ?? [];

  const selectClass =
    "h-11 w-full rounded-xl border border-charcoal/15 bg-eggshell px-3 text-base shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fresh";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav aria-label="Патека" className="text-sm text-charcoal/55">
        <Link href="/" className="hover:text-forest hover:underline">Почетна</Link> /{" "}
        <span className="font-semibold text-forest">Производи</span>
      </nav>
      <h1 className="mt-3 text-3xl font-extrabold text-forest sm:text-4xl">Свежи јајца</h1>
      <p className="mt-2 max-w-2xl text-charcoal/65">
        Изберете пакување по големина и количина. Сите цени се во денари, а плаќањето е при достава.
      </p>

      <form method="get" className="mt-8 grid gap-4 rounded-3xl border border-charcoal/8 bg-eggshell p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Label htmlFor="q">Пребарај</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-charcoal/40" />
            <Input id="q" name="q" placeholder="На пр. јајца L 10…" defaultValue={sp.q ?? ""} className="pl-9" />
          </div>
        </div>
        <div>
          <Label htmlFor="category">Категорија</Label>
          <select id="category" name="category" defaultValue={sp.category ?? ""} className={selectClass}>
            <option value="">Сите категории</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="size">Големина</Label>
          <select id="size" name="size" defaultValue={sp.size ?? ""} className={selectClass}>
            <option value="">Сите големини</option>
            {["S", "M", "L", "XL"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="sort">Сортирај по цена</Label>
          <select id="sort" name="sort" defaultValue={sp.sort ?? ""} className={selectClass}>
            <option value="">Препорачано</option>
            <option value="price-asc">Цена: од најниска</option>
            <option value="price-desc">Цена: од највисока</option>
          </select>
        </div>
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
          <Button type="submit"><Search className="size-4" /> Пребарај / филтрирај</Button>
          <Link href="/proizvodi" className="inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold text-forest hover:bg-fresh-light">
            Исчисти филтри
          </Link>
        </div>
      </form>

      <p className="mt-6 text-sm text-charcoal/60" aria-live="polite">
        Пронајдени производи: <strong className="text-forest">{products.length}</strong>
      </p>

      {products.length > 0 ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-3xl bg-fresh-light p-10 text-center">
          <p className="text-lg font-bold text-forest">Нема производи што одговараат на пребарувањето</p>
          <p className="mt-2 text-sm text-charcoal/65">Обидете се со друг поим или исчистете ги филтрите.</p>
          <Link href="/proizvodi" className="mt-4 inline-block">
            <Button>Прикажи ги сите производи</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
