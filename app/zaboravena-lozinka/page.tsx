"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-lozinka`,
    });
    setBusy(false);
    if (error) {
      setError("Е-поштата не беше испратена. Проверете ја адресата и обидете се повторно.");
      return;
    }
    setSent(true);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle>Заборавена лозинка</CardTitle>
          <p className="text-sm text-charcoal/60">Внесете ја е-поштата — ќе ви испратиме врска за поставување нова лозинка.</p>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="rounded-2xl bg-fresh-light p-4 text-sm text-forest">
              Ако сметката постои, е-поштата е испратена. Проверете го сандачето (и папката „Спам“), па кликнете на врската.
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4" noValidate>
              <div>
                <Label htmlFor="email">Е-пошта</Label>
                <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
              <Button type="submit" size="lg" className="w-full" disabled={busy}>
                {busy && <Loader2 className="size-4 animate-spin" />} Испрати врска
              </Button>
            </form>
          )}
          <p className="mt-5 text-center text-sm">
            <Link href="/najava" className="font-bold text-forest hover:underline">Назад кон најава</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
