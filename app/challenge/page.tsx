import type { Metadata } from "next";
import Link from "next/link";
import BrandLockup, { PoweredByNemu } from "../BrandLockup";
import ChallengeForm from "./ChallengeForm";
import { shareImages, socialMetadata } from "@/lib/social-metadata";

const description = "Buat konten tentang NEMU dan raih 1 juta views organik dalam maksimal 30 hari sejak tayang untuk mendapatkan hadiah Rp1.000.000. Cek syarat dan daftar di sini.";
export const metadata: Metadata = {
  title: { absolute: "Pendaftaran NEMU 1 Juta Views Challenge" },
  description,
  ...socialMetadata("/challenge", {
    title: "NEMU 1 Juta Views Challenge",
    description,
    siteName: "NEMU AI",
    image: shareImages.challenge,
    imageAlt: "NEMU 1 Juta Views Challenge, hadiah Rp1.000.000 untuk 1 juta views organik dalam maksimal 30 hari.",
  }),
};

export default function ChallengePage() {
  return (
    <main className="challenge-page">
      <header className="challenge-header">
        <Link href="/nemu-ai" className="challenge-brand" aria-label="Kembali ke NEMU AI">
          <BrandLockup />
        </Link>
        <a href="#daftar">Daftar sekarang</a>
      </header>

      <section className="challenge-hero">
        <div className="challenge-prize">
          <span>CHALLENGE KREATOR</span>
          <strong>Rp1.000.000</strong>
          <small>untuk 1 juta views organik</small>
        </div>
        <div>
          <span className="challenge-kicker">NEMU CREATOR PROGRAM · 30 HARI</span>
          <h1>Pendaftaran NEMU<br /><em>1 Juta Views</em> Challenge</h1>
          <p>Bikin konten tentang NEMU, raih 1.000.000 views organik dalam waktu maksimal 30 hari sejak konten dipublikasikan, dan dapatkan hadiah Rp1.000.000.</p>
          <div className="challenge-highlights">
            <span><b>01</b> Buat konten</span>
            <span><b>02</b> Raih 1 juta views</span>
            <span><b>03</b> Menangkan hadiah</span>
          </div>
        </div>
      </section>

      <section className="challenge-form-shell" id="daftar">
        <aside>
          <span className="challenge-kicker">FORM PENDAFTARAN</span>
          <h2>Kirim kontenmu.</h2>
          <p>Pastikan akun dan konten tetap publik selama masa penilaian. Semua views harus diperoleh secara organik.</p>
          <div className="challenge-note">
            <strong>Harap diperhatikan</strong>
            <p>Tim NEMU akan menghubungi peserta yang mencapai target melalui WhatsApp atau email. Jangan pernah memberikan OTP atau melakukan pembayaran kepada pihak mana pun.</p>
          </div>
        </aside>
        <ChallengeForm />
      </section>

      <footer className="challenge-footer">
        <BrandLockup size="compact" />
        <p>Buatan Indonesia 🇮🇩 · <PoweredByNemu /></p>
        <Link href="/nemu-ai">Kembali ke NEMU Link Bio</Link>
      </footer>
    </main>
  );
}
