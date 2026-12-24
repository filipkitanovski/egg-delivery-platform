import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, type OrderWithItems } from "@/lib/types";
import { formatDateMk, formatMKD } from "@/lib/utils";
import { ReorderButton } from "@/components/reorder-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Мои нарачки", robots: { index: false, follow: false } };

export default async function MyOrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/najava?next=/moi-naracki");

  const { data } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const orders = (data as OrderWithItems[] | null) ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-forest">Мои нарачки</h1>
      <p className="mt-2 text-charcoal/65">Ги гледате само вашите нарачки поврзани со оваа сметка. Гостинските нарачки не се прикажуваат овде.</p>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-eggshell p-10 text-center shadow-sm">
          <PackageSearch className="mx-auto size-12 text-fresh" />
          <p className="mt-4 text-lg font-bold text-forest">Сè уште немате нарачки</p>
          <p className="mt-2 text-charcoal/65">Кога ќе нарачате најавени, тука ќе ги видите статусот и деталите.</p>
          <Link href="/proizvodi" className="mt-5 inline-block"><Button>Разгледај производи</Button></Link>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map((o) => (
            <article key={o.id} className="rounded-3xl border border-charcoal/8 bg-eggshell p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-extrabold text-forest">{o.order_number}</h2>
                  <p className="text-sm text-charcoal/55">{formatDateMk(o.created_at)} · {o.customer_city}, {o.delivery_address}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge>{ORDER_STATUS_LABELS[o.order_status]}</Badge>
                  <Badge className="bg-cream text-charcoal/70">
                    {PAYMENT_STATUS_LABELS[o.payment_status]} · готовина при достава
                  </Badge>
                </div>
              </div>
              <ul className="mt-4 divide-y divide-charcoal/8 text-sm">
                {(o.order_items ?? []).map((i) => (
                  <li key={i.id} className="flex justify-between py-2">
                    <span>{i.product_name_snapshot} × {i.quantity}</span>
                    <span className="font-semibold">{formatMKD(Number(i.line_total))}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/10 pt-4">
                <p className="text-sm text-charcoal/65">
                  Подзбир {formatMKD(Number(o.subtotal))} + достава {formatMKD(Number(o.delivery_fee))} ={" "}
                  <strong className="text-forest">{formatMKD(Number(o.total))}</strong>
                </p>
                <ReorderButton items={o.order_items ?? []} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
