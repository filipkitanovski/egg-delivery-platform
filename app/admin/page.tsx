import Link from "next/link";
import { Banknote, ClipboardList, PackageCheck, PackageX, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS_LABELS, type Order } from "@/lib/types";
import { formatDateMk, formatMKD } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Админ преглед", robots: { index: false, follow: false } };

export default async function AdminHomePage() {
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
  const orders = (data as Order[] | null) ?? [];

  const count = (fn: (o: Order) => boolean) => orders.filter(fn).length;
  const totalSales = orders.filter((o) => o.order_status !== "cancelled").reduce((s, o) => s + Number(o.total), 0);
  const cashCollected = orders.filter((o) => o.payment_status === "paid").reduce((s, o) => s + Number(o.total), 0);

  const stats = [
    { icon: ClipboardList, label: "Вкупно нарачки", value: String(orders.length) },
    { icon: Sparkles, label: "Нови нарачки", value: String(count((o) => o.order_status === "new")) },
    { icon: PackageCheck, label: "Доставени", value: String(count((o) => o.order_status === "delivered")) },
    { icon: PackageX, label: "Откажани", value: String(count((o) => o.order_status === "cancelled")) },
    { icon: Banknote, label: "Продажба (без откажани)", value: formatMKD(totalSales) },
    { icon: Banknote, label: "Наплатено во готово", value: formatMKD(cashCollected) },
  ];

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-forest">Преглед</h1>
      <p className="mt-1 text-charcoal/60">Дневен преглед на нарачки и продажба.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl bg-eggshell p-5 shadow-sm">
            <s.icon className="size-6 text-fresh" />
            <p className="mt-3 text-2xl font-extrabold text-forest">{s.value}</p>
            <p className="text-sm text-charcoal/60">{s.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-8 rounded-3xl bg-eggshell p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-forest">Последни нарачки</h2>
          <Link href="/admin/naracki" className="text-sm font-bold text-forest hover:underline">Сите нарачки →</Link>
        </div>
        {orders.length === 0 ? (
          <p className="mt-4 text-charcoal/60">Сè уште нема нарачки.</p>
        ) : (
          <ul className="mt-4 divide-y divide-charcoal/8">
            {orders.slice(0, 8).map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span>
                  <strong className="text-forest">{o.order_number}</strong> · {o.customer_name} · {o.customer_phone}
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-charcoal/55">{formatDateMk(o.created_at)}</span>
                  <Badge>{ORDER_STATUS_LABELS[o.order_status]}</Badge>
                  <strong>{formatMKD(Number(o.total))}</strong>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
