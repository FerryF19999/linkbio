import type { Metadata } from "next";
import CafeMenu from "@/app/CafeMenu";
import { gutenMorgenDelivery, gutenMorgenMenu, gutenMorgenOrder, gutenMorgenStore } from "@/lib/gutenmorgen-profile";
import { socialMetadata } from "@/lib/social-metadata";

export const revalidate = 60;

const title = "Menu & Harga Guten Mørgen Tomang";
const description = "Lihat menu sarapan, kopi, dan makanan di Guten Mørgen Tomang. Pilih menu untuk memesan lewat NEMU Food.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  icons: { icon: "/gutenmorgen/logo.jpg" },
  ...socialMetadata(gutenMorgenMenu, {
    title, description, siteName: "Guten Mørgen Coffee Lab & Shop",
    image: "/gutenmorgen/menu/og.png",
    imageAlt: "Menu dan harga Guten Mørgen Coffee Lab & Shop cabang Tomang.",
  }),
};

export default function MenuPage() {
  return (
    <CafeMenu name="Guten Mørgen Tomang" profile="/gutenmorgen" store={gutenMorgenStore}
      delivery={gutenMorgenDelivery} order={gutenMorgenOrder} />
  );
}
