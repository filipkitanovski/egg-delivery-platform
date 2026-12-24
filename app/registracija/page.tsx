"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Невалидни податоци.");
      return;
    }
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { full_name: parsed.data.fullName, phone: parsed.data.phone },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/profil`,
      },
    });
    setBusy(false);
    if (error) {
      setError(error.message.includes("already") ? "Со оваа е-пошта веќе постои сметка. Најавете се." : "Регистрацијата не успеа. Обидете се повторно.");
      return;
    }
    toast.success("Сметката е креирана!");
    // If email confirmation is enabled, Supabase returns no session yet.
    if (data.session) router.push("/profil");
    else router.push("/najava?potvrda=1");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle>Регистрација</CardTitle>
          <p className="text-sm text-charcoal/60">
            Регистрацијата е опционална — можете да нарачате и како гостин.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div>
              <Label htmlFor="fullName">Име и презиме *</Label>
              <Input id="fullName" autoComplete="name" required value={form.fullName} onChange={set("fullName")} />
            </div>
            <div>
              <Label htmlFor="email">Е-пошта *</Label>
              <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} placeholder="ваша@email.mk" />
            </div>
            <div>
              <Label htmlFor="phone">Телефонски број *</Label>
              <Input id="phone" type="tel" autoComplete="tel" inputMode="tel" required value={form.phone} onChange={set("phone")} placeholder="070 123 456" />
            </div>
            <div>
              <Label htmlFor="password">Лозинка *</Label>
              <Input id="password" type="password" autoComplete="new-password" required value={form.password} onChange={set("password")} />
              <p className="mt-1 text-xs text-charcoal/55">Најмалку 8 карактери.</p>
            </div>
            <div>
              <Label htmlFor="confirmPassword">Потврди лозинка *</Label>
              <Input id="confirmPassword" type="password" autoComplete="new-password" required value={form.confirmPassword} onChange={set("confirmPassword")} />
            </div>
            {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" />} Регистрирај се
            </Button>
          </form>
          <p className="mt-5 text-center text-sm">
            Веќе имате сметка?{" "}
            <Link href="/najava" className="font-bold text-forest hover:underline">Најавете се</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
