import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight, FiPlus, FiShoppingBag } from "react-icons/fi";
import { SiInstagram, SiSpotify, SiTiktok, SiWhatsapp, SiYoutube } from "react-icons/si";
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
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/",
    siteName: "NEMU Link Bio",
    locale: "id_ID",
    type: "website",
    images: [{ url: "/og-nemu-ai.png", width: 1200, height: 630, alt: "NEMU Link Bio" }],
  },
  twitter: { card: "summary_large_image", title: pageTitle, description: pageDescription, images: ["/og-nemu-ai.png"] },
};

const platforms = [
  { name: "Instagram", Icon: SiInstagram, color: "#ffc9e5" },
  { name: "TikTok", Icon: SiTiktok, color: "#bdeded" },
  { name: "YouTube", Icon: SiYoutube, color: "#ffcec0" },
  { name: "Spotify", Icon: SiSpotify, color: "#bbf5c8" },
  { name: "WhatsApp", Icon: SiWhatsapp, color: "#ecf6aa" },
  { name: "Toko online", Icon: FiShoppingBag, color: "#dcd4ff" },
];

const questions = [
  ["Apa itu NEMU Link Bio?", "NEMU Link Bio menyatukan tautan ke toko, portofolio, dan media sosial di satu halaman yang bisa kamu bagikan."],
  ["Apakah NEMU Link Bio berbayar?", "Tidak. NEMU Link Bio gratis digunakan, tanpa biaya langganan. Pilihan tema, kode QR profil, dan statistik klik tautan tidak memerlukan paket berbayar."],
  ["Bagaimana cara mendapat akses?", "Isi nama dan email di daftar akses gratis. Akses dibuka bertahap; kami akan menghubungimu lewat email saat akses tersedia."],
  ["Perlu ganti alamat bio kalau tautanku berubah?", "Kamu bisa mengubah tujuan dan urutan tautan dari dashboard. Alamat profil yang sudah kamu bagikan tetap sama."],
];

function PlatformSection() {
  const tiles = platforms.map(({ name, Icon, color }) => (
    <li key={name} style={{ backgroundColor: color }}>
      <Icon aria-hidden="true" /><span>{name}</span>
    </li>
  ));
  return (
    <section className={styles.platforms} aria-labelledby="platform-title">
      <div className={styles.split}>
        <div className={styles.sectionCopy}>
          <h2 id="platform-title">Satu alamat di semua platform.</h2>
          <p>Pasang profil NEMU di bio media sosialmu. Untuk pelanggan di toko, bagikan profil yang sama lewat kode QR.</p>
        </div>
        <div className={styles.platformBoard}>
          <ul>{tiles.slice(0, 3)}</ul>
          <Link href="/nemu-ai" aria-label="Buka profil NEMU AI">
            <Image src="/favicon.svg" width={24} height={24} alt="" />
            <span>linkbio.nemu-ai.com/<strong>nemu-ai</strong></span>
            <FiArrowUpRight aria-hidden="true" />
          </Link>
          <ul>{tiles.slice(3)}</ul>
        </div>
      </div>
    </section>
  );
}

export default async function LandingPage() {
  const isAdmin = isAdminUser(await getNemuUser().catch(() => null));

  return (
    <div className={styles.page}>
      <LandingHeader isAdmin={isAdmin} />
      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <h1 id="hero-title">Link bio gratis untuk karya, toko, dan kontenmu.</h1>
              <p>Pilih tema, atur tautanmu, dan bagikan satu halaman NEMU. Gratis digunakan, tanpa biaya langganan.</p>
              <Link className={styles.primary} href={isAdmin ? "/app" : "#waitlist"}>
                {isAdmin ? "Buka dashboard" : "Daftar gratis"} <FiArrowRight aria-hidden="true" />
              </Link>
              <a className={styles.freeHint} href="#gratis">Gratis digunakan. <strong>Tanpa biaya langganan.</strong></a>
            </div>
            <HeroShowcase />
          </div>
        </section>

        <ProfileShowcase />
        <ThemePreview />
        <PlatformSection />

        <section className={styles.freeAccess} id="gratis" aria-labelledby="free-title">
          <div className={styles.split}>
            <div className={styles.price}>
              <h2 id="free-title">Link bio tanpa langganan</h2>
              <p className={styles.rate}><strong>Gratis</strong></p>
              <p>Tema, kode QR profil, dan statistik klik tautan, tanpa biaya langganan.</p>
            </div>
            <div className={styles.signupForm} id="waitlist">
              {isAdmin ? (
                <Link className={styles.primary} href="/app">Buka dashboard <FiArrowRight aria-hidden="true" /></Link>
              ) : (
                <>
                  <h3>Daftar akses gratis</h3>
                  <p>Akses dibuka bertahap. Kami akan mengabarimu lewat email saat akses tersedia.</p>
                  <WaitlistForm />
                </>
              )}
            </div>
          </div>
        </section>

        <section className={styles.faq} id="faq" aria-labelledby="faq-title">
          <h2 id="faq-title">Pertanyaan umum</h2>
          <div className={styles.questions}>
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}<FiPlus aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <Link href="/" aria-label="NEMU Link Bio, beranda"><Image src="/favicon.svg" alt="" width={28} height={28} /><strong>NEMU Link Bio</strong></Link>
        <span>© 2026 NEMU AI</span>
      </footer>
    </div>
  );
}
