"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart-provider";
import { createOrderAction } from "@/lib/actions/orders";
import { computeDeliveryFee } from "@/lib/pricing";
import type { StoreSettings } from "@/lib/types";
import { formatMKD } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  settings: StoreSettings;
  isLoggedIn: boolean;
  prefill: { name: string; phone: string };
}

export function CheckoutForm({ settings, isLoggedIn, prefill }: Props) {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idempotencyKey = useRef(
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `order-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const [form, setForm] = useState({
    customerName: prefill.name,
    customerPhone: prefill.phone,
    customerCity: "",
    deliveryAddress: "",
    apartmentDetails: "",
    deliveryNotes: "",
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const fee = computeDeliveryFee(subtotal, {
    deliveryFee: settings.default_delivery_fee,
    minimumOrder: settings.minimum_order,
    freeDeliveryThreshold: settings.free_delivery_threshold,
  });
  const total = subtotal + fee;

  const summary = useMemo(
    () =>
      items.map((i) => (
        <li key={i.productId} className="flex justify-between gap-3 py-1.5 text-sm">
          <span className="text-charcoal/75">
            {i.name} <span className="text-charcoal/45">× {i.quantity}</span>
          </span>
          <span className="font-semibold">{formatMKD(i.price * i.quantity)}</span>
        </li>
      )),
    [items]
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("Кошничката е празна.");
      return;
    }
    setBusy(true);
    const res = await createOrderAction({
      ...form,
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      idempotencyKey: idempotencyKey.current,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.message);
      toast.error(res.message);
      return;
    }
    clear();
    idempotencyKey.current =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `order-${Date.now()}`;
    toast.success("Нарачката е примена!");
    router.push(`/potvrda?broj=${encodeURIComponent(res.orderNumber)}&vkupno=${res.total}`);
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl bg-eggshell p-10 text-center shadow-sm">
        <p className="text-lg font-bold text-forest">Кошничката е празна</p>
        <p className="mt-2 text-charcoal/65">Додајте производи пред да продолжите кон наплата.</p>
        <Link href="/proizvodi" className="mt-5 inline-block">
          <Button>Разгледај производи</Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]" noValidate>
      <div className="rounded-3xl border border-charcoal/8 bg-eggshell p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-extrabold text-forest">Податоци за достава</h2>
        <p className="mt-1 text-sm text-charcoal/60">
          {isLoggedIn
            ? "Најавувани сте — податоците се пополнети од вашиот профил, но можете да ги промените за оваа достава."
            : "Нарачувате како гостин — сметка не е потребна. Најавувањето е опционално."}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="customerName">Име и презиме *</Label>
            <Input id="customerName" required autoComplete="name" value={form.customerName} onChange={set("customerName")} placeholder="На пр. Марија Стојанова" />
          </div>
          <div>
            <Label htmlFor="customerPhone">Телефонски број *</Label>
            <Input id="customerPhone" required type="tel" autoComplete="tel" inputMode="tel" value={form.customerPhone} onChange={set("customerPhone")} placeholder="070 123 456" />
          </div>
          <div>
            <Label htmlFor="customerCity">Град / општина *</Label>
            <Input id="customerCity" required autoComplete="address-level2" value={form.customerCity} onChange={set("customerCity")} placeholder="Скопје" />
          </div>
          <div>
            <Label htmlFor="deliveryAddress">Адреса за достава *</Label>
            <Input id="deliveryAddress" required autoComplete="street-address" value={form.deliveryAddress} onChange={set("deliveryAddress")} placeholder="Улица и куќен број" />
          </div>
          <div>
            <Label htmlFor="apartmentDetails">Број на стан / влез (опционално)</Label>
            <Input id="apartmentDetails" value={form.apartmentDetails} onChange={set("apartmentDetails")} placeholder="Стан 4, влез Б" />
          </div>
          <div>
            <Label htmlFor="deliveryNotes">Белешка за доставувачот (опционално)</Label>
            <Input id="deliveryNotes" value={form.deliveryNotes} onChange={set("deliveryNotes")} placeholder="На пр. по 17 часот" />
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-cream p-4">
          <p className="flex items-center gap-2 font-bold text-forest">
            <Banknote className="size-5 text-brown" /> Начин на плаќање: Готовина при достава
          </p>
          <p className="mt-1 text-sm text-charcoal/65">
            Ја плаќате нарачката кај доставувачот кога ќе ги примите јајцата. Онлајн плаќање со картичка не е достапно.
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto" disabled={busy}>
          {busy ? <Loader2 className="size-5 animate-spin" /> : <ShieldCheck className="size-5" />}
          {busy ? "Се обработува…" : `Потврди нарачка · ${formatMKD(total)}`}
        </Button>
        <p className="mt-3 text-xs text-charcoal/55">
          Со потврдување се согласувате со Условите за користење и Политиката за приватност.
        </p>
      </div>

      <aside className="h-fit rounded-3xl border border-charcoal/8 bg-eggshell p-6 shadow-sm lg:sticky lg:top-24">
        <h2 className="text-lg font-extrabold text-forest">Вашата нарачка</h2>
        <ul className="mt-3 divide-y divide-charcoal/8">{summary}</ul>
        <dl className="mt-4 space-y-2 border-t border-charcoal/10 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-charcoal/65">Подзбир</dt><dd className="font-semibold">{formatMKD(subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt className="text-charcoal/65">Достава (проценка)</dt>
            <dd className="font-semibold">{fee === 0 ? "Бесплатно" : formatMKD(fee)}</dd>
          </div>
          <div className="flex justify-between text-base">
            <dt className="font-bold text-forest">Вкупно за плаќање при достава</dt>
            <dd className="font-extrabold text-forest">{formatMKD(total)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-charcoal/55">
          Доставата за вашиот град се пресметува на серверот пред потврда, а серверот секогаш ги користи вистинските цени од базата.
        </p>
      </aside>
    </form>
  );
}
