import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Banknote, Clock3, Leaf, Phone, ShieldCheck, ShoppingBasket, Truck } from "lucide-react";
import { getFeaturedProducts, getSettings } from "@/lib/data";
import { HERO_IMAGE, SITE_URL } from "@/lib/site";
import { formatMKD } from "@/lib/utils";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";

export const revalidate = 60;

const FAQ = [
  {
    q: "Како можам да нарачам без регистрација?",
    a: "Изберете производи, додајте ги во кошничка и одете на наплата. Внесете име, телефон и адреса — нарачката се потврдува веднаш, без креирање сметка.",
  },
  {
    q: "Како плаќам?",
    a: "Плаќањето е при достава — во готово, кај доставувачот, кога ќе ги примите јајцата.",
  },
  {
    q: "Колку чини доставата и до кога важи бесплатната достава?",
    a: "Износот се пресметува при наплата според вашето место на живеење и вредноста на нарачката. Точниот износ секогаш го гледате пред да ја потврдите нарачката.",
  },
  {
    q: "Што ако некое јајце е скршено или неквалитетно?",
    a: "Сликајте ја содржината при достава и контактирајте нè истиот ден — ќе договориме замена или корекција на следната нарачка.",
  },
];

export default async function HomePage() {
  const [settings, featured] = await Promise.all([getSettings(), getFeaturedProducts(4)]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: settings.store_name,
    url: SITE_URL,
    ...(settings.contact_phone ? { telephone: settings.contact_phone } : {}),
    ...(settings.contact_email ? { email: settings.contact_email } : {}),
    currenciesAccepted: "MKD",
    paymentAccepted: "Cash on delivery",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image src={HERO_IMAGE} alt="Свежи јајца во картонско пакување" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest/85 via-forest/60 to-forest/20" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
            <Leaf className="size-3.5" /> Локално производство · Свежи секој ден
          </p>
          <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-[1.08] text-white sm:text-5xl lg:text-6xl">
            Свежи јајца, директно до вашиот дом.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Пакувања од 10, 15 и 30 јајца избрани овој ден. Нарачувајте онолку без регистрација,
            а платете при достава — во готово кај доставувачот.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/proizvodi">
              <Button size="lg" className="bg-brown hover:bg-brown/90">
                Нарачај сега <ArrowRight className="size-5" />
              </Button>
            </Link>
            <Link href="/proizvodi">
              <Button size="lg" variant="outline" className="border-white/70 bg-white/10 text-white hover:bg-white/20">
                Разгледај производи
              </Button>
            </Link>
          </div>
          <p className="mt-5 text-sm text-white/70">
            Достава {formatMKD(settings.default_delivery_fee)}
            {settings.free_delivery_threshold != null && ` · бесплатна над ${formatMKD(settings.free_delivery_threshold)}`}
            {settings.working_hours ? ` · ${settings.working_hours}` : ""}
          </p>
        </div>
      </section>

      {/* FEATURED */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-brown">Издвоено</p>
            <h2 className="mt-1 text-3xl font-extrabold text-forest">Популарни пакувања</h2>
          </div>
          <Link href="/proizvodi" className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:underline">
            Сите производи <ArrowRight className="size-4" />
          </Link>
        </div>
        {featured.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-3xl bg-fresh-light p-8 text-center text-charcoal/70">
            Во моментов нема издвоени производи. Погледнете ја целата понуда на страницата{" "}
            <Link href="/proizvodi" className="font-bold text-forest underline">Производи</Link>.
          </p>
        )}
      </section>

      {/* WHY */}
      <section className="bg-eggshell">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-extrabold text-forest">Зошто нашите јајца?</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Leaf, title: "Свежина што се чувствува", text: "Пакуваме мали количини, често — јајцата не стојат со недели во магацин." },
              { icon: Truck, title: "Достава до врата", text: "Носиме до вашата адреса во закажаните термини и ве известуваме телефонски." },
              { icon: Banknote, title: "Плаќање при достава", text: "Без картички и онлајн плаќања. Плаќате во готово кога јајцата ќе стигнат." },
              { icon: ShieldCheck, title: "Контрола на квалитетот", text: "Секое пакување го проверуваме пред испорака — скршени јајца не пуштаме во промет." },
            ].map((b) => (
              <div key={b.title} className="rounded-3xl bg-cream p-6">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-fresh-light text-forest">
                  <b.icon className="size-6" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-forest">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW / DELIVERY */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-extrabold text-forest">Како функционира нарачката?</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            { n: "1", t: "Изберете пакување", d: "10, 15 или 30 јајца — големина по ваш избор. Без регистрација." },
            { n: "2", t: "Внесете адреса", d: "Име, телефон, град и адреса за достава. Ја потврдувате нарачката онлајн." },
            { n: "3", t: "Платете при достава", d: "Ги примате јајцата и плаќате во готово на доставувачот." },
          ].map((s) => (
            <li key={s.n} className="rounded-3xl border border-charcoal/8 bg-eggshell p-6 shadow-sm">
              <span className="flex size-10 items-center justify-center rounded-full bg-forest text-lg font-extrabold text-white">{s.n}</span>
              <h3 className="mt-4 font-bold text-forest">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap items-center gap-3 rounded-3xl bg-forest p-6 text-white sm:p-8">
          <Truck className="size-8 shrink-0" />
          <div className="min-w-0 flex-1">
            <h3 className="font-bold">Достава {formatMKD(settings.default_delivery_fee)}{settings.free_delivery_threshold != null && ` — бесплатна над ${formatMKD(settings.free_delivery_threshold)}`}</h3>
            <p className="text-sm text-white/75">Минимална нарачка {formatMKD(settings.minimum_order)}. Детали на страницата Информации за достава.</p>
          </div>
          <Link href="/dostava">
            <Button variant="secondary">Информации за достава</Button>
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-eggshell">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-3xl font-extrabold text-forest">Често поставувани прашања</h2>
          <div className="mt-8 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl bg-cream p-5">
                <summary className="cursor-pointer list-none font-bold text-forest marker:hidden">
                  {f.q}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-fresh-light p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-extrabold text-forest">
              <ShoppingBasket className="size-6" /> Имате прашање или редовна нарачка?
            </h2>
            <p className="mt-2 text-sm text-charcoal/70">
              Јавете ни се или пишете ни — ќе одговориме во работното време.
              {settings.contact_phone ? ` Телефон: ${settings.contact_phone}.` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {settings.contact_phone && (
              <a href={`tel:${settings.contact_phone.replace(/\s/g, "")}`}>
                <Button variant="brown"><Phone className="size-4" /> {settings.contact_phone}</Button>
              </a>
            )}
            <Link href="/kontakt">
              <Button variant="outline"><Clock3 className="size-4" /> Контактирајте не</Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
