import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Leaf, ShieldCheck, Truck } from "lucide-react";
import { getSettings } from "@/lib/data";
import { HERO_IMAGE } from "@/lib/site";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "За нас",
  description: "Дознајте повеќе за нашата продавница за свежи јајца со достава до дома.",
};

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-forest sm:text-4xl">За нас</h1>

      <div className="mt-8 grid items-center gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
          <Image src={HERO_IMAGE} alt="Свежи јајца" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-forest">
            Едноставно: свежи јајца од фарма — до вашиот дом.
          </h2>
          <p className="mt-4 leading-relaxed text-charcoal/70">
            {settings.store_name} е онлајн продавница за свежи јајца наменета за домаќинства во Северна
            Македонија. Веруваме дека купувањето на основни намирници треба да биде брзо, транспарентно и
            без компликации: изберете пакување, внесете адреса, платете при достава.
          </p>
          <p className="mt-4 leading-relaxed text-charcoal/70">
            Работиме со мали, чести испораки од производител и секое пакување го проверуваме пред да излезе
            кон вас. Кога ќе се прошириме со нови производи и региони за достава, ќе известиме на оваа страница.
          </p>
          <p className="mt-4 rounded-2xl bg-fresh-light p-4 text-sm text-forest">
            Забелешка за сопственикот: внесете го вистинското име на фирмата, адресата и телефонскиот број во
            Админ → Подесувања — тие податоци автоматски се прикажуваат на сајтот и овде.
          </p>
          <Link href="/proizvodi" className="mt-6 inline-block"><Button size="lg">Разгледај производи</Button></Link>
        </div>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-3">
        {[
          { icon: Leaf, t: "Свежи залихи", d: "Мали количини и честа ротација — постарото не чека со недели." },
          { icon: ShieldCheck, t: "Проверка пред испорака", d: "Скршени или сомнителни јајца не одат кај купувачот." },
          { icon: Truck, t: "Достава со најава", d: "Ве известуваме телефонски пред доставата во денот на испораката." },
        ].map((b) => (
          <div key={b.t} className="rounded-3xl bg-eggshell p-6 shadow-sm">
            <b.icon className="size-7 text-fresh" />
            <h3 className="mt-3 font-bold text-forest">{b.t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{b.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
