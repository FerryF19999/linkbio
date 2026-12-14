import Image from "next/image";
import Link from "next/link";
import BrandLockup, { PoweredByNemu } from "./BrandLockup";
import { FiArrowRight, FiCheck, FiPlus } from "react-icons/fi";
import { SiInstagram, SiTiktok, SiWhatsapp, SiYoutube } from "react-icons/si";
import { getNemuUser, isAdminUser } from "./auth";
import HeroShowcase from "./HeroShowcase";
import LandingHeader from "./LandingHeader";
import ProfileShowcase from "./ProfileShowcase";
import ThemePreview from "./ThemePreview";
import WaitlistForm from "./WaitlistForm";
import styles from "./landing.module.css";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
const pageTitle = "NEMU Link Bio Gratis | Tanpa Biaya Langganan";
const pageDescription = "Buat halaman link bio gratis untuk karya, toko, dan sosial media. Tema, kode QR, dan statistik klik tanpa biaya langganan. Daftar akses awal NEMU Link Bio.";
export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  openGraph: { title: pageTitle, description: pageDescription, url: "/", siteName: "NEMU Link Bio", locale: "id_ID", type: "website", images: [{ url: "/og-nemu-ai.png", width: 1200, height: 630, alt: "NEMU Link Bio" }] },
  twitter: { card: "summary_large_image", title: pageTitle, description: pageDescription, images: ["/og-nemu-ai.png"] },
};

const questions = [
  ["Apa itu NEMU Link Bio?", "NEMU Link Bio menyatukan tautan ke toko, portofolio, dan media sosial di satu halaman yang bisa kamu bagikan."],
  ["Apakah NEMU Link Bio berbayar?", "Tidak. NEMU Link Bio gratis digunakan, tanpa biaya langganan. Pilihan tema, kode QR profil, dan statistik klik tautan tidak memerlukan paket berbayar."],
  ["Bagaimana cara mendapat akses?", "Isi nama dan email di daftar akses gratis. Akses dibuka bertahap; kami akan menghubungimu lewat email saat akses tersedia."],
  ["Perlu ganti alamat bio kalau tautanku berubah?", "Kamu bisa mengubah tujuan dan urutan tautan dari dashboard. Alamat profil yang sudah kamu bagikan tetap sama."],
];

export default async function LandingPage() {
  const isAdmin = isAdminUser(await getNemuUser().catch(() => null));
  return (
    <div className={styles.page}>
      <LandingHeader isAdmin={isAdmin} />
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}><Image src="/favicon.svg" width={17} height={17} alt="" /> SATU LINK. BANYAK KEMUNGKINAN.</p>
              <h1 id="hero-title">Semua tautanmu.<br />Satu halaman <span>gratis.</span></h1>
              <p className={styles.intro}>Satukan toko, karya, dan media sosialmu di satu tempat. Biar orang lebih mudah menemukan apa yang kamu buat.</p>
              <div className={styles.heroActions}>
                <Link className={styles.primary} href={isAdmin ? "/app" : "#waitlist"}>{isAdmin ? "Buka dashboard" : "Daftar gratis"}<FiArrowRight aria-hidden="true" /></Link>
                <a className={styles.secondary} href="#showcase">Lihat contoh <FiArrowRight aria-hidden="true" /></a>
              </div>
              <p className={styles.freeHint}><FiCheck aria-hidden="true" />Tanpa biaya langganan. Akses dibuka bertahap.</p>
              <div className={styles.platforms}><span>Satu link untuk bio kamu di</span><div>
                <SiInstagram aria-label="Instagram" role="img" /><SiTiktok aria-label="TikTok" role="img" /><SiYoutube aria-label="YouTube" role="img" /><SiWhatsapp aria-label="WhatsApp" role="img" />
              </div></div>
            </div>
            <HeroShowcase />
          </div>
        </section>
        <ProfileShowcase />
        <ThemePreview />
        <section className={styles.freeAccess} id="gratis" aria-labelledby="free-title">
          <div className={styles.split}>
            <div className={styles.freeCopy}>
              <p className={styles.eyebrow}>BUAT RUANG UNTUK SEMUA TAUTANMU.</p>
              <h2 id="free-title">Mulai dari satu link.<br /><strong>Gratis</strong>, tanpa langganan.</h2>
              <p>Tampilkan apa yang penting bagimu. Kami siapkan tempatnya.</p>
              <ul>{["Tema yang bisa disesuaikan", "Kode QR untuk profilmu", "Statistik kunjungan dan klik"].map((item) => <li key={item}><FiCheck aria-hidden="true" />{item}</li>)}</ul>
            </div>
            <div className={styles.signupForm} id="waitlist">
              {isAdmin ? <><h3>Halamanmu sudah menunggu.</h3><p>Kelola profil dan tautanmu dari dashboard.</p><Link className={styles.primary} href="/app">Buka dashboard <FiArrowRight aria-hidden="true" /></Link></> : <>
                <h3>Daftar akses gratis</h3>
                <p>Akses dibuka bertahap. Kami akan mengabarimu lewat email saat akses tersedia.</p>
                <WaitlistForm />
                <span className={styles.formNote}>Cukup nama dan email. Tanpa kartu kredit.</span>
                <p className={styles.loginNote}>Sudah punya akses? <Link href="/login">Login ke dashboard</Link></p>
              </>}
            </div>
          </div>
        </section>
        <section className={styles.faq} id="faq" aria-labelledby="faq-title">
          <div className={styles.faqIntro}><p className={styles.eyebrow}>MASIH PENASARAN?</p><h2 id="faq-title">Jawabannya<br /> ada di sini.</h2><p>Hal yang perlu kamu tahu sebelum mulai.</p></div>
          <div className={styles.questions}>{questions.map(([question, answer]) => <details key={question}><summary>{question}<FiPlus aria-hidden="true" /></summary><p>{answer}</p></details>)}</div>
        </section>
      </main>
      <footer className={styles.footer}>
        <Link href="/" aria-label="NEMU Link Bio, beranda"><BrandLockup size="compact" /></Link>
        <PoweredByNemu /><span>© 2026 NEMU AI</span>
      </footer>
    </div>
  );
}
