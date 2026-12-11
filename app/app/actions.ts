"use server";

import { createClient } from "@supabase/supabase-js";
import { getNemuUser, dashboardAccessFor } from "../auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type PasswordState = { status: "idle" | "error" | "done"; message: string };

function supabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
}

function supabaseAnonKey() {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.SUPABASE_ANON_KEY ??
    ""
  );
}

/** Checks the current password without touching this browser's session cookies. */
async function passwordMatches(email: string, password: string) {
  const probe = createClient(supabaseUrl(), supabaseAnonKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await probe.auth.signInWithPassword({ email, password });
  if (error || !data.session) return false;
  await probe.auth.signOut({ scope: "local" });
  return true;
}

export async function changePassword(_previous: PasswordState, formData: FormData): Promise<PasswordState> {
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (next.length < 8) return { status: "error", message: "Kata sandi baru minimal 8 karakter." };
  if (next !== confirm) return { status: "error", message: "Konfirmasi kata sandi baru belum sama." };
  if (next === current) return { status: "error", message: "Kata sandi baru harus berbeda dari yang lama." };

  try {
    const user = await getNemuUser();
    if (!dashboardAccessFor(user)) return { status: "error", message: "Sesi berakhir. Silakan masuk lagi." };
    if (!(await passwordMatches(user!.email, current))) {
      return { status: "error", message: "Kata sandi saat ini salah." };
    }

    const supabase = await createSupabaseServerClient({ requireCookieWrite: true });
    const { error } = await supabase.auth.updateUser({ password: next });
    if (error) {
      if (error.code === "weak_password") return { status: "error", message: "Kata sandi baru terlalu mudah ditebak. Coba yang lebih panjang." };
      console.error("[change-password]", error);
      return { status: "error", message: "Kata sandi belum berhasil diganti. Coba lagi sebentar." };
    }
    return { status: "done", message: "Kata sandi berhasil diganti. Pakai kata sandi baru saat masuk berikutnya." };
  } catch (error) {
    console.error("[change-password]", error);
    return { status: "error", message: "Kata sandi belum berhasil diganti. Coba lagi sebentar." };
  }
}
