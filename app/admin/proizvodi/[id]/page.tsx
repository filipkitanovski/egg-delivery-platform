import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Админ — производ", robots: { index: false, follow: false } };

export default async function AdminProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let product: Product | null = null;

  if (id !== "nov") {
    const supabase = await createClient();
    const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
    product = (data as Product | null) ?? null;
    if (!product) notFound();
  }

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-forest">{product ? "Уреди производ" : "Нов производ"}</h1>
      <p className="mt-1 text-charcoal/60">Цените и залихата се вчитуваат директно во продавницата.</p>
      <ProductForm product={product} />
    </div>
  );
}
