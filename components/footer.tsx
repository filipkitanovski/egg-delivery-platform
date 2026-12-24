import Link from "next/link";
import { AtSign, Egg, Globe, Mail, MapPin, Phone, Truck } from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { formatMKD } from "@/lib/utils";

export function Footer({ settings }: { settings: StoreSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 bg-forest text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-full bg-white/15">
              <Egg className="size-5" />
            </span>
            <span className="text-lg font-extrabold">{settings.store_name}</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            Свежи јајца со достава до вашиот дом. Плаќање при достава — готово, едноставно и безбедно.
          </p>
        </div>

        <nav aria-label="Навигација во подножје">
          <h3 className="text-sm font-bold uppercase tracking-wide text-white/60">Навигација</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:underline" href="/proizvodi">Производи</Link></li>
            <li><Link className="hover:underline" href="/za-nas">За нас</Link></li>
            <li><Link className="hover:underline" href="/dostava">Информации за достава</Link></li>
            <li><Link className="hover:underline" href="/kontakt">Контакт</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-white/60">Контакт</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/85">
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 size-4 shrink-0" />
              {settings.contact_phone ?? "— внесете телефон во админ панелот —"}
            </li>
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 size-4 shrink-0" />
              {settings.contact_email ?? "— внесете е-пошта во админ панелот —"}
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              {settings.business_address ?? "— внесете адреса во админ панелот —"}
            </li>
          </ul>
          {(settings.facebook_url || settings.instagram_url) && (
            <div className="mt-4 flex gap-2">
              {settings.facebook_url && (
                <a href={settings.facebook_url} target="_blank" rel="noreferrer" aria-label="Facebook" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-3 text-xs font-semibold hover:bg-white/25">
                  <Globe className="size-3.5" /> Facebook
                </a>
              )}
              {settings.instagram_url && (
                <a href={settings.instagram_url} target="_blank" rel="noreferrer" aria-label="Instagram" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-3 text-xs font-semibold hover:bg-white/25">
                  <AtSign className="size-3.5" /> Instagram
                </a>
              )}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-white/60">Достава и плаќање</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/85">
            <li className="flex items-start gap-2">
              <Truck className="mt-0.5 size-4 shrink-0" />
              Достава {formatMKD(settings.default_delivery_fee)}
              {settings.free_delivery_threshold != null &&
                ` · бесплатна за нарачки над ${formatMKD(settings.free_delivery_threshold)}`}
            </li>
            <li>Минимална нарачка: {formatMKD(settings.minimum_order)}</li>
            <li>Начин на плаќање: готовина при достава</li>
            {settings.working_hours && <li>Работно време: {settings.working_hours}</li>}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-white/65 sm:px-6">
          <p>© {year} {settings.store_name}. Сите права се задржани.</p>
          <div className="flex gap-5">
            <Link className="hover:underline" href="/privatnost">Политика за приватност</Link>
            <Link className="hover:underline" href="/uslovi">Услови за користење</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
