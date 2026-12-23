import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight, FiChevronRight } from "react-icons/fi";
import { getCafeMenu, type CafeStore } from "@/lib/cafe-menu";
import styles from "./CafeMenu.module.css";

type CafeMenuProps = {
  name: string;
  profile: string;
  store: CafeStore;
  delivery: string;
  order: string;
};

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export default async function CafeMenu({ name, profile, store, delivery, order }: CafeMenuProps) {
  const sections = await getCafeMenu(store);
  return (
    <main className={styles.menu} data-store={store}>
      <header className={styles.header}>
        <Link href={profile} aria-label={`Kembali ke profil ${name}`}><FiArrowLeft /></Link>
        <h1>Menu {name}</h1>
        <a className={styles.order} href={delivery}>Pesan <FiArrowUpRight aria-hidden /></a>
      </header>
      {sections.length ? (
        <>
          {sections.length > 1 && (
            <nav className={styles.nav} aria-label="Kategori menu">
              {sections.map(({ name }, index) => <a key={index} href={`#kategori-${index}`}>{name}</a>)}
            </nav>
          )}
          {sections.map(({ name, items }, index) => (
            <section key={index} id={`kategori-${index}`}>
              <h2>{name}</h2>
              <ul>
                {items.map((item) => (
                  <li key={item.id}>
                    <a className={styles.item} href={`${delivery}&item=${encodeURIComponent(item.id)}`}>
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
        <div className={styles.fallback} role="status">
          <p>{store === "nasi-kapau-kampuang" ? "Menu dan harga belum bisa ditampilkan di sini. Kamu tetap bisa melihatnya di situs pemesanan." : "Menu belum bisa ditampilkan di sini."}</p>
          <a className={styles.order} href={order}>{store === "nasi-kapau-kampuang" ? "Buka situs pemesanan" : "Lihat menu di NEMU Food"} <FiArrowUpRight aria-hidden /></a>
        </div>
      )}
    </main>
  );
}
