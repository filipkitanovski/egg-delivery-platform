import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/data";
import { formatMKD } from "@/lib/utils";

export const metadata: Metadata = { title: "Услови за користење" };

/**
 * TODO(owner/legal): финализирајте со официјални податоци за фирмата (име, адреса, ЕДБ/ЕМБС),
 * рокови за рекламација поврзани со храната и правен преглед пред јавно лансирање.
 * Релевантни закони: Закон за електронска трговија, Закон за заштита на потрошувачите,
 * Закон за заштита на личните податоци (РСМ).
 */
export default async function TermsPage() {
  const s = await getSettings();
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-4 py-10 text-charcoal/80 sm:px-6">
      <h1 className="text-3xl font-extrabold text-forest">Услови за користење</h1>
      <p className="rounded-2xl bg-fresh-light p-4 text-sm text-forest">
        Работна верзија — внесете ги официјалните податоци за фирмата во админ панелот и побарајте правен
        преглед пред лансирање.
      </p>

      <h2 className="pt-2 text-xl font-bold text-forest">1. Општи одредби</h2>
      <p>
        Овие услови важат за онлајн продавницата {s.store_name}
        {s.business_address ? `, ${s.business_address}` : ""}. Со нарачката купувачот ги прифаќа овие услови.
      </p>

      <h2 className="pt-2 text-xl font-bold text-forest">2. Производи и цени</h2>
      <p>
        Цените се прикажани во македонски денари (МКД) и важат во моментот на нарачката. Опис на пакувањето
        (број на јајца и големина) е даден на страницата на секој производ. Залихата се ажурира автоматски
        при секоја нарачка.
      </p>

      <h2 className="pt-2 text-xl font-bold text-forest">3. Нарачка и плаќање</h2>
      <p>
        Нарачката се смета за примена кога ќе се прикаже број на нарачка по потврдата. Единствен начин на
        плаќање е <strong>готовина при достава</strong>. Минимална нарачка: {formatMKD(s.minimum_order)}.
        Доставата изнесува {formatMKD(s.default_delivery_fee)}
        {s.free_delivery_threshold != null && `, а е бесплатна за нарачки над ${formatMKD(s.free_delivery_threshold)}`},
        освен ако за вашиот град не важи посебна зона — точниот износ го гледате пред потврда.
      </p>

      <h2 className="pt-2 text-xl font-bold text-forest">4. Достава</h2>
      <p>Деталите за зоните и роковите се наведени на страницата{" "}
        <Link href="/dostava" className="font-semibold text-forest underline">Информации за достава</Link>.
        Ќе ве контактираме телефонски пред доспевање на доставата.
      </p>

      <h2 className="pt-2 text-xl font-bold text-forest">5. Рекламации и откажување</h2>
      <p>
        Скршени или неквалитетни јајца пријавете ги веднаш при достава или истиот ден преку Контакт —
        договараме замена или кредит за следна нарачка. Нарачка може да се откаже пред испраќање на достава.
        Поради природата на прехранбениот производ, враќањето на веќе преземени јајца не е можно, освен
        при докажлив квалитетен недостаток.
      </p>

      <h2 className="pt-2 text-xl font-bold text-forest">6. Приватност</h2>
      <p>Обработката на личните податоци е опишана во{" "}
        <Link href="/privatnost" className="font-semibold text-forest underline">Политиката за приватност</Link>.
      </p>

      <h2 className="pt-2 text-xl font-bold text-forest">7. Контакт и решавање спорови</h2>
      <p>
        За прашања и рекламации користете ја страницата Контакт
        {s.contact_email ? ` или е-поштата ${s.contact_email}` : ""}. Се стремиме споровите да ги решиме
        договорно; надлежен е судот според прописите на Република Северна Македонија.
      </p>
    </article>
  );
}
