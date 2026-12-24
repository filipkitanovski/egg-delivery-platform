import Link from "next/link";
import { Egg } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <Egg className="mx-auto size-16 text-fresh" />
      <h1 className="mt-4 text-3xl font-extrabold text-forest">Страницата не е пронајдена</h1>
      <p className="mt-3 text-charcoal/65">Можеби јајцето се скршило… или страницата била преместена.</p>
      <Link href="/" className="mt-6 inline-block"><Button size="lg">Назад на почетна</Button></Link>
    </div>
  );
}
