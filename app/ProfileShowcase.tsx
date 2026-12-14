import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import BrandLockup from "./BrandLockup";
import styles from "./ProfileShowcase.module.css";

const profiles = [
  { name: "NEMU AI", description: "Marketplace buatan Indonesia", href: "/nemu-ai", logo: "/favicon.svg", theme: "nemu", links: ["Belanja di Marketplace NEMU AI", "Snap List Sell"] },
  { name: "Cek Harga di Sini", description: "Estimasi harga barang dengan AI", href: "/cekhargadisini", logo: "/cekhargadisini-logo.svg", theme: "cekharga", links: ["Cek Harga Barang Sekarang", "Lihat Lebih Banyak di NEMU"] },
  { name: "Nourri Active", description: "Catatan olahraga dan makanan", href: "/nourriactive", logo: "/nourri-icon.png", theme: "nourri", links: ["Rekam olahraga dengan Nourri Active", "Catat makanan dengan Nourri Nutrition"] },
];

export default function ProfileShowcase() {
  return (
    <section id="showcase" className={styles.section} aria-labelledby="showcase-title">
      <div className={styles.heading}><div><p>BUKAN SEKADAR CONTOH.</p><h2 id="showcase-title">Lihat langsung. Temukan inspirasimu.</h2></div><span>Profil nyata yang bisa kamu jelajahi.</span></div>
      <div className={styles.gallery}>
        {profiles.map((profile) => <Link href={profile.href} key={profile.href} className={styles.card} aria-label={`Buka profil ${profile.name}`}>
          <div className={styles.preview} data-theme={profile.theme}>
            <span className={styles.logo}><Image src={profile.logo} width={42} height={42} alt="" /></span>
            <strong>{profile.name}</strong><span className={styles.description}>{profile.description}</span>
            <div className={styles.sampleLinks} aria-hidden="true">{profile.links.map((label) => <span key={label}>{label}<FiArrowUpRight /></span>)}</div>
            <span className={styles.previewFooter}><BrandLockup size="mini" inheritColor /></span>
          </div>
          <div className={styles.caption}><span>{profile.href}</span><FiArrowRight aria-hidden="true" /></div>
        </Link>)}
      </div>
    </section>
  );
}
