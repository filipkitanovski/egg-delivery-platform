import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Handles email verification + password-recovery redirects from Supabase Auth. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/najava";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/najava";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
  }
  return NextResponse.redirect(`${origin}/najava?greska=link-istecen`);
}
