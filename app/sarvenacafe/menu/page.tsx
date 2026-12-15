import type { Metadata } from "next";
import CafeMenu from "@/app/CafeMenu";
import { sarvenaDelivery, sarvenaMenu, sarvenaOrder } from "@/lib/sarvena-profile";
import { shareImages, socialMetadata } from "@/lib/social-metadata";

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

export default function MenuPage() {
  return (
    <CafeMenu name="Sarvena Cafe" profile="/sarvenacafe" store="sarvena-cafe"
      delivery={sarvenaDelivery} order={sarvenaOrder} />
  );
}
