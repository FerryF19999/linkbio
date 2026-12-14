import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight, FiChevronRight } from "react-icons/fi";
import { getSarvenaMenu } from "@/lib/sarvena-menu";
import { sarvenaDelivery, sarvenaMenu, sarvenaOrder } from "@/lib/sarvena-profile";
import styles from "./menu.module.css";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: "Menu Sarvena Cafe | Pekanbaru" },
  description: "Lihat foto dan harga makanan, camilan, serta minuman Sarvena Cafe Pekanbaru.",
  alternates: { canonical: sarvenaMenu },
  icons: { icon: "/sarvenacafe/logo.jpg" },
  openGraph: { title: "Menu Sarvena Cafe", url: sarvenaMenu, images: ["/sarvenacafe/logo.jpg"] },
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
