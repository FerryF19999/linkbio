"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FiArrowUpRight, FiCheck, FiGlobe, FiShoppingBag, FiTag } from "react-icons/fi";
import { SiInstagram, SiThreads, SiTiktok } from "react-icons/si";
import { PoweredByNemu } from "./BrandLockup";
import styles from "./HeroShowcase.module.css";

const themes = [
  { id: "violet", label: "Violet", color: "#704bfd" },
  { id: "classic", label: "Klasik", color: "#e9e6e0" },
  { id: "forest", label: "Hutan", color: "#295749" },
  { id: "midnight", label: "Malam", color: "#232330" },
];

export default function HeroShowcase() {
  const [theme, setTheme] = useState("violet");
  return (
    <div className={styles.showcase}>
      <div className={styles.previewLabel}><span>HALAMANMU, GAYAMU.</span><span>Pratinjau interaktif</span></div>
      <div className={styles.canvas}>
        <div className={styles.profile} data-theme={theme}>
          <Link href="/nemu-ai" className={styles.address} aria-label="Buka profil NEMU AI">
            <FiGlobe aria-hidden="true" /><span>linkbio.nemu-ai.com/nemu-ai</span><FiArrowUpRight aria-hidden="true" />
          </Link>
          <div className={styles.identity}>
            <span className={styles.avatar}><Image src="/favicon.svg" width={40} height={40} alt="" /></span>
            <h2>NEMU AI</h2><p>Marketplace buatan Indonesia.</p>
            <div className={styles.socials}>
              <a href="https://www.instagram.com/nemuaiofficial/" aria-label="Instagram NEMU AI"><SiInstagram /></a>
              <a href="https://www.tiktok.com/@nemu_ai_" aria-label="TikTok NEMU AI"><SiTiktok /></a>
              <a href="https://www.threads.com/@nemumarketplace" aria-label="Threads NEMU AI"><SiThreads /></a>
            </div>
          </div>
          <div className={styles.links}>
            <a href="https://shop.nemu-ai.com/"><FiShoppingBag aria-hidden="true" /><span>Belanja di NEMU</span><FiArrowUpRight aria-hidden="true" /></a>
            <a href="https://cekhargadisini.com/"><FiTag aria-hidden="true" /><span>Cek harga barangmu</span><FiArrowUpRight aria-hidden="true" /></a>
            <a href="https://seller.nemu-ai.com/register"><FiGlobe aria-hidden="true" /><span>Daftar jadi seller</span><FiArrowUpRight aria-hidden="true" /></a>
          </div>
          <span className={styles.credit}><PoweredByNemu /></span>
        </div>
      </div>
      <fieldset className={styles.themes}>
        <legend>Coba tema</legend>
        {themes.map((item) => (
          <label key={item.id} title={item.label}>
            <input type="radio" name="preview-theme" value={item.id} checked={theme === item.id} onChange={() => setTheme(item.id)} />
            <span style={{ background: item.color }}>{theme === item.id && <FiCheck aria-hidden="true" />}</span>
            <span className="visually-hidden">{item.label}</span>
          </label>
        ))}
        <span className={styles.themeName} aria-live="polite">{themes.find((item) => item.id === theme)?.label}</span>
      </fieldset>
    </div>
  );
}
