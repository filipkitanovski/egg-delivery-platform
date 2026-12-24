import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatMKD } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Нарачката е примена",
  robots: { index: false, follow: false },
};

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ broj?: string; vkupno?: string }>;
}) {
  const sp = await searchParams;
  const total = sp.vkupno ? Number(sp.vkupno) : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <CheckCircle2 className="mx-auto size-16 text-fresh" />
      <h1 className="mt-5 text-3xl font-extrabold text-forest">Нарачката е примена!</h1>
      <p className="mt-3 text-charcoal/65">
        Ви благодариме. Ќе ве контактираме телефонски за потврда и термин за достава.
      </p>
      {sp.broj && (
        <div className="mx-auto mt-8 max-w-sm rounded-3xl bg-eggshell p-6 shadow-sm">
          <p className="text-sm text-charcoal/60">Број на нарачка</p>
          <p className="mt-1 text-2xl font-extrabold tracking-wide text-forest">{sp.broj}</p>
          {total != null && !Number.isNaN(total) && (
            <p className="mt-3 text-sm text-charcoal/65">
              За плаќање при достава: <strong className="text-forest">{formatMKD(total)}</strong> во готово
            </p>
          )}
        </div>
      )}
      <p className="mt-6 text-sm text-charcoal/55">
        Зачувајте го бројот на нарачката. Статус на нарачката можете да следите од „Мои нарачки“ ако сте најавени.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/proizvodi"><Button size="lg">Продолжи со купување</Button></Link>
        <Link href="/moi-naracki"><Button size="lg" variant="outline">Мои нарачки</Button></Link>
      </div>
    </div>
  );
}
