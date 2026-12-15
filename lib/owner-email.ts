export type EmailChangeState = {
  status: "idle" | "error" | "pending" | "done";
  message: string;
  email?: string;
};

type UpdateResult = {
  data: { user: { id?: string; email?: string; new_email?: string; email_confirmed_at?: string } | null };
  error: { code?: string; status?: number } | null;
};

export type InboxStatus = "pending" | "verified" | "expired" | "unavailable";

export function inboxStatus(value: unknown): InboxStatus {
  return value === "pending" || value === "verified" || value === "expired" ? value : "unavailable";
}

// This is an explicit POST by the signed-in owner. A callback, query string or
// previous client state is never sufficient evidence of mailbox ownership.
export async function activateOwnerEmail(
  form: FormData,
  account: { id: string; email: string; pendingEmail: string | null; adminEmail: string },
  verify: (password: string) => Promise<boolean>,
  checkInbox: () => Promise<InboxStatus>,
  activate: (id: string, email: string) => Promise<UpdateResult>,
): Promise<EmailChangeState> {
  const fail = (message: string): EmailChangeState => ({ status: "error", message });
  const target = account.pendingEmail?.trim().toLowerCase();
  if (!target || target !== form.get("requestedEmail") || target === account.email.toLowerCase()
      || target === account.adminEmail || !account.adminEmail || account.email.toLowerCase() === account.adminEmail) {
    return fail("Permintaan sudah berubah. Periksa email login dan muat ulang halaman.");
  }
  const password = String(form.get("currentPassword") ?? "");
  if (!password || !(await verify(password))) return fail("Kata sandi saat ini salah. Coba lagi.");
  const status = await checkInbox();
  if (status === "expired") return fail("Permintaan kedaluwarsa. Kirim tautan baru.");
  if (status !== "verified") return fail("Verifikasi email baru belum terkonfirmasi. Cek status lagi.");
  const { data: { user }, error } = await activate(account.id, target);
  if (error || user?.id !== account.id || user.email?.toLowerCase() !== target || !user.email_confirmed_at) {
    return fail("Email baru belum bisa diaktifkan. Periksa status akun sebelum mencoba lagi.");
  }
  return { status: "done", email: target, message: "Email login berhasil diganti." };
}

export async function requestOwnerEmailChange(
  form: FormData,
  account: { email: string; adminEmail: string },
  verify: (password: string) => Promise<boolean>,
  update: (email: string) => Promise<UpdateResult>,
): Promise<EmailChangeState> {
  const email = String(form.get("newEmail") ?? "").trim().toLowerCase();
  const password = String(form.get("currentPassword") ?? "");
  const fail = (message: string): EmailChangeState => ({ status: "error", email: email.slice(0, 254), message });
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Masukkan alamat email yang valid.");
  }
  if (email === account.email.toLowerCase()) return fail("Email ini sudah kamu pakai. Masukkan email lain.");
  const unavailable = "Email ini tidak tersedia. Gunakan alamat lain.";
  if (email === account.adminEmail) return fail(unavailable);
  if (!password || !(await verify(password))) return fail("Kata sandi saat ini salah. Coba lagi.");

  const { data, error } = await update(email);
  if (error?.status === 429 || error?.code === "over_email_send_rate_limit") {
    return fail("Terlalu banyak permintaan. Tunggu beberapa menit sebelum mencoba lagi.");
  }
  if (error?.code === "email_exists" || error?.code === "user_already_exists") return fail(unavailable);
  if (error?.code === "email_address_invalid") return fail("Periksa alamat email baru dan coba lagi.");
  if (error?.code === "email_address_not_authorized") {
    return fail("Verifikasi belum bisa dikirim ke alamat ini. Hubungi admin NEMU.");
  }
  if (error || !data.user) return fail("Belum bisa mengganti email. Coba lagi sebentar.");
  if (data.user.email?.toLowerCase() === email) {
    return { status: "done", email, message: "Email login berhasil diganti." };
  }
  if (data.user.new_email?.toLowerCase() !== email) return fail(unavailable);
  return { status: "pending", email, message: "Tautan verifikasi sudah dikirim." };
}
