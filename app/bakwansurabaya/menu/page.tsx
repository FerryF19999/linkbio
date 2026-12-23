import type { Metadata } from "next";
import CafeMenu from "@/app/CafeMenu";
import { bakwanDelivery, bakwanLogo, bakwanMenu, bakwanOrder, bakwanStore } from "@/lib/bakwan-profile";
import { shareImages, socialMetadata } from "@/lib/social-metadata";

export const revalidate = 60;

const title = "Menu & Harga Bakwan Surabaya Denpasar";
const description = "Lihat menu dan harga Bakwan Surabaya. Pesan dari cabang Gatsu Barat atau Teuku Umar lewat NEMU Food.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  icons: { icon: bakwanLogo, apple: bakwanLogo },
  ...socialMetadata(bakwanMenu, {
    title, description, siteName: "Bakwan Surabaya",
    image: shareImages.bakwan,
    imageAlt: "Bakwan Surabaya di Denpasar, Bali.",
  }),
};

export default function MenuPage() {
  return (
    <CafeMenu name="Bakwan Surabaya" profile="/bakwansurabaya" store={bakwanStore}
      delivery={bakwanDelivery} order={bakwanOrder} />
  );
}
