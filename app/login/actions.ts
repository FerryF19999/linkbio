"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { dashboardLogin, getNemuUser } from "../auth";
import { rateLimit } from "@/lib/api-guard";
import { clearSupabaseSessionCookies, createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthServiceUnavailableError, loginErrorMessage } from "@/lib/auth-errors";

export type LoginState = { error: string; email?: string };

export async function signIn(_previousState: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (email.length > 254) return { error: "Masukkan alamat email yang valid.", email: "" };
  if (password.length < 8) {
    return { error: "Masukkan kata sandi minimal 8 karakter.", email };
  }

  try {
    const allowed = await dashboardLogin(email);
    if (!allowed) return { error: loginErrorMessage({ code: "invalid_credentials" }), email };
    // A fresh login must not inherit a broken/expired refresh token.
    await clearSupabaseSessionCookies();
    const supabase = await createSupabaseServerClient({ requireCookieWrite: true });
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { error: loginErrorMessage(error), email };
    if (!data.session) return { error: "Sesi login belum terbentuk. Coba lagi.", email };
    if (data.user?.email?.toLowerCase() !== email || (allowed.role === "owner" && allowed.userId !== data.user.id)) {
      await supabase.auth.signOut({ scope: "local" });
      return { error: "Akses akun berubah. Silakan masuk kembali.", email };
    }
  } catch (error) {
    if (error instanceof AuthServiceUnavailableError) return { error: error.message, email };
    return { error: "Tidak dapat menyimpan sesi login. Klik “Bersihkan sesi lama” di bawah, lalu coba lagi.", email };
  }

  redirect("/app");
}

export async function resetLoginSession() {
  // Local browser cookies only; do not revoke other devices' sessions.
  await clearSupabaseSessionCookies();
  redirect("/login?notice=session-reset");
}

export type ResetRequestState = { status: "idle" | "sent" | "error"; message: string; email?: string };

/**
 * Sends a password reset email. The answer is the same whether or not the
 * email has an account, so the form cannot be used to find out who does.
 */
export async function requestPasswordReset(_previous: ResetRequestState, formData: FormData): Promise<ResetRequestState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "Masukkan alamat email yang valid.", email };
  }

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimit(`password-reset:${ip}`, 5, 15 * 60_000) || rateLimit(`password-reset:${email}`, 3, 60 * 60_000)) {
    return { status: "error", message: "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.", email };
  }

  const sent: ResetRequestState = {
    status: "sent",
    message: "Kalau email ini terdaftar, tautan untuk membuat kata sandi baru sudah kami kirim. Cek kotak masuk atau folder spam.",
  };
  try {
    if (!(await dashboardLogin(email))) return sent;
    const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "linkbio.nemu-ai.com";
    const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    const supabase = await createSupabaseServerClient({ requireCookieWrite: true });
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${protocol}://${host}/auth/callback?next=/login/reset`,
    });
    if (error) console.error("[password-reset]", error);
  } catch (error) {
    console.error("[password-reset]", error);
  }
  return sent;
}

export type NewPasswordState = { error: string };

/** Sets the new password for the session opened by the reset email link. */
export async function setNewPassword(_previous: NewPasswordState, formData: FormData): Promise<NewPasswordState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");
  if (password.length < 8) return { error: "Kata sandi baru minimal 8 karakter." };
  if (password !== confirm) return { error: "Konfirmasi kata sandi belum sama." };

  const user = await getNemuUser().catch(() => null);
  if (!user) return { error: "Tautan sudah kedaluwarsa. Minta tautan baru dari halaman Lupa kata sandi." };

  const supabase = await createSupabaseServerClient({ requireCookieWrite: true });
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "weak_password") return { error: "Kata sandi terlalu mudah ditebak. Coba yang lebih panjang." };
    if (error.code === "same_password") return { error: "Kata sandi baru harus berbeda dari yang lama." };
    console.error("[set-new-password]", error);
    return { error: "Kata sandi belum berhasil disimpan. Coba lagi sebentar." };
  }
  redirect("/app");
}
