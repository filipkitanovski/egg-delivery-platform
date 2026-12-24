import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ClipboardList, LayoutDashboard } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/profile-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Мој профил", robots: { index: false, follow: false } };

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/najava?next=/profil");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const isAdmin = profile?.role === "admin";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-forest">Мој профил</h1>
      <p className="mt-2 text-charcoal/65">Најавени сте како <strong>{user.email}</strong></p>

      <Card className="mt-8">
        <CardHeader><CardTitle>Лични податоци</CardTitle></CardHeader>
        <CardContent>
          <ProfileForm
            fullName={profile?.full_name ?? user.user_metadata?.full_name ?? ""}
            phone={profile?.phone ?? user.user_metadata?.phone ?? ""}
          />
          <p className="mt-4 text-xs text-charcoal/55">
            За промена на лозинката користете ја страницата „Заборавена лозинка“.
          </p>
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link href="/moi-naracki">
          <Button variant="outline" size="lg" className="w-full"><ClipboardList className="size-4" /> Мои нарачки</Button>
        </Link>
        {isAdmin && (
          <Link href="/admin">
            <Button variant="brown" size="lg" className="w-full"><LayoutDashboard className="size-4" /> Админ панел</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
