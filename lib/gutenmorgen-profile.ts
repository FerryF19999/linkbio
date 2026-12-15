import type { PublicProfile } from "@/app/[slug]/PublicProfileClient";

// Keep the original Desty destinations and stable click IDs, even when a new
// ordering link is added or a branch moves in the list.
const color = "#211d19";
const menus = [
  [501, "Tomang", "1NkLG9uUNDiheSM1NHq1t0wHMRpD1p_nf"],
  [502, "Senayan City", "19evYADQaZ-7LPHp7aPmMbDRuRoDV2Z8x"],
  [503, "Setiabudi One", "1co07g3Hfc80O7W_nGm_H7w93--pnH82k"],
  [504, "IDD", "1mM-x1GDX_i-ph5PYoINLechyXFd8g5jM"],
  [505, "Backyard Padel", "1vQNxoU5KY1eXBzGUbVnAHhF3NHxaO588"],
  [506, "Athletiqs Airdome", "179G9etwIK0xMy-XMiGqnoMLgt-cDSWNN"],
  [507, "CP2", "1KeG9BWgF7ONqYJyJGFERGWJXmE0C5V9S"],
] as const;

export const gutenMorgenStore = "guten-morgen-tomang";
export const gutenMorgenOrder = `https://shop.nemu-ai.com/toko/${gutenMorgenStore}/order`;
export const gutenMorgenDelivery = `${gutenMorgenOrder}?cara=antar`;
export const gutenMorgenMenu = "https://linkbio.nemu-ai.com/gutenmorgen/menu";

// Label the online branch separately from the PDFs without overriding owner ordering.
export function groupGutenMorgenLinks(links: PublicProfile["links"]) {
  const groups: { title: string; links: PublicProfile["links"] }[] = [];
  for (const link of links) {
    let title = "";
    if (link.url === gutenMorgenDelivery || link.url === gutenMorgenMenu) title = "Cabang Tomang";
    else if (link.icon === "menu" && link.url.startsWith("https://drive.google.com/")) title = "Menu per cabang";
    const previous = groups.at(-1);
    if (previous?.title === title) previous.links.push(link);
    else groups.push({ title, links: [link] });
  }
  return groups;
}

export const gutenMorgenProfile: PublicProfile = {
  name: "Guten Mørgen",
  theme: "gutenmorgen",
  bio: "Ngopi pagi di Jakarta?\nSenayan City, Setiabudi One, dan Airdome buka pukul 07.00–22.00 WIB.",
  profileImage: "/gutenmorgen/wordmark.webp",
  promo: { title: "Website gratis", url: "https://seller.nemu-ai.com/register?type=restaurant" },
  links: [
    { id: 513, title: "Pesan via GoSend", url: gutenMorgenDelivery, icon: "delivery", color, enabled: true },
    { id: 514, title: "Pesan via website", url: gutenMorgenDelivery, icon: "website", color, enabled: true },
    { id: 515, title: "Lihat menu", url: gutenMorgenMenu, icon: "menu", color, enabled: true },
    ...menus.map(([id, branch, file]) => ({
      id, title: `Menu ${branch}`, icon: "menu", color, enabled: true,
      url: `https://drive.google.com/file/d/${file}/view?usp=drive_link`,
    })),
    { id: 508, title: "Belanja di Tokopedia", url: "https://www.tokopedia.com/gutenmorgen", icon: "shop", color, enabled: true },
    { id: 509, title: "Lokasi Tomang", url: "https://maps.app.goo.gl/nVpDNXrUi47ybKDPA", icon: "map", color, enabled: true },
    { id: 510, title: "Lokasi Senayan City", url: "https://maps.app.goo.gl/b5BuhZsYASZkHzh96", icon: "map", color, enabled: true },
    { id: 511, title: "Lokasi Setiabudi One", url: "https://maps.app.goo.gl/hVkcgoCsXHZj4pmW9", icon: "map", color, enabled: true },
    { id: 512, title: "Instagram @gutenmorgencoffeelab", url: "https://www.instagram.com/gutenmorgencoffeelab/", icon: "instagram", color, enabled: true },
  ],
};
