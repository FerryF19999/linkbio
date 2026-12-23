/**
 * Rules for what a profile owner may change: name, bio, links and the theme
 * (from OWNER_THEMES). Profile image and anything else stay as stored.
 */

export type OwnerLink = {
  id: number;
  title: string;
  url: string;
  icon: string;
  color: string;
  enabled: boolean;
  image?: string;
};

export type OwnerEdit = { name?: unknown; bio?: unknown; links?: unknown; theme?: unknown };

/** Themes an owner may pick; ids match the public page's theme styles. */
export const OWNER_THEMES = [
  { id: "lekker", name: "Lekker" },
  { id: "sarvena", name: "Sarvena" },
  { id: "gutenmorgen", name: "Guten Mørgen" },
  { id: "kampuang", name: "Kampuang" },
  { id: "haoshaokao", name: "HAO Shaokao" },
  { id: "bakwan", name: "Bakwan Surabaya" },
  { id: "classic", name: "Classic" },
  { id: "midnight", name: "Midnight" },
  { id: "sunset", name: "Sunset" },
  { id: "grid", name: "Mulberry" },
  { id: "cream", name: "Editorial" },
  { id: "forest", name: "Forest" },
  { id: "cloud", name: "Cloud" },
  { id: "earth", name: "Earth" },
  { id: "berry", name: "Berry" },
  { id: "violet", name: "Violet" },
  { id: "mist", name: "Mist" },
  { id: "paper", name: "Paper" },
  { id: "aurora", name: "Aurora" },
] as const;

export const MAX_OWNER_LINKS = 30;

const allowedProtocols = ["https:", "http:", "mailto:", "tel:"];

/** An icon that fits the address, for links an owner adds or changes. */
export function iconForUrl(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (host === "wa.me" || host.endsWith("whatsapp.com")) return "chat";
    if (host.includes("instagram.com")) return "instagram";
    if (host.includes("tiktok.com")) return "tiktok";
    if (host.includes("threads.")) return "threads";
    if (host.includes("youtube.com") || host === "youtu.be") return "youtube";
    if (host.includes("facebook.com")) return "facebook";
    if (host === "x.com" || host.includes("twitter.com")) return "x";
    if (host.startsWith("maps.") || host.includes("goo.gl") || host === "share.google") return "map";
    if (host === "shop.nemu-ai.com") return "website";
  } catch {
    // Not a full address: the generic icon is fine.
  }
  return "external";
}

function text(value: unknown, max: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

/** A cleaned link address, or "" when it is not a safe web, mail or phone link. */
export function cleanLinkUrl(value: unknown) {
  const raw = String(value ?? "").trim().slice(0, 2000);
  if (!raw) return "";
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    return allowedProtocols.includes(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
}

/**
 * Applies an owner's edit to the stored profile data. Returns the new data, or
 * an error message in Indonesian for the owner.
 */
export function applyOwnerEdit(
  current: Record<string, unknown>,
  edit: OwnerEdit,
): { data: Record<string, unknown> } | { error: string } {
  const name = text(edit.name, 60);
  const bio = String(edit.bio ?? "").trim().slice(0, 300);
  if (!name) return { error: "Nama profil wajib diisi." };
  if (!Array.isArray(edit.links)) return { error: "Daftar tautan tidak terbaca." };
  if (edit.links.length > MAX_OWNER_LINKS) return { error: `Maksimal ${MAX_OWNER_LINKS} tautan.` };

  const previous = new Map<number, OwnerLink>();
  for (const link of (Array.isArray(current.links) ? current.links : []) as OwnerLink[]) {
    if (link && typeof link.id === "number") previous.set(link.id, link);
  }

  const links: OwnerLink[] = [];
  const seen = new Set<number>();
  for (const [index, raw] of (edit.links as Array<Record<string, unknown>>).entries()) {
    const title = text(raw?.title, 80);
    const url = cleanLinkUrl(raw?.url);
    if (!title) return { error: `Judul tautan ke-${index + 1} masih kosong.` };
    if (!url) return { error: `Alamat tautan "${title}" belum benar. Pakai alamat lengkap, misalnya https://…` };

    let id = Number(raw?.id);
    if (!Number.isInteger(id) || id <= 0 || seen.has(id)) id = Math.max(1000, ...seen, ...previous.keys()) + 1;
    seen.add(id);

    const before = previous.get(id);
    const sameUrl = before?.url === url;
    links.push({
      id,
      title,
      url,
      // Keep the original icon and logo while the address is unchanged.
      icon: sameUrl && before ? before.icon : iconForUrl(url),
      color: before?.color ?? "#1d1b0a",
      enabled: raw?.enabled !== false,
      ...(sameUrl && before?.image ? { image: before.image } : {}),
    });
  }

  let theme = current.theme;
  if (edit.theme !== undefined) {
    if (!OWNER_THEMES.some((option) => option.id === edit.theme)) return { error: "Tampilan yang dipilih tidak tersedia." };
    theme = edit.theme;
  }

  return { data: { ...current, name, bio, links, theme } };
}
