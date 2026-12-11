import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import BrandLockup from "../../BrandLockup";
import { getNemuUser } from "../../auth";
import NewPasswordForm from "./NewPasswordForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Buat kata sandi baru | NEMU Link Bio" },
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage() {
  // The reset email link signs the user in via /auth/callback first.
  const user = await getNemuUser().catch(() => null);
  if (!user) redirect("/login/forgot?expired=1");

  return (
    <main className="login-page">
      <Link className="login-brand" href="/"><BrandLockup /></Link>
      <section className="login-card login-card-admin">
        <div className="login-copy">
          <h1>Buat kata sandi baru</h1>
          <p>Untuk akun {user.email}. Setelah disimpan, kamu langsung masuk ke dashboard.</p>
          <NewPasswordForm email={user.email} />
        </div>
      </section>
    </main>
  );
}
