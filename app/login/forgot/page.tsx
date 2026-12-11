import Link from "next/link";
import type { Metadata } from "next";
import { FiArrowLeft } from "react-icons/fi";
import BrandLockup from "../../BrandLockup";
import ForgotForm from "./ForgotForm";

export const metadata: Metadata = {
  title: { absolute: "Lupa kata sandi | NEMU Link Bio" },
  robots: { index: false, follow: false },
};

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  const { expired } = await searchParams;
  return (
    <main className="login-page">
      <Link className="login-brand" href="/"><BrandLockup /></Link>
      <section className="login-card login-card-admin">
        <div className="login-copy">
          <h1>Lupa kata sandi</h1>
          <p>Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru.</p>
          {expired && (
            <div className="login-denied" role="alert">
              <strong>Tautan sudah tidak berlaku</strong>
              <span>Tautan atur ulang sudah dipakai atau kedaluwarsa. Minta tautan baru di bawah.</span>
            </div>
          )}
          <ForgotForm />
        </div>
      </section>
      <Link className="login-back" href="/login"><FiArrowLeft aria-hidden="true" /> Kembali ke halaman masuk</Link>
    </main>
  );
}
