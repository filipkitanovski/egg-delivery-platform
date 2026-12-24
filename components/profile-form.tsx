"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { saveProfileAction } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileForm({ fullName, phone }: { fullName: string; phone: string }) {
  const router = useRouter();
  const [name, setName] = useState(fullName);
  const [phoneValue, setPhoneValue] = useState(phone);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await saveProfileAction({ fullName: name, phone: phoneValue });
    setBusy(false);
    if (!res.ok) return toast.error(res.message);
    toast.success(res.message);
    router.refresh();
  }

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="fullName">Име и презиме</Label>
        <Input id="fullName" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </div>
      <div>
        <Label htmlFor="phone">Телефонски број</Label>
        <Input id="phone" type="tel" inputMode="tel" value={phoneValue} onChange={(e) => setPhoneValue(e.target.value)} autoComplete="tel" placeholder="070 123 456" />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>
          {busy && <Loader2 className="size-4 animate-spin" />} Зачувај
        </Button>
        <Button type="button" variant="outline" onClick={logout}>
          <LogOut className="size-4" /> Одјави се
        </Button>
      </div>
    </form>
  );
}
