import type { PublicProfile } from "@/app/[slug]/PublicProfileClient";

const websiteOrder = "https://shop.nemu-ai.com/toko/boss-lekker-mulyosari/";

// Links copied from the restaurant's Linktree (linktr.ee/boss.lekker); the
// first three point to its NEMU website order.
export const bossLekkerProfile: PublicProfile = {
  name: "bosslekker.sby",
  theme: "lekker",
  bio: "Lekker premium, topping brutal. Surabaya Timur: Mulyosari No. 242. Surabaya Barat: Unesa Citraland. Buka setiap hari 16.00–22.30.",
  profileImage: "/bosslekker/avatar.webp",
  promo: { title: "Website gratis", url: "https://seller.nemu-ai.com/register?type=restaurant" },
  links: [
    { id: 301, title: "Pesan via GoSend", url: websiteOrder, icon: "delivery", color: "#1d1b0a", enabled: true },
    { id: 302, title: "Pesan via Website", url: websiteOrder, icon: "website", color: "#1d1b0a", enabled: true },
    { id: 303, title: "Lihat Menu", url: websiteOrder, icon: "menu", color: "#1d1b0a", enabled: true },
    { id: 304, title: "GoFood Cabang Unesa", url: "https://gofood.link/a/VnFSfWu", icon: "external", image: "/bosslekker/gofood.webp", color: "#1d1b0a", enabled: true },
    { id: 305, title: "GoFood Cabang Mulyosari", url: "https://gofood.link/a/RLFxa1h", icon: "external", image: "/bosslekker/gofood.webp", color: "#1d1b0a", enabled: true },
    { id: 306, title: "GrabFood Cabang Mulyosari", url: "https://app.grab.com/s/kLOBVZuU", icon: "external", image: "/bosslekker/grab.webp", color: "#1d1b0a", enabled: true },
    { id: 307, title: "ShopeeFood Cabang Mulyosari", url: "https://spf.shopee.co.id/5LE70TZhCL", icon: "external", image: "/bosslekker/shopeefood.webp", color: "#1d1b0a", enabled: true },
    { id: 308, title: "WhatsApp Cabang Mulyosari", url: "https://wa.me/message/B5ZQ5FALELI5I1", icon: "chat", color: "#1d1b0a", enabled: true },
    { id: 309, title: "WhatsApp Cabang Unesa", url: "https://wa.me/message/HSEUJQWUYDYOF1", icon: "chat", color: "#1d1b0a", enabled: true },
    { id: 310, title: "Google Maps Cabang Unesa", url: "https://maps.app.goo.gl/R8fY5Jdnjr7EqB2B7", icon: "map", color: "#1d1b0a", enabled: true },
    { id: 311, title: "Google Maps Cabang Mulyosari", url: "https://share.google/KvIoOGVH7scaDXLeH", icon: "map", color: "#1d1b0a", enabled: true },
    { id: 312, title: "Instagram @bosslekker.sby", url: "https://www.instagram.com/bosslekker.sby/", icon: "instagram", color: "#1d1b0a", enabled: true },
    { id: 313, title: "TikTok @bosslekker.sb", url: "https://www.tiktok.com/@bosslekker.sb", icon: "tiktok", color: "#1d1b0a", enabled: true },
    { id: 314, title: "Threads @bosslekker.sby", url: "https://www.threads.com/@bosslekker.sby", icon: "threads", color: "#1d1b0a", enabled: true },
  ],
};
