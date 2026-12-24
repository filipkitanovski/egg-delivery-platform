"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { productSchema, settingsSchema, zoneSchema, profileSchema } from "@/lib/validation";
import { slugifyMk } from "@/lib/utils";
import { z } from "zod";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Најавата е потребна.");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") throw new Error("Немате администраторски пристап.");
  return { supabase, user };
}

type R = { ok: boolean; message: string; id?: string };

export async function saveProductAction(input: unknown): Promise<R> {
  try {
    const { supabase } = await requireAdmin();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Невалидни податоци." };
    const d = parsed.data;

    let slug = d.slug?.trim() ? slugifyMk(d.slug) : slugifyMk(d.name);
    if (!slug) slug = `proizvod-${Date.now()}`;
    const { data: clash } = await supabase.from("products").select("id,slug").eq("slug", slug).maybeSingle();
    if (clash && clash.id !== d.id) slug = `${slug}-${Date.now().toString(36)}`;

    const row = {
      name: d.name,
      slug,
      description: d.description || null,
      price: d.price,
      compare_at_price: d.compareAtPrice ?? null,
      image_url: d.imageUrl || null,
      category: d.category,
      package_quantity: d.packageQuantity,
      egg_size: d.eggSize ? d.eggSize : null,
      stock_quantity: d.stockQuantity,
      is_active: d.isActive,
      is_featured: d.isFeatured,
    };

    if (d.id) {
      const { error } = await supabase.from("products").update(row).eq("id", d.id);
      if (error) throw error;
      revalidatePath("/proizvodi");
      revalidatePath(`/proizvod/${slug}`);
      return { ok: true, message: "Производот е ажуриран.", id: d.id };
    }
    const { data, error } = await supabase.from("products").insert(row).select("id").single();
    if (error) throw error;
    revalidatePath("/proizvodi");
    return { ok: true, message: "Производот е креиран.", id: data.id };
  } catch (e) {
    console.error("saveProduct:", e);
    return { ok: false, message: "Грешка при зачувување на производот." };
  }
}

const statusSchema = z.object({
  orderId: z.uuid(),
  status: z.enum(["new", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"]),
});

export async function updateOrderStatusAction(input: unknown): Promise<R> {
  try {
    const { supabase, user } = await requireAdmin();
    const parsed = statusSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Невалиден статус." };
    const { orderId, status } = parsed.data;

    const { data: old } = await supabase.from("orders").select("order_status").eq("id", orderId).single();
    if (!old) return { ok: false, message: "Нарачката не е пронајдена." };
    if (old.order_status === status) return { ok: true, message: "Статусот е веќе поставен." };

    const { error } = await supabase.from("orders").update({ order_status: status as OrderStatus }).eq("id", orderId);
    if (error) throw error;
    await supabase.from("order_status_history").insert({
      order_id: orderId,
      previous_status: old.order_status,
      new_status: status,
      changed_by: user.id,
    });
    revalidatePath("/admin/naracki");
    revalidatePath("/moi-naracki");
    return { ok: true, message: "Статусот е ажуриран." };
  } catch (e) {
    console.error("updateOrderStatus:", e);
    return { ok: false, message: "Грешка при ажурирање на статусот." };
  }
}

export async function markPaymentPaidAction(orderId: unknown): Promise<R> {
  try {
    const { supabase } = await requireAdmin();
    const id = z.uuid().safeParse(orderId);
    if (!id.success) return { ok: false, message: "Невалидна нарачка." };
    const status: PaymentStatus = "paid";
    const { error } = await supabase.from("orders").update({ payment_status: status }).eq("id", id.data);
    if (error) throw error;
    revalidatePath("/admin/naracki");
    return { ok: true, message: "Плаќањето е означено како платено." };
  } catch (e) {
    console.error("markPaymentPaid:", e);
    return { ok: false, message: "Грешка при ажурирање на плаќањето." };
  }
}

export async function saveSettingsAction(input: unknown): Promise<R> {
  try {
    const { supabase } = await requireAdmin();
    const parsed = settingsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Невалидни податоци." };
    const d = parsed.data;
    const { error } = await supabase.from("store_settings").update({
      store_name: d.storeName,
      contact_phone: d.contactPhone || null,
      contact_email: d.contactEmail || null,
      business_address: d.businessAddress || null,
      facebook_url: d.facebookUrl || null,
      instagram_url: d.instagramUrl || null,
      working_hours: d.workingHours || null,
      minimum_order: d.minimumOrder,
      free_delivery_threshold: d.freeDeliveryThreshold ?? null,
      default_delivery_fee: d.defaultDeliveryFee,
    }).eq("id", true);
    if (error) throw error;
    revalidatePath("/", "layout");
    return { ok: true, message: "Подесувањата се зачувани." };
  } catch (e) {
    console.error("saveSettings:", e);
    return { ok: false, message: "Грешка при зачувување на подесувањата." };
  }
}

export async function saveZoneAction(input: unknown): Promise<R> {
  try {
    const { supabase } = await requireAdmin();
    const parsed = zoneSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Невалидни податоци." };
    const d = parsed.data;
    const row = { zone_name: d.zoneName, city: d.city, delivery_fee: d.deliveryFee, minimum_order: d.minimumOrder, is_active: d.isActive };
    if (d.id) {
      const { error } = await supabase.from("delivery_zones").update(row).eq("id", d.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("delivery_zones").insert(row);
      if (error) throw error;
    }
    revalidatePath("/admin/podesuvanja");
    return { ok: true, message: "Зоната е зачувана." };
  } catch (e) {
    console.error("saveZone:", e);
    return { ok: false, message: "Грешка при зачувување на зоната." };
  }
}

export async function saveProfileAction(input: unknown): Promise<R> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, message: "Најавата е истечена. Најавете се повторно." };
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Невалидни податоци." };
    const { error } = await supabase.from("profiles").update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
    }).eq("id", user.id);
    if (error) throw error;
    revalidatePath("/profil");
    return { ok: true, message: "Профилот е ажуриран." };
  } catch (e) {
    console.error("saveProfile:", e);
    return { ok: false, message: "Грешка при зачувување на профилот." };
  }
}
