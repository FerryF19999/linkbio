"use client";

import Link from "next/link";
import QRCode from "react-qr-code";
import { FiArrowUpRight, FiBarChart2, FiLink, FiSliders } from "react-icons/fi";
import styles from "./landing.module.css";

const features = [
  { Icon: FiLink, title: "Semua tujuan, satu tautan.", text: "Toko, konten, dan media sosial. Ubah tautanmu tanpa mengganti alamat profil." },
  { Icon: FiSliders, title: "Tampilan yang terasa kamu.", text: "Pilih tema, pasang logo, dan susun tautan sesuai kebutuhanmu." },
  { Icon: FiBarChart2, title: "Tahu apa yang menarik perhatian.", text: "Lihat kunjungan dan klik tautan dari dashboard, bukan sekadar menebak." },
];

export default function ThemePreview() {
  return (
    <section id="features" className={styles.features} aria-labelledby="features-title">
      <div className={styles.split}>
        <div>
          <h2 id="features-title">Simpel dibagikan.<br />Mudah dikelola.</h2>
          <div className={styles.featureList}>
            {features.map(({ Icon, title, text }) => <div key={title} className={styles.feature}>
              <Icon aria-hidden="true" /><div><h3>{title}</h3><p>{text}</p></div>
            </div>)}
          </div>
        </div>
        <div className={styles.qrPanel}>
          <span className={styles.qrLabel}>DARI LAYAR KE DUNIA NYATA.</span>
          <div className={styles.qrCode}><QRCode value="https://linkbio.nemu-ai.com/nemu-ai" size={164} fgColor="#35225e" title="Kode QR profil NEMU AI" /></div>
          <h3>Satu scan. Langsung terhubung.</h3>
          <p>Bagikan profil lewat kode QR untuk kemasan, meja toko, atau kartu namamu.</p>
          <Link href="/nemu-ai">Buka profil NEMU AI <FiArrowUpRight aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
