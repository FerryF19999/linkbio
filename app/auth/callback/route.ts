import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  // Only same-site paths, never "//other-host" or full URLs.
  const nextParam = url.searchParams.get("next") ?? "";
  const next = /^\/(?!\/)[\w\-/]*$/.test(nextParam) ? nextParam : "/app";
  const account = /^\/[a-z0-9_-]+\/dashboard$/.test(next);

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(account ? `${next}?tab=account` : next, request.url));
  }

  // Dual confirmation may return without a session code after the first link.
  // Show the actual signed-in account state, never infer success from a URL.
  if (account) {
    const destination = new URL(`${next}?tab=account`, request.url);
    if (url.searchParams.has("error") || url.searchParams.has("error_code") || code) {
      destination.searchParams.set("verification", "failed");
    }
    return NextResponse.redirect(destination);
  }

  return NextResponse.redirect(
    new URL(next === "/login/reset" ? "/login/forgot?expired=1" : "/login?error=Unable+to+confirm+this+login.", request.url),
  );
}
