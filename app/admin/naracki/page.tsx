import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, type OrderStatus, type OrderWithItems } from "@/lib/types";
import { formatDateMk, formatMKD } from "@/lib/utils";
import { OrderActions } from "@/components/admin/order-actions";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Админ — нарачки", robots: { index: false, follow: false } };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();

  let query = supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
  if (sp.status && sp.status in ORDER_STATUS_LABELS) query = query.eq("order_status", sp.status);
  const { data } = await query;
  const orders = (data as OrderWithItems[] | null) ?? [];

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-forest">Нарачки</h1>
      <p className="mt-1 text-charcoal/60">Потврдете, подгответе и испратете. При откажување залихата се враќа автоматски.</p>

      <div className="mt-5 flex flex-wrap gap-2" role="navigation" aria-label="Филтер по статус">
        <Link
          href="/admin/naracki"
          className={`rounded-full px-3.5 py-2 text-sm font-semibold ${!sp.status ? "bg-forest text-white" : "bg-eggshell text-forest hover:bg-fresh-light"}`}
        >
          Сите
        </Link>
        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((s) => (
          <Link
            key={s}
            href={`/admin/naracki?status=${s}`}
            className={`rounded-full px-3.5 py-2 text-sm font-semibold ${sp.status === s ? "bg-forest text-white" : "bg-eggshell text-forest hover:bg-fresh-light"}`}
          >
            {ORDER_STATUS_LABELS[s]}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-fresh-light p-8 text-center text-forest">Нема нарачки за овој статус.</p>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((o) => (
            <article key={o.id} className="rounded-3xl bg-eggshell p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-forest">{o.order_number}</h2>
                  <p className="text-sm text-charcoal/60">{formatDateMk(o.created_at)} · {o.user_id ? "Регистриран купувач" : "Гостинска нарачка"}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge>{ORDER_STATUS_LABELS[o.order_status]}</Badge>
                  <Badge className={o.payment_status === "paid" ? "bg-forest text-white" : "bg-amber-50 text-amber-900"}>
                    Плаќање: {PAYMENT_STATUS_LABELS[o.payment_status]} (готовина при достава)
                  </Badge>
                </div>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-2xl bg-cream p-3">
                  <dt className="text-charcoal/55">Купувач</dt>
                  <dd className="font-bold">{o.customer_name}</dd>
                  <dd>{o.customer_phone}</dd>
                </div>
                <div className="rounded-2xl bg-cream p-3">
                  <dt className="text-charcoal/55">Достава</dt>
                  <dd className="font-bold">{o.customer_city}</dd>
                  <dd>{o.delivery_address}{o.apartment_details ? ` · ${o.apartment_details}` : ""}</dd>
                  {o.delivery_notes && <dd className="mt-1 text-charcoal/65">Белешка: {o.delivery_notes}</dd>}
                </div>
                <div className="rounded-2xl bg-cream p-3">
                  <dt className="text-charcoal/55">Износи</dt>
                  <dd>Подзбир: {formatMKD(Number(o.subtotal))}</dd>
                  <dd>Достава: {formatMKD(Number(o.delivery_fee))}</dd>
                  <dd className="font-extrabold text-forest">Вкупно: {formatMKD(Number(o.total))}</dd>
                </div>
              </dl>

              <ul className="mt-4 divide-y divide-charcoal/8 text-sm">
                {(o.order_items ?? []).map((i) => (
                  <li key={i.id} className="flex justify-between py-2">
                    <span>{i.product_name_snapshot} × {i.quantity} <span className="text-charcoal/50">({formatMKD(Number(i.unit_price_snapshot))}/пак.)</span></span>
                    <span className="font-semibold">{formatMKD(Number(i.line_total))}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 border-t border-charcoal/10 pt-4">
                <OrderActions orderId={o.id} status={o.order_status} paymentStatus={o.payment_status} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
