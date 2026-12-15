"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { adminEmail, getNemuUser, dashboardAccessFor, ownerInboxStatus, type NemuUser } from "../auth";
import { activateOwnerEmail, requestOwnerEmailChange, type EmailChangeState } from "@/lib/owner-email";
import { rateLimit } from "@/lib/api-guard";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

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
async function passwordMatches(user: NemuUser, password: string) {
  const probe = createClient(supabaseUrl(), supabaseAnonKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await probe.auth.signInWithPassword({ email: user.email, password });
  if (error?.status === 429) throw new Error("Rate limited");
  if (error || !data.session) return false;
  await probe.auth.signOut({ scope: "local" });
  return data.user?.id === user.id;
}

export async function changeEmail(_previous: EmailChangeState, formData: FormData): Promise<EmailChangeState> {
  try {
    const access = dashboardAccessFor(await getNemuUser());
    if (!access) return { status: "error", message: "Sesi berakhir. Silakan masuk lagi." };
    if (access.role !== "owner") return { status: "error", message: "Hanya pemilik profil yang bisa mengganti email." };
    const { user, slug } = access;
    if (rateLimit(`owner-email:${user.id}`, 5, 15 * 60_000)) {
      return { status: "error", message: "Terlalu banyak percobaan. Coba lagi dalam 15 menit." };
    }
    if (formData.get("intent") === "activate") {
      const result = await activateOwnerEmail(
        formData,
        { ...user, adminEmail: adminEmail() },
        (password) => passwordMatches(user, password),
        () => ownerInboxStatus(access),
        (id, email) => createSupabaseAdminClient().auth.admin.updateUserById(id, { email, email_confirm: true }),
      );
      if (result.status === "done") {
        const client = await createSupabaseServerClient({ requireCookieWrite: true });
        await client.auth.refreshSession();
      }
      revalidatePath(`/${slug}/dashboard`);
      return result;
    }
    const state = await requestOwnerEmailChange(
      formData,
      { email: user.email, adminEmail: adminEmail() },
      (password) => passwordMatches(user, password),
      async (email) => {
        const supabase = await createSupabaseServerClient({ requireCookieWrite: true });
        return supabase.auth.updateUser({ email }, {
          emailRedirectTo: `https://linkbio.nemu-ai.com/auth/callback?next=/${slug}/dashboard`,
        });
      },
    );
    if (state.status === "pending" || state.status === "done") revalidatePath(`/${slug}/dashboard`);
    return state;
  } catch {
    return { status: "error", message: "Gagal memproses permintaan. Periksa koneksi dan coba lagi." };
  }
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
    if (!(await passwordMatches(user!, current))) {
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
