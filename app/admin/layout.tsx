import Link from "next/link";
import { redirect } from "next/navigation";
import { ClipboardList, Egg, LayoutDashboard, Mail, Package, Settings2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/najava?next=/admin");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/profil");

  const links = [
    { href: "/admin", label: "Преглед", icon: LayoutDashboard },
    { href: "/admin/proizvodi", label: "Производи", icon: Package },
    { href: "/admin/naracki", label: "Нарачки", icon: ClipboardList },
    { href: "/admin/poraki", label: "Пораки", icon: Mail },
    { href: "/admin/podesuvanja", label: "Подесувања", icon: Settings2 },
  ];

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr]">
      <aside className="h-fit rounded-3xl bg-forest p-4 text-white lg:sticky lg:top-24">
        <div className="flex items-center gap-2 px-2 py-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-white/15"><Egg className="size-4" /></span>
          <span className="font-extrabold">Админ панел</span>
        </div>
        <span className="block px-2 pb-2 text-xs text-white/60">{user.email}</span>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Админ навигација">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/85 transition hover:bg-white/12 hover:text-white"
            >
              <l.icon className="size-4" /> {l.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="mt-3 block px-3 py-2 text-xs text-white/60 hover:text-white hover:underline">
          ← Назад кон продавницата
        </Link>
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}
