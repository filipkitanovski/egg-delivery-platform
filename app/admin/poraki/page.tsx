import { createClient } from "@/lib/supabase/server";
import { formatDateMk } from "@/lib/utils";

export const metadata = { title: "Админ — пораки", robots: { index: false, follow: false } };

interface Msg {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  created_at: string;
}

export default async function AdminMessagesPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
  const msgs = (data as Msg[] | null) ?? [];

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-forest">Пораки од контакт форма</h1>
      {msgs.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-fresh-light p-8 text-center text-forest">Нема пораки.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {msgs.map((m) => (
            <article key={m.id} className="rounded-3xl bg-eggshell p-6 shadow-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="font-extrabold text-forest">{m.name}</h2>
                <span className="text-sm text-charcoal/55">{formatDateMk(m.created_at)}</span>
              </div>
              <p className="mt-1 text-sm text-charcoal/65">
                <a href={`mailto:${m.email}`} className="font-semibold text-forest hover:underline">{m.email}</a>
                {m.phone && ` · ${m.phone}`}
              </p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-charcoal/80">{m.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
