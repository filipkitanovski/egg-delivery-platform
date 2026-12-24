"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkoutSchema, contactSchema } from "@/lib/validation";
import { rateLimited } from "@/lib/rate-limit";

export type ActionResult =
  | { ok: true; orderNumber: string; total: number; orderId: string }
  | { ok: false; message: string };

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/**
 * Guest + registered checkout. Prices, delivery fee and stock are computed
 * server-side by the create_order RPC — browser-sent prices are never trusted.
 */
export async function createOrderAction(input: unknown): Promise<ActionResult> {
  const ip = await clientIp();
  if (rateLimited(`order:${ip}`, 10, 10 * 60 * 1000)) {
    return { ok: false, message: "Премногу обиди за кратко време. Обидете се повторно подоцна." };
  }

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Невалидни податоци за нарачка." };
  }
  const d = parsed.data;

  // Merge duplicate product lines.
  const merged = new Map<string, number>();
  for (const i of d.items) merged.set(i.productId, (merged.get(i.productId) ?? 0) + i.quantity);
  const items = [...merged.entries()].map(([productId, quantity]) => ({ productId, quantity }));

  // Optional session — guests order without an account.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("create_order", {
    p_user_id: user?.id ?? null,
    p_customer_name: d.customerName,
    p_customer_phone: d.customerPhone,
    p_customer_city: d.customerCity,
    p_delivery_address: d.deliveryAddress,
    p_apartment_details: d.apartmentDetails || null,
    p_delivery_notes: d.deliveryNotes || null,
    p_items: items,
    p_idempotency_key: d.idempotencyKey,
  });

  if (error || !data?.[0]) {
    const msg = error?.message ?? "";
    if (/залиха|достап|празна|Минимална|количина/i.test(msg)) {
      return { ok: false, message: msg };
    }
    console.error("create_order failed:", error);
    return { ok: false, message: "Нарачката не можеше да се обработи. Обидете се повторно." };
  }

  return {
    ok: true,
    orderNumber: data[0].out_order_number,
    total: Number(data[0].out_total),
    orderId: data[0].out_order_id,
  };
}

export async function submitContactAction(input: unknown): Promise<{ ok: boolean; message: string }> {
  const ip = await clientIp();
  if (rateLimited(`contact:${ip}`, 5, 60 * 60 * 1000)) {
    return { ok: false, message: "Премногу пораки за кратко време. Обидете се подоцна." };
  }
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Невалидни податоци." };
  }
  const admin = createAdminClient();
  const { error } = await admin.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    message: parsed.data.message,
  });
  if (error) {
    console.error("contact insert failed:", error);
    return { ok: false, message: "Пораката не можеше да се испрати. Обидете се повторно." };
  }
  return { ok: true, message: "Ви благодариме! Пораката е примена." };
}
