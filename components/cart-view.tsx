"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Minus, Plus, ShoppingBasket, Trash2, Truck } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { computeDeliveryFee, meetsMinimumOrder, orderTotal } from "@/lib/pricing";
import type { StoreSettings } from "@/lib/types";
import { formatMKD } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function CartView({ settings }: { settings: StoreSettings }) {
  const { items, subtotal, setQuantity, remove } = useCart();
  const cfg = {
    deliveryFee: settings.default_delivery_fee,
    minimumOrder: settings.minimum_order,
    freeDeliveryThreshold: settings.free_delivery_threshold,
  };
  const fee = computeDeliveryFee(subtotal, cfg);
  const total = orderTotal(subtotal, cfg);
  const belowMin = items.length > 0 && !meetsMinimumOrder(subtotal, cfg);
  const missingToFree =
    settings.free_delivery_threshold != null && subtotal > 0 && subtotal < settings.free_delivery_threshold
      ? settings.free_delivery_threshold - subtotal
      : 0;

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-3xl bg-eggshell p-10 text-center shadow-sm">
        <ShoppingBasket className="mx-auto size-12 text-fresh" />
        <h2 className="mt-4 text-2xl font-extrabold text-forest">Вашата кошничка е празна</h2>
        <p className="mx-auto mt-2 max-w-md text-charcoal/65">
          Додајте пакување свежи јајца и нарачајте без регистрација — со плаќање при достава.
        </p>
        <Link href="/proizvodi" className="mt-6 inline-block">
          <Button size="lg">Разгледај производи <ArrowRight className="size-4" /></Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="space-y-4">
        {items.map((i) => (
          <li key={i.productId} className="flex gap-4 rounded-3xl border border-charcoal/8 bg-eggshell p-4 shadow-sm">
            <Link href={`/proizvod/${i.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-fresh-light">
              {i.imageUrl ? (
                <Image src={i.imageUrl} alt={i.name} fill sizes="96px" className="object-cover" />
              ) : (
                <span className="flex h-full items-center justify-center text-3xl">🥚</span>
              )}
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/proizvod/${i.slug}`} className="font-bold text-forest hover:underline">
                {i.name}
              </Link>
              <p className="text-sm text-charcoal/55">Пакување од {i.packageQuantity} јајца · {formatMKD(i.price)} / пакување</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center rounded-full border border-charcoal/15">
                  <button type="button" onClick={() => setQuantity(i.productId, i.quantity - 1)} className="flex size-9 items-center justify-center rounded-full text-forest hover:bg-fresh-light" aria-label="Намали количина">
                    <Minus className="size-4" />
                  </button>
                  <span className="w-8 text-center font-bold">{i.quantity}</span>
                  <button type="button" onClick={() => setQuantity(i.productId, i.quantity + 1)} className="flex size-9 items-center justify-center rounded-full text-forest hover:bg-fresh-light" aria-label="Зголеми количина">
                    <Plus className="size-4" />
                  </button>
                </span>
                <button type="button" onClick={() => remove(i.productId)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 hover:underline">
                  <Trash2 className="size-4" /> Отстрани
                </button>
              </div>
            </div>
            <div className="text-right font-extrabold text-forest">{formatMKD(i.price * i.quantity)}</div>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-3xl border border-charcoal/8 bg-eggshell p-6 shadow-sm lg:sticky lg:top-24">
        <h2 className="text-xl font-extrabold text-forest">Резиме на нарачка</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-charcoal/65">Подзбир</dt><dd className="font-semibold">{formatMKD(subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt className="flex items-center gap-1.5 text-charcoal/65"><Truck className="size-4" /> Достава (проценка)</dt>
            <dd className="font-semibold">{fee === 0 ? "Бесплатно" : formatMKD(fee)}</dd>
          </div>
          <div className="flex justify-between border-t border-charcoal/10 pt-3 text-base">
            <dt className="font-bold text-forest">Вкупно</dt><dd className="font-extrabold text-forest">{formatMKD(total)}</dd>
          </div>
        </dl>
        {missingToFree > 0 && (
          <p className="mt-4 rounded-2xl bg-fresh-light p-3 text-sm text-forest">
            Додајте уште <strong>{formatMKD(missingToFree)}</strong> за бесплатна достава.
          </p>
        )}
        {belowMin && (
          <p className="mt-4 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
            Минимална нарачка е {formatMKD(settings.minimum_order)}. Додајте уште производи за да продолжите.
          </p>
        )}
        <p className="mt-4 text-xs text-charcoal/55">
          Точната достава зависи од градот и се пресметува при наплата. Плаќање: готовина при достава.
        </p>
        <Link href="/naplata" className={belowMin ? "pointer-events-none mt-5 block opacity-40" : "mt-5 block"}>
          <Button size="lg" className="w-full" disabled={belowMin}>
            Продолжи кон наплата <ArrowRight className="size-4" />
          </Button>
        </Link>
        <Link href="/proizvodi" className="mt-3 block text-center text-sm font-bold text-forest hover:underline">
          Продолжи со купување
        </Link>
      </aside>
    </div>
  );
}
