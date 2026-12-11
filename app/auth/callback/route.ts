import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  // Only same-site paths, never "//other-host" or full URLs.
  const nextParam = url.searchParams.get("next") ?? "";
  const next = /^\/(?!\/)[\w\-/]*$/.test(nextParam) ? nextParam : "/app";

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }

  return NextResponse.redirect(
    new URL(next === "/login/reset" ? "/login/forgot?expired=1" : "/login?error=Unable+to+confirm+this+login.", request.url),
  );
}
