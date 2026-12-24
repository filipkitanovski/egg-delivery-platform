import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = {
  title: "Наплата — потврда на нарачка",
  description: "Завршете ја нарачката на свежи јајца. Гостинска нарачка без регистрација, плаќање при достава.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const settings = await getSettings();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let prefill = { name: "", phone: "" };
  if (user) {
    const { data } = await supabase.from("profiles").select("full_name,phone").eq("id", user.id).maybeSingle();
    prefill = {
      name: data?.full_name ?? user.user_metadata?.full_name ?? "",
      phone: data?.phone ?? user.user_metadata?.phone ?? "",
    };
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav aria-label="Патека" className="text-sm text-charcoal/55">
        <Link href="/" className="hover:text-forest hover:underline">Почетна</Link> /{" "}
        <Link href="/korpa" className="hover:text-forest hover:underline">Кошничка</Link> /{" "}
        <span className="font-semibold text-forest">Наплата</span>
      </nav>
      <h1 className="mt-3 text-3xl font-extrabold text-forest sm:text-4xl">Наплата</h1>
      {!user && (
        <p className="mt-3 rounded-2xl bg-fresh-light p-4 text-sm text-forest">
          Нарачувате како гостин — нема потреба од регистрација.{" "}
          <Link href="/najava?next=/naplata" className="font-bold underline">Најавете се ако имате сметка</Link>{" "}
          за пополнети податоци.
        </p>
      )}
      <CheckoutForm settings={settings} isLoggedIn={!!user} prefill={prefill} />
    </div>
  );
}
