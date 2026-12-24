import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/data";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = { title: "Кошничка" };

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav aria-label="Патека" className="text-sm text-charcoal/55">
        <Link href="/" className="hover:text-forest hover:underline">Почетна</Link> /{" "}
        <span className="font-semibold text-forest">Кошничка</span>
      </nav>
      <h1 className="mt-3 text-3xl font-extrabold text-forest sm:text-4xl">Ваша кошничка</h1>
      <p className="mt-2 text-charcoal/65">
        Кошничката се чува во вашиот прелистувач — и при освежување на страницата и без сметка.
      </p>
      <CartView settings={settings} />
    </div>
  );
}
