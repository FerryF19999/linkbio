import type { PublicProfile } from "@/app/[slug]/PublicProfileClient";

const color = "#b42025";
const delivery = "https://shop.nemu-ai.com/toko/hao-shaokao/order?cara=antar";

export const haoLogo = "/haoshaokao/logo.jpg";
export const haoProfile: PublicProfile = {
  name: "HAO Shaokao Meruya",
  theme: "haoshaokao",
  bio: "Jl. Kembang Kencana 168C, Meruya Utara\nSetiap hari, 12.00–00.00 WIB",
  profileImage: haoLogo,
  promo: { title: "Website gratis", url: "https://seller.nemu-ai.com/register?type=restaurant" },
  links: [
    { id: 701, title: "Pesan via GoSend", url: delivery, icon: "delivery", color, enabled: true },
    { id: 702, title: "Pesan via website", url: delivery, icon: "website", color, enabled: true },
    { id: 703, title: "Lihat menu", url: "https://hao-shaokao-menu.netlify.app/", icon: "menu", color, enabled: true },
    { id: 704, title: "Buka Google Maps", url: "https://share.google/5r4dRUPpYhvlRrphE", icon: "map", color, enabled: true },
    { id: 705, title: "Instagram @haoshaokao.id", url: "https://www.instagram.com/haoshaokao.id/", icon: "instagram", color, enabled: true },
    { id: 707, title: "Facebook HAO Shaokao Meruya", url: "https://www.facebook.com/1389579890906161", icon: "facebook", color, enabled: true },
    { id: 708, title: "by Chef Audrey · MasterChef Indonesia S7", url: "https://www.instagram.com/audrey_mci7/", icon: "chef", color, enabled: true },
    { id: 706, title: "Chat via WhatsApp", url: "https://wa.me/6282315885068", icon: "chat", color, enabled: true },
  ],
};
