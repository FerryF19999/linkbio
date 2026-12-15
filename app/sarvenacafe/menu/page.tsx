import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight, FiChevronRight } from "react-icons/fi";
import { getSarvenaMenu } from "@/lib/sarvena-menu";
import { sarvenaDelivery, sarvenaMenu, sarvenaOrder } from "@/lib/sarvena-profile";
import { shareImages, socialMetadata } from "@/lib/social-metadata";
import styles from "./menu.module.css";

export const revalidate = 60;

const title = "Menu & Harga Sarvena Cafe Pekanbaru";
const description = "Lihat foto dan harga makanan, camilan, dan minuman Sarvena Cafe. Pilih menu untuk memesan lewat NEMU Food.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  icons: { icon: "/sarvenacafe/logo.jpg" },
  ...socialMetadata(sarvenaMenu, {
    title, description, siteName: "Sarvena Cafe",
    image: shareImages.menu,
    imageAlt: "Menu makanan dan minuman Sarvena Cafe Pekanbaru beserta harganya.",
  }),
};

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export default async function MenuPage() {
  const sections = await getSarvenaMenu();
  return (
    <main className={styles.menu}>
      <header className={styles.header}>
        <Link href="/sarvenacafe" aria-label="Kembali ke profil Sarvena Cafe"><FiArrowLeft /></Link>
        <h1>Menu Sarvena Cafe</h1>
        <a className={styles.order} href={sarvenaDelivery}>Pesan <FiArrowUpRight aria-hidden /></a>
      </header>
      {sections.length ? (
        <>
          <nav className={styles.nav} aria-label="Kategori menu">
            {sections.map(({ name }, index) => <a key={name} href={`#kategori-${index}`}>{name}</a>)}
          </nav>
          {sections.map(({ name, items }, index) => (
            <section key={name} id={`kategori-${index}`}>
              <h2>{name}</h2>
              <ul>
                {items.map((item) => (
                  <li key={item.id}>
                    <a className={styles.item} href={`${sarvenaDelivery}&item=${encodeURIComponent(item.id)}`}>
                      {item.photo && <Image unoptimized src={item.photo} alt="" width={96} height={96} />}
                      <div>
                        <h3>{item.name}</h3>
                        {item.description && <p>{item.description}</p>}
                        <strong>{rupiah.format(item.price)}{item.soldOut && " · Habis"}</strong>
                      </div>
                      <FiChevronRight aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      ) : (
        <div className={styles.fallback}>
          <p>Menu belum bisa ditampilkan di sini.</p>
          <a className={styles.order} href={sarvenaOrder}>Lihat menu di NEMU Food <FiArrowUpRight aria-hidden /></a>
        </div>
      )}
    </main>
  );
}
