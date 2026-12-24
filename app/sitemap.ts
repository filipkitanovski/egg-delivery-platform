import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/proizvodi", "/za-nas", "/kontakt", "/dostava", "/privatnost", "/uslovi", "/najava", "/registracija"];
  const entries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${SITE_URL}${r}`,
    changeFrequency: r === "" ? "weekly" : "monthly",
    priority: r === "" ? 1 : 0.7,
  }));

  try {
    const supabase = await createClient();
    const { data } = await supabase.from("products").select("slug,updated_at").eq("is_active", true);
    for (const p of data ?? []) {
      entries.push({
        url: `${SITE_URL}/proizvod/${p.slug}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch {
    /* sitemap still returns static routes */
  }
  return entries;
}
