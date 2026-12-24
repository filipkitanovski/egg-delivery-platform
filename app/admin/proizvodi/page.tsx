import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { formatMKD } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Админ — производи", robots: { index: false, follow: false } };

export default async function AdminProductsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
  const products = (data as Product[] | null) ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-forest">Производи</h1>
          <p className="mt-1 text-charcoal/60">Креирајте, менувајте цени и залиха, истакнувајте издвоени производи.</p>
        </div>
        <Link href="/admin/proizvodi/nov"><Button><Plus className="size-4" /> Нов производ</Button></Link>
      </div>

      {products.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-fresh-light p-8 text-center text-forest">Нема производи. Креирајте го првиот.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl bg-eggshell shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal/10 text-charcoal/55">
                <th className="px-5 py-3 font-semibold">Производ</th>
                <th className="px-5 py-3 font-semibold">Категорија</th>
                <th className="px-5 py-3 font-semibold">Цена</th>
                <th className="px-5 py-3 font-semibold">Залиха</th>
                <th className="px-5 py-3 font-semibold">Статус</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-charcoal/5">
                  <td className="px-5 py-3">
                    <p className="font-bold text-forest">{p.name}</p>
                    <p className="text-xs text-charcoal/50">/{p.slug} · пакување од {p.package_quantity}{p.egg_size ? ` · ${p.egg_size}` : ""}</p>
                  </td>
                  <td className="px-5 py-3">{p.category}</td>
                  <td className="px-5 py-3 font-semibold">{formatMKD(Number(p.price))}</td>
                  <td className="px-5 py-3">{p.stock_quantity} пак.</td>
                  <td className="px-5 py-3">
                    <span className="flex flex-wrap gap-1.5">
                      <Badge className={p.is_active ? "" : "bg-red-50 text-red-700"}>
                        {p.is_active ? "Активен" : "Неактивен"}
                      </Badge>
                      {p.is_featured && <Badge className="bg-brown text-white">Издвоено</Badge>}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/admin/proizvodi/${p.id}`} className="font-bold text-forest hover:underline">Уреди</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
