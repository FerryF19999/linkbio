import type { PublicProfile } from "@/app/[slug]/PublicProfileClient";

// The restaurant's NEMU storefront supplies the logo, address and hours.
export const sarvenaOrder = "https://shop.nemu-ai.com/toko/sarvena-cafe/order";
export const sarvenaDelivery = `${sarvenaOrder}?cara=antar`;
export const sarvenaMenu = "https://linkbio.nemu-ai.com/sarvenacafe/menu";
const color = "#044629";
const reservationText = encodeURIComponent(
  "Halo Sarvena Cafe, saya ingin reservasi meja. Apakah masih tersedia?\n\nNama:\nTanggal:\nJam (WIB):\nJumlah orang:",
);

export const sarvenaProfile: PublicProfile = {
  name: "Sarvena Cafe",
  theme: "sarvena",
  bio: "Jl. Arifin Ahmad No. 6 & 7, Pekanbaru\nSetiap hari, 08.00–00.00 WIB",
  profileImage: "/sarvenacafe/logo.jpg",
  promo: { title: "Website gratis", url: "https://seller.nemu-ai.com/register?type=restaurant" },
  links: [
    { id: 401, title: "Pesan via GoSend", url: sarvenaDelivery, icon: "delivery", color, enabled: true },
    { id: 402, title: "Pesan via website", url: sarvenaDelivery, icon: "website", color, enabled: true },
    { id: 403, title: "Lihat menu", url: sarvenaMenu, icon: "menu", color, enabled: true },
    { id: 404, title: "Buka Google Maps", url: "https://maps.app.goo.gl/387VGbREvosiVpe68?g_st=aw", icon: "map", color, enabled: true },
    { id: 405, title: "Instagram @sarvenacafe", url: "https://www.instagram.com/sarvenacafe/", icon: "instagram", color, enabled: true },
    { id: 406, title: "TikTok @sarvenacoffeee", url: "https://www.tiktok.com/@sarvenacoffeee", icon: "tiktok", color, enabled: true },
    { id: 407, title: "Reservasi meja · Admin 1", url: `https://wa.me/6288277089424?text=${reservationText}`, icon: "chat", color, enabled: true },
    { id: 408, title: "Reservasi meja · Admin 2", url: `https://wa.me/6285252858886?text=${reservationText}`, icon: "chat", color, enabled: true },
  ],
};
