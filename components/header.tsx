"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Egg, Menu, ShoppingBasket, User, X } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Почетна" },
  { href: "/proizvodi", label: "Производи" },
  { href: "/za-nas", label: "За нас" },
  { href: "/kontakt", label: "Контакт" },
];

export function Header({ storeName }: { storeName: string }) {
  const { count } = useCart();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) =>
      setUserEmail(session?.user?.email ?? null)
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal/8 bg-eggshell/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${storeName} — почетна`}>
          <span className="flex size-10 items-center justify-center rounded-full bg-forest text-white">
            <Egg className="size-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-forest">{storeName}</span>
            <span className="block text-[11px] font-medium text-brown">свежи јајца · достава дома</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Главна навигација">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-charcoal/80 transition hover:bg-fresh-light hover:text-forest"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <Link
            href={userEmail ? "/profil" : "/najava"}
            className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-forest transition hover:bg-fresh-light sm:inline-flex"
          >
            <User className="size-4" />
            {userEmail ? "Мој профил" : "Најави се"}
          </Link>
          <Link
            href="/korpa"
            className="relative inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-dark"
            aria-label={`Кошничка, ${count} производи`}
          >
            <ShoppingBasket className="size-4" />
            <span className="hidden sm:inline">Кошничка</span>
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-brown text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full text-forest hover:bg-fresh-light md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Затвори мени" : "Отвори мени"}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <div className={cn("border-t border-charcoal/8 px-4 py-2 md:hidden", open ? "block" : "hidden")}>
        <nav className="flex flex-col" aria-label="Мобилна навигација">
          {[...NAV, { href: userEmail ? "/profil" : "/najava", label: userEmail ? "Мој профил" : "Најави се" }].map((n) => (
            <Link
              key={n.href + n.label}
              href={n.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 text-base font-semibold text-charcoal/85 hover:bg-fresh-light"
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
