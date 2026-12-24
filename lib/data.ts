import { createClient } from "@/lib/supabase/server";
import { FALLBACK_SETTINGS } from "@/lib/site";
import type { Product, StoreSettings } from "@/lib/types";

export async function getSettings(): Promise<StoreSettings> {
  const supabase = await createClient();
  const { data } = await supabase.from("store_settings").select("*").eq("id", true).maybeSingle();
  return (data as StoreSettings | null) ?? FALLBACK_SETTINGS;
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: true })
    .limit(limit);
  return (data as Product[] | null) ?? [];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
  return (data as Product | null) ?? null;
}
