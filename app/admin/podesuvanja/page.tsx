import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/data";
import type { DeliveryZone } from "@/lib/types";
import { SettingsForm, ZoneForm } from "@/components/admin/settings-forms";

export const metadata = { title: "Админ — подесувања", robots: { index: false, follow: false } };

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  const supabase = await createClient();
  const { data } = await supabase.from("delivery_zones").select("*").order("city");
  const zones = (data as DeliveryZone[] | null) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-forest">Подесувања</h1>
        <p className="mt-1 text-charcoal/60">Податоци за продавницата, цени на достава и зони.</p>
      </div>

      <SettingsForm settings={settings} />

      <div>
        <h2 className="text-xl font-extrabold text-forest">Зони на достава</h2>
        <p className="mt-1 text-sm text-charcoal/60">
          Градот од нарачката се совпаѓа со зоната (без големи/мали букви). Ако нема зона, се применува стандардната цена.
        </p>
      </div>
      <ZoneForm zone={null} />
      {zones.map((z) => (
        <ZoneForm key={z.id} zone={z} />
      ))}
    </div>
  );
}
