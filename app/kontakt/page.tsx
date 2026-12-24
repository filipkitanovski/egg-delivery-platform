import type { Metadata } from "next";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/data";
import { ContactForm } from "@/components/contact-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Контакт",
  description: "Контактирајте не за нарачки на јајца, достава или соработка.",
};

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-forest sm:text-4xl">Контакт</h1>
      <p className="mt-2 max-w-2xl text-charcoal/65">Пишете ни порака — одговараме во работното време.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader><CardTitle>Испратете порака</CardTitle></CardHeader>
          <CardContent><ContactForm /></CardContent>
        </Card>

        <aside className="h-fit rounded-3xl bg-forest p-6 text-white">
          <h2 className="font-extrabold">Контакт податоци</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/85">
            <li className="flex gap-2"><Phone className="size-4 shrink-0" />{settings.contact_phone ?? "— внесете телефон во админ панелот —"}</li>
            <li className="flex gap-2"><Mail className="size-4 shrink-0" />{settings.contact_email ?? "— внесете е-пошта во админ панелот —"}</li>
            <li className="flex gap-2"><MapPin className="size-4 shrink-0" />{settings.business_address ?? "— внесете адреса во админ панелот —"}</li>
            {settings.working_hours && (
              <li className="flex gap-2"><Clock3 className="size-4 shrink-0" />Работно време: {settings.working_hours}</li>
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
}
