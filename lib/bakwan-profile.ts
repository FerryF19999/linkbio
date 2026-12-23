import type { PublicProfile } from "@/app/[slug]/PublicProfileClient";

const color = "#ad1513";
const grab = "/bakwansurabaya/grabfood.png";
const gofood = "/bakwansurabaya/gofood.jpg";
export const bakwanLogo = "/bakwansurabaya/logo.jpg";
export const bakwanStore = "bakwan-surabaya";
export const bakwanOrder = `https://shop.nemu-ai.com/toko/${bakwanStore}/order`;
export const bakwanDelivery = `${bakwanOrder}?cara=antar`;
export const bakwanMenu = "https://linkbio.nemu-ai.com/bakwansurabaya/menu";

// One profile and one shared WhatsApp number for both Instagram accounts.
// GoFood's old Gatsu short link now opens the Hayam Muruk (RTB) outlet.
// The frozen-store short links return 404; don't substitute similarly named shops.
export const bakwanProfile: PublicProfile = {
  name: "Bakwan Surabaya",
  theme: "bakwan",
  bio: [
    "Fresh everyday! · Denpasar, Bali",
    "Senin–Sabtu (WITA) · Minggu tutup",
    "📍 Gatsu Barat, Gn. Catur IV No. 8 · 11.00–21.00",
    "📍 Teuku Umar No. 54X · 09.00–21.00",
    "📍 Hayam Muruk No. 171 (RTB) · 10.00–21.00",
  ].join("\n"),
  profileImage: bakwanLogo,
  promo: { title: "Website gratis", url: "https://seller.nemu-ai.com/register?type=restaurant" },
  links: [
    { id: 809, title: "Pesan via GoSend", url: bakwanDelivery, icon: "delivery", color, enabled: true },
    { id: 810, title: "Pesan via website", url: bakwanDelivery, icon: "website", color, enabled: true },
    { id: 811, title: "Lihat menu", url: bakwanMenu, icon: "menu", color, enabled: true },
    { id: 802, title: "GrabFood Gatsu", url: "https://r.grab.com/g/2-1-6-C3LWVK31DAEKJE", icon: "external", image: grab, color, enabled: true },
    { id: 803, title: "GrabFood Teuku Umar", url: "https://r.grab.com/g/2-1-6-CYN2CBMFGXWAJ2", icon: "external", image: grab, color, enabled: true },
    { id: 804, title: "GoFood Hayam Muruk", url: "https://gofood.link/a/yMa2rh9", icon: "external", image: gofood, color, enabled: true },
    { id: 805, title: "GoFood Teuku Umar", url: "https://gofood.link/u/k51Dj", icon: "external", image: gofood, color, enabled: true },
    { id: 801, title: "Chat via WhatsApp", url: "https://wa.me/6281246535708", icon: "chat", color, enabled: true },
    { id: 806, title: "Google Maps Gatsu Barat", url: "https://maps.app.goo.gl/q1JJD3CTYSiLFEEM6?g_st=ic", icon: "map", color, enabled: true },
    { id: 812, title: "Google Maps Teuku Umar", url: "https://www.google.com/maps/search/?api=1&query=Bakwan+Surabaya+Teuku+Umar+54X+Denpasar&query_place_id=ChIJ3-V2cM1A0i0RGd-ME8JosXo", icon: "map", color, enabled: true },
    { id: 813, title: "Google Maps Hayam Muruk", url: "https://www.google.com/maps/place/Bakwan+Surabaya+RTB/@-8.6600782,115.2397203,17z/data=!3m1!4b1!4m6!3m5!1s0x2dd2413c04e69d5d:0xeaaf4aadc45aa461!8m2!3d-8.6600782!4d115.2397203!16s%2Fg%2F11yz_dtt79", icon: "map", color, enabled: true },
    { id: 807, title: "Instagram Gatsu", url: "https://www.instagram.com/bakwansurabaya.gatsu/", icon: "instagram", color, enabled: true },
    { id: 808, title: "Instagram Denpasar", url: "https://www.instagram.com/bakwansurabaya.dps/", icon: "instagram", color, enabled: true },
  ],
};
