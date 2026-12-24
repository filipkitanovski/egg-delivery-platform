"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { submitContactAction } from "@/lib/actions/orders";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await submitContactAction(form);
    setBusy(false);
    if (!res.ok) return toast.error(res.message);
    toast.success(res.message);
    setForm({ name: "", email: "", phone: "", message: "" });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Име и презиме *</Label>
          <Input id="name" required value={form.name} onChange={set("name")} autoComplete="name" />
        </div>
        <div>
          <Label htmlFor="email">Е-пошта *</Label>
          <Input id="email" type="email" required value={form.email} onChange={set("email")} autoComplete="email" />
        </div>
      </div>
      <div>
        <Label htmlFor="phone">Телефон (опционално)</Label>
        <Input id="phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" />
      </div>
      <div>
        <Label htmlFor="message">Порака *</Label>
        <Textarea id="message" required rows={6} value={form.message} onChange={set("message")} placeholder="Прашање за нарачка, достава или соработка…" />
      </div>
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        Испрати порака
      </Button>
    </form>
  );
}
