import type { Metadata } from "next";
import CafeMenu from "@/app/CafeMenu";
import { kampuangDelivery, kampuangIcon, kampuangMenu, kampuangOrder, kampuangStore } from "@/lib/kampuang-profile";
import { socialMetadata } from "@/lib/social-metadata";

export const revalidate = 60;
const title = "Menu & Harga Nasi Kapau Kampuang";
const description = "Cari lauk favoritmu, lihat harga, lalu pilih cabang untuk memesan Nasi Kapau Kampuang.";
export const metadata: Metadata = {
  title: { absolute: title }, description,
  icons: { icon: kampuangIcon, shortcut: kampuangIcon.url, apple: kampuangIcon },
  ...socialMetadata(kampuangMenu, {
    title, description, siteName: "Nasi Kapau Kampuang",
    image: "/nasikapaukampuang/menu/og.png",
    imageAlt: "Menu dan harga Nasi Kapau Kampuang",
  }),
};

export default function MenuPage() {
  return <CafeMenu name="Nasi Kapau Kampuang" profile="/nasikapaukampuang" store={kampuangStore}
    delivery={kampuangDelivery} order={kampuangOrder} />;
}
