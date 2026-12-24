"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { saveSettingsAction, saveZoneAction } from "@/lib/actions/admin";
import type { DeliveryZone, StoreSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    storeName: settings.store_name,
    contactPhone: settings.contact_phone ?? "",
    contactEmail: settings.contact_email ?? "",
    businessAddress: settings.business_address ?? "",
    facebookUrl: settings.facebook_url ?? "",
    instagramUrl: settings.instagram_url ?? "",
    workingHours: settings.working_hours ?? "",
    minimumOrder: String(settings.minimum_order),
    freeDeliveryThreshold: settings.free_delivery_threshold != null ? String(settings.free_delivery_threshold) : "",
    defaultDeliveryFee: String(settings.default_delivery_fee),
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await saveSettingsAction({
      ...form,
      freeDeliveryThreshold: form.freeDeliveryThreshold === "" ? null : Number(form.freeDeliveryThreshold),
    });
    setBusy(false);
    if (!res.ok) return toast.error(res.message);
    toast.success(res.message);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-3xl bg-eggshell p-6 shadow-sm" noValidate>
      <h2 className="text-xl font-extrabold text-forest">Податоци за продавницата</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="storeName">Име на продавница</Label><Input id="storeName" value={form.storeName} onChange={set("storeName")} /></div>
        <div><Label htmlFor="contactPhone">Телефон</Label><Input id="contactPhone" value={form.contactPhone} onChange={set("contactPhone")} /></div>
        <div><Label htmlFor="contactEmail">Е-пошта</Label><Input id="contactEmail" type="email" value={form.contactEmail} onChange={set("contactEmail")} /></div>
        <div><Label htmlFor="workingHours">Работно време</Label><Input id="workingHours" value={form.workingHours} onChange={set("workingHours")} placeholder="Пон–Саб 08:00–20:00" /></div>
        <div className="sm:col-span-2"><Label htmlFor="businessAddress">Адреса</Label><Input id="businessAddress" value={form.businessAddress} onChange={set("businessAddress")} /></div>
        <div><Label htmlFor="facebookUrl">Facebook URL</Label><Input id="facebookUrl" value={form.facebookUrl} onChange={set("facebookUrl")} /></div>
        <div><Label htmlFor="instagramUrl">Instagram URL</Label><Input id="instagramUrl" value={form.instagramUrl} onChange={set("instagramUrl")} /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><Label htmlFor="minimumOrder">Минимална нарачка (ден.)</Label><Input id="minimumOrder" type="number" min="0" value={form.minimumOrder} onChange={set("minimumOrder")} /></div>
        <div><Label htmlFor="freeDeliveryThreshold">Бесплатна достава над (ден.)</Label><Input id="freeDeliveryThreshold" type="number" min="0" value={form.freeDeliveryThreshold} onChange={set("freeDeliveryThreshold")} placeholder="600" /></div>
        <div><Label htmlFor="defaultDeliveryFee">Стандардна достава (ден.)</Label><Input id="defaultDeliveryFee" type="number" min="0" value={form.defaultDeliveryFee} onChange={set("defaultDeliveryFee")} /></div>
      </div>
      <Button type="submit" size="lg" disabled={busy}>{busy && <Loader2 className="size-4 animate-spin" />} Зачувај подесувања</Button>
    </form>
  );
}

export function ZoneForm({ zone }: { zone: DeliveryZone | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    id: zone?.id ?? "",
    zoneName: zone?.zone_name ?? "",
    city: zone?.city ?? "",
    deliveryFee: String(zone?.delivery_fee ?? 50),
    minimumOrder: String(zone?.minimum_order ?? 0),
    isActive: zone?.is_active ?? true,
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await saveZoneAction(form);
    setBusy(false);
    if (!res.ok) return toast.error(res.message);
    toast.success(res.message);
    if (!zone) setForm({ id: "", zoneName: "", city: "", deliveryFee: "50", minimumOrder: "0", isActive: true });
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-3xl bg-eggshell p-6 shadow-sm" noValidate>
      <h3 className="font-extrabold text-forest">{zone ? `Зона: ${zone.city}` : "Нова зона на достава"}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor={`zoneName-${form.id || "new"}`}>Назив на зона</Label><Input id={`zoneName-${form.id || "new"}`} value={form.zoneName} onChange={set("zoneName")} placeholder="Скопје и околина" /></div>
        <div><Label htmlFor={`city-${form.id || "new"}`}>Град (точно како при нарачка)</Label><Input id={`city-${form.id || "new"}`} value={form.city} onChange={set("city")} placeholder="Скопје" /></div>
        <div><Label htmlFor={`fee-${form.id || "new"}`}>Цена на достава (ден.)</Label><Input id={`fee-${form.id || "new"}`} type="number" min="0" value={form.deliveryFee} onChange={set("deliveryFee")} /></div>
        <div><Label htmlFor={`min-${form.id || "new"}`}>Минимална нарачка (ден.)</Label><Input id={`min-${form.id || "new"}`} type="number" min="0" value={form.minimumOrder} onChange={set("minimumOrder")} /></div>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} className="size-4 accent-[#234B35]" />
        Активна зона
      </label>
      <Button type="submit" disabled={busy}>{busy && <Loader2 className="size-4 animate-spin" />} {zone ? "Зачувај зона" : "Додај зона"}</Button>
    </form>
  );
}
