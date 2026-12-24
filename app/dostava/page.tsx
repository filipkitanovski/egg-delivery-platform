import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/data";
import type { DeliveryZone } from "@/lib/types";
import { formatMKD } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Информации за достава",
  description: "Зони на достава, цени, минимална нарачка и услови за бесплатна достава на јајца.",
};

export default async function DeliveryPage() {
  const settings = await getSettings();
  const supabase = await createClient();
  const { data } = await supabase.from("delivery_zones").select("*").eq("is_active", true).order("city");
  const zones = (data as DeliveryZone[] | null) ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-forest sm:text-4xl">Информации за достава</h1>
      <p className="mt-3 leading-relaxed text-charcoal/70">
        Доставата ја вршиме со сопствено возило до адресата што ќе ја внесете при нарачка. Плаќањето е{" "}
        <strong>при достава — во готово</strong>. Точната цена за вашиот град се пресметува автоматски при наплата
        според зоната, а вкупниот износ го гледате пред да ја потврдите нарачката.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-eggshell p-5 shadow-sm">
          <p className="text-sm text-charcoal/60">Стандардна достава</p>
          <p className="mt-1 text-2xl font-extrabold text-forest">{formatMKD(settings.default_delivery_fee)}</p>
        </div>
        <div className="rounded-3xl bg-eggshell p-5 shadow-sm">
          <p className="text-sm text-charcoal/60">Минимална нарачка</p>
          <p className="mt-1 text-2xl font-extrabold text-forest">{formatMKD(settings.minimum_order)}</p>
        </div>
        <div className="rounded-3xl bg-eggshell p-5 shadow-sm">
          <p className="text-sm text-charcoal/60">Бесплатна достава над</p>
          <p className="mt-1 text-2xl font-extrabold text-forest">
            {settings.free_delivery_threshold != null ? formatMKD(settings.free_delivery_threshold) : "—"}
          </p>
        </div>
      </div>

      <Card className="mt-8">
        <CardHeader><CardTitle>Зони на достава</CardTitle></CardHeader>
        <CardContent>
          {zones.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead>
                  <tr className="border-b border-charcoal/10 text-charcoal/60">
                    <th className="py-2 pr-3 font-semibold">Град</th>
                    <th className="py-2 pr-3 font-semibold">Зона</th>
                    <th className="py-2 pr-3 font-semibold">Достава</th>
                    <th className="py-2 font-semibold">Мин. нарачка</th>
                  </tr>
                </thead>
                <tbody>
                  {zones.map((z) => (
                    <tr key={z.id} className="border-b border-charcoal/5">
                      <td className="py-2.5 pr-3 font-semibold text-forest">{z.city}</td>
                      <td className="py-2.5 pr-3">{z.zone_name}</td>
                      <td className="py-2.5 pr-3">{formatMKD(Number(z.delivery_fee))}</td>
                      <td className="py-2.5">{formatMKD(Number(z.minimum_order))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-charcoal/65">Моментално нема дефинирани зони — важи стандардната цена.</p>
          )}
          <p className="mt-4 text-sm text-charcoal/60">
            За градови надвор од листата, ја применуваме стандардната цена или ве контактираме пред испорака.
            {settings.working_hours && ` Работно време за нарачки и достава: ${settings.working_hours}.`}
          </p>
        </CardContent>
      </Card>

      <div className="mt-8 space-y-4 text-charcoal/75">
        <h2 className="text-xl font-extrabold text-forest">Рекламации и откажување</h2>
        <p className="leading-relaxed">
          Ако при достава забележите скршено или неквалитетно јајце, ве молиме да го пријавите веднаш на
          доставувачот или истиот ден преку контакт страницата — ќе договориме замена на следната испорака
          или корекција. Нарачка може да се откаже телефонски пред праќање на достава.
        </p>
        <p className="rounded-2xl bg-fresh-light p-4 text-sm text-forest">
          Сопственик: проверете ги цените и зоните во Админ → Подесувања (табела delivery_zones) пред лансирање.
        </p>
      </div>
    </div>
  );
}
