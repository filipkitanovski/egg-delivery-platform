"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { saveProductAction } from "@/lib/actions/admin";
import type { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProductForm({ product }: { product: Product | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    id: product?.id ?? "",
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    price: String(product?.price ?? ""),
    compareAtPrice: product?.compare_at_price != null ? String(product.compare_at_price) : "",
    imageUrl: product?.image_url ?? "",
    category: product?.category ?? "Класични јајца",
    packageQuantity: String(product?.package_quantity ?? 10),
    eggSize: product?.egg_size ?? "",
    stockQuantity: String(product?.stock_quantity ?? 0),
    isActive: product?.is_active ?? true,
    isFeatured: product?.is_featured ?? false,
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const supabase = createClient();
    const ext = file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "jpg";
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("products").upload(path, file, { contentType: file.type, upsert: false });
    setUploading(false);
    if (error) return toast.error("Прикачувањето не успеа: " + error.message);
    const { data } = supabase.storage.from("products").getPublicUrl(path);
    setForm((f) => ({ ...f, imageUrl: data.publicUrl }));
    toast.success("Сликата е прикачена.");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await saveProductAction({
      ...form,
      compareAtPrice: form.compareAtPrice === "" ? null : Number(form.compareAtPrice),
      eggSize: form.eggSize || "",
    });
    setBusy(false);
    if (!res.ok) return toast.error(res.message);
    toast.success(res.message);
    router.push("/admin/proizvodi");
    router.refresh();
  }

  const selectClass =
    "h-11 w-full rounded-xl border border-charcoal/15 bg-eggshell px-3 text-base shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fresh";

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5 rounded-3xl bg-eggshell p-6 shadow-sm" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Назив *</Label>
          <Input id="name" required value={form.name} onChange={set("name")} placeholder="Јајца L" />
        </div>
        <div>
          <Label htmlFor="slug">URLslug (празно = од назив)</Label>
          <Input id="slug" value={form.slug} onChange={set("slug")} placeholder="jajca-l-10" />
        </div>
      </div>

      <div>
        <Label htmlFor="description">Опис</Label>
        <Textarea id="description" rows={4} value={form.description} onChange={set("description")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="price">Цена (МКД) *</Label>
          <Input id="price" type="number" min="0" step="1" required value={form.price} onChange={set("price")} />
        </div>
        <div>
          <Label htmlFor="compareAtPrice">Стара цена (попуст, опционално)</Label>
          <Input id="compareAtPrice" type="number" min="0" step="1" value={form.compareAtPrice} onChange={set("compareAtPrice")} />
        </div>
        <div>
          <Label htmlFor="stockQuantity">Залиха (пакувања) *</Label>
          <Input id="stockQuantity" type="number" min="0" step="1" required value={form.stockQuantity} onChange={set("stockQuantity")} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="category">Категорија *</Label>
          <Input id="category" required value={form.category} onChange={set("category")} placeholder="Класични јајца" list="categories" />
          <datalist id="categories">
            <option value="Класични јајца" />
            <option value="Домашни јајца" />
          </datalist>
        </div>
        <div>
          <Label htmlFor="packageQuantity">Јајца во пакување *</Label>
          <Input id="packageQuantity" type="number" min="1" step="1" required value={form.packageQuantity} onChange={set("packageQuantity")} />
        </div>
        <div>
          <Label htmlFor="eggSize">Големина на јајце</Label>
          <select id="eggSize" value={form.eggSize} onChange={set("eggSize")} className={selectClass}>
            <option value="">— без големина —</option>
            {["S", "M", "L", "XL"].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="imageUrl">URL на слика</Label>
          <Input id="imageUrl" value={form.imageUrl} onChange={set("imageUrl")} placeholder="https://…" />
        </div>
        <div>
          <Label htmlFor="file">Или прикачете слика (Supabase Storage)</Label>
          <Input id="file" type="file" accept="image/*" onChange={onFile} disabled={uploading} />
          {uploading && <p className="mt-1 flex items-center gap-1 text-sm text-charcoal/60"><Loader2 className="size-4 animate-spin" /> Се прикачува…</p>}
        </div>
      </div>
      {form.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={form.imageUrl} alt="Преглед на производ" className="h-40 rounded-2xl object-cover" />
      )}

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} className="size-4 accent-[#234B35]" />
          Активен (видлив во продавницата)
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))} className="size-4 accent-[#234B35]" />
          Издвоен на почетна
        </label>
      </div>

      <Button type="submit" size="lg" disabled={busy || uploading}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
        {product ? "Зачувај измени" : "Креирај производ"}
      </Button>
    </form>
  );
}
