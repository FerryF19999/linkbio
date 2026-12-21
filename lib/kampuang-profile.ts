import type { PublicLink, PublicProfile } from "@/app/[slug]/PublicProfileClient";

export const kampuangStore = "nasi-kapau-kampuang";
export const kampuangOrder = "https://www.kapaukampuang.id/order";
export const kampuangDelivery = kampuangOrder + "?cara=antar";
export const kampuangMenu = "https://linkbio.nemu-ai.com/nasikapaukampuang/menu";
export const kampuangIcon = { url: "/nasikapaukampuang/logo.jpg", type: "image/jpeg" };

const color = "#aa0908";
const maps = "https://maps.app.goo.gl/";
// IDs are permanent analytics keys. Match Maps and WhatsApp by branch, not
// by their original position: Sawangan appears in a different order.
const branches = [
  [610, "Sunter", maps + "zDfCBU5j8smu1ojr6", "6281318887800"],
  [612, "Balikpapan", maps + "8bs8i6unZtGvvyeo6", "6282199001800"],
  [614, "Semarang", maps + "rNK1FG7obgeWriD9A", "6281220001950"],
  [616, "Bandung", maps + "qMz7e2LZmhuhbZop8", "6281220006180"],
  [618, "Sawangan", maps + "oMihqQGdThmgNZ389", "6281260003919"],
  [620, "Alam Sutera", maps + "jo2jXMrBkT23oEXd9", "6281265005888"],
  [622, "Gading Serpong", maps + "ZyRxxiQ5yGzwHXL78", "6287823644310"],
  [624, "Cikajang", "https://www.google.com/maps/dir//Nasi+Kapau+Kampuang+-+Cikajang,+Jl.+Cikajang+No.14,+RT.6%2FRW.6,+Petogogan,+Kebayoran+Baru,+South+Jakarta+City,+Jakarta+12170/@-6.2841065,106.8020795,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x2e69f1f6bc68d4a3:0xa5665181f6a98835!2m2!1d106.8103147!2d-6.2401687?entry=ttu", "6282218007700"],
] as const;

function link(id: number, title: string, url: string, icon: string): PublicLink {
  return { id, title, url, icon, color, enabled: true };
}

export const kampuangProfile: PublicProfile = {
  name: "Nasi Kapau Kampuang",
  theme: "kampuang",
  bio: "Dari ayam pop sampai gulai tambusu,\nnikmati lauk khas Minang di 8 cabang kami.",
  profileImage: kampuangIcon.url,
  promo: { title: "Website gratis", url: "https://seller.nemu-ai.com/register?type=restaurant" },
  links: [
    link(601, "Pesan via GoSend", kampuangDelivery, "delivery"),
    link(602, "Pesan via website", kampuangDelivery, "website"),
    link(603, "Lihat menu", kampuangMenu, "menu"),
    ...branches.flatMap(([id, name, url, phone]) => [
      link(id, "Lokasi " + name, url, "map"),
      link(id + 1, "WhatsApp " + name, "https://wa.me/" + phone, "chat"),
    ]),
    link(630, "Kemitraan", "https://forms.gle/uPv2DChDLi1biLBNA", "partners"),
    link(631, "Kritik dan saran", "https://forms.gle/7mXHJNfy4gAdPj9Y7", "feedback"),
    link(632, "Instagram @nasikapaukampuang", "https://www.instagram.com/nasikapaukampuang/", "instagram"),
    link(633, "TikTok @nasikapaukampuang", "https://www.tiktok.com/@nasikapaukampuang", "tiktok"),
  ],
};

// Existing profiles can still store interleaved outlet links. Keep IDs and
// original link objects for analytics, and respect custom owner categories.
export function kampuangSections(links: PublicLink[]) {
  const outletAction = (item: PublicLink) => item.icon === "map" || item.icon === "chat";
  const first = links.findIndex(outletAction);
  if (first < 0 || links.some(item => item.kind === "collection")) return [{ title: "", links }];

  return [
    { title: "", links: links.slice(0, first) },
    { title: "Google Maps", links: links.filter(item => item.icon === "map") },
    { title: "WhatsApp", links: links.filter(item => item.icon === "chat") },
    { title: "", links: links.slice(first).filter(item => !outletAction(item)) },
  ].filter(section => section.links.length > 0);
}
