"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { markPaymentPaidAction, updateOrderStatusAction } from "@/lib/actions/admin";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";

const STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

export function OrderActions({ orderId, status, paymentStatus }: {
  orderId: string;
  status: OrderStatus;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [next, setNext] = useState<OrderStatus>(status);
  const [busy, setBusy] = useState(false);

  async function changeStatus() {
    if (next === status) return;
    const label = ORDER_STATUS_LABELS[next];
    if (!window.confirm(`Да се смени статусот во „${label}“?`)) return;
    setBusy(true);
    const res = await updateOrderStatusAction({ orderId, status: next });
    setBusy(false);
    if (!res.ok) return toast.error(res.message);
    toast.success(res.message);
    router.refresh();
  }

  async function markPaid() {
    if (!window.confirm("Да се означи нарачката како платена во готово?")) return;
    setBusy(true);
    const res = await markPaymentPaidAction(orderId);
    setBusy(false);
    if (!res.ok) return toast.error(res.message);
    toast.success(res.message);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`status-${orderId}`}>Нов статус</label>
      <select
        id={`status-${orderId}`}
        value={next}
        onChange={(e) => setNext(e.target.value as OrderStatus)}
        className="h-10 rounded-xl border border-charcoal/15 bg-eggshell px-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fresh"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
        ))}
      </select>
      <Button type="button" size="sm" onClick={changeStatus} disabled={busy || next === status}>
        {busy && <Loader2 className="size-3.5 animate-spin" />} Промени
      </Button>
      {paymentStatus === "unpaid" && (
        <Button type="button" size="sm" variant="brown" onClick={markPaid} disabled={busy}>
          <Banknote className="size-3.5" /> Означи платено
        </Button>
      )}
    </div>
  );
}
