import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { nourriProfile } from "@/lib/nourri-profile";
import { bossLekkerProfile } from "@/lib/bosslekker-profile";
import { sarvenaProfile } from "@/lib/sarvena-profile";
import { gutenMorgenProfile } from "@/lib/gutenmorgen-profile";
import type { Metadata } from "next";
import PublicProfileClient, {
  type PublicProfile,
} from "./PublicProfileClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const page = profilePageFor(cleanSlug((await params).slug));
  const { title, description, image } = page;
  const canonical = `/${page.slug}`;

  return {
    title: {
      absolute: title,
    },
    description,
    keywords: page.keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: page.siteName,
      locale: "id_ID",
      type: "website",
      images: [
        {
          url: image,
          width: page.imageSize ?? 1200,
          height: page.imageSize ?? 630,
          alt: page.imageAlt,
        },
      ],
    },
    twitter: {
      card: page.imageSize ? "summary" : "summary_large_image",
      title,
      description,
      images: [{ url: image, alt: page.imageAlt }],
    },
    icons: page.icon ? { icon: [page.icon], shortcut: page.icon.url } : undefined,
    robots: {
      index: true,
      follow: true,
    },
  };
}

const fallbackProfile: PublicProfile = {
  theme: "classic",
  name: "nemu.ai",
  bio: "Marketplace generasi baru buatan Indonesia 🇮🇩, lebih personal, aman, dan mudah dengan bantuan AI.",
  profileImage: "/favicon.svg",
  links: [
    {
      id: 1,
      title: "Daftar Official Seller NEMU AI",
      url: "https://seller.nemu-ai.com/register",
      icon: "external",
      color: "#704bfd",
      enabled: true,
      image: "/favicon.svg",
    },
    {
      id: 14,
      title: "Daftar Resto di NEMU Makan",
      url: "https://onboarding.nemu-ai.com/",
      icon: "external",
      color: "#704bfd",
      enabled: true,
      image: "/favicon.svg",
    },
    {
      id: 2,
      title: "Download Nemu AI di Play Store",
      url: "https://play.google.com/store/apps/details?id=com.nemump.nemumobile&pcampaignid=web_share",
      icon: "external",
      color: "#704bfd",
      enabled: true,
      image: "/nemu-app-icon.webp",
    },
    {
      id: 12,
      title: "Download NEMU AI di App Store",
      url: "https://apps.apple.com/id/app/nemu-ai-marketplace/id6789514376",
      icon: "appstore",
      color: "#704bfd",
      enabled: true,
      image: "/nemu-app-icon.webp",
    },
    {
      id: 3,
      title: "Belanja di Marketplace NEMU AI",
      url: "https://shop.nemu-ai.com/",
      icon: "website",
      color: "#704bfd",
      enabled: true,
      image: "/favicon.svg",
    },
    {
      id: 15,
      title: "Kalkulator Biaya NEMU vs Marketplace Lain",
      url: "https://shop.nemu-ai.com/bandingkan-harga",
      icon: "website",
      color: "#704bfd",
      enabled: true,
      image: "/favicon.svg",
    },
    {
      id: 9,
      title: "Snap List Sell",
      url: "https://cekhargadisini.com/",
      icon: "website",
      color: "#704bfd",
      enabled: true,
      image: "/favicon.svg",
      featured: true,
    },
    {
      id: 13,
      title: "Daftar NEMU 1 Juta Views Challenge",
      url: "https://linkbio.nemu-ai.com/challenge",
      icon: "external",
      color: "#704bfd",
      enabled: true,
      image: "/favicon.svg",
      featured: true,
      badge: "Challenge",
    },
    {
      id: 4,
      title: "Apply UGC Creator — Paid Collaboration",
      url: "mailto:info@nemu-ai.com?subject=Apply%20UGC%20Creator%20NEMU%20AI%20-%20Paid%20Collaboration&body=Halo%20Tim%20NEMU%20AI%2C%0A%0ASaya%20ingin%20mendaftar%20sebagai%20UGC%20Creator%20NEMU%20AI.%0A%0ANama%3A%0ANomor%20WhatsApp%3A%0ALink%20Instagram%2FTikTok%3A%0ALink%20portofolio%2Fsample%20video%3A%0A%0ATerima%20kasih.",
      icon: "email",
      color: "#704bfd",
      enabled: true,
    },
    {
      id: 5,
      title: "Instagram @nemuaiofficial",
      url: "https://www.instagram.com/nemuaiofficial?igsh=MXY4ZWdyMXFxbTRsYQ==",
      icon: "instagram",
      color: "#e1306c",
      enabled: true,
    },
    {
      id: 6,
      title: "Threads @nemumarketplace",
      url: "https://www.threads.com/@nemumarketplace",
      icon: "threads",
      color: "#111111",
      enabled: true,
    },
    {
      id: 10,
      title: "X @NEMU__AI",
      url: "https://x.com/NEMU__AI",
      icon: "x",
      color: "#111111",
      enabled: true,
    },
    {
      id: 11,
      title: "YouTube @NEMU_AI",
      url: "https://www.youtube.com/@NEMU_AI",
      icon: "youtube",
      color: "#ff0033",
      enabled: true,
    },
    {
      id: 7,
      title: "TikTok @nemu_ai_",
      url: "https://www.tiktok.com/@nemu_ai_",
      icon: "tiktok",
      color: "#111111",
      enabled: true,
    },
    {
      id: 8,
      title: "LinkedIn Nemu AI",
      url: "https://www.linkedin.com/company/nemu-ai/",
      icon: "linkedin",
      color: "#0a66c2",
      enabled: true,
    },
  ],
  products: [],
};

const cekHargaFallbackProfile: PublicProfile = {
  theme: "classic",
  name: "cekhargadisini",
  bio: "Foto barangnya, AI yang cek harganya. Estimasi harga pasar Indonesia dalam hitungan detik, gratis.",
  profileImage: "/cekhargadisini-logo.svg",
  links: [
    {
      id: 101,
      title: "Cek Harga Barang Sekarang",
      url: "https://cekhargadisini.com/",
      icon: "website",
      color: "#704bfd",
      enabled: true,
      image: "/cekhargadisini-logo.svg",
      featured: true,
    },
    {
      id: 102,
      title: "Lainnya dari NEMU AI",
      url: "",
      icon: "external",
      color: "#704bfd",
      enabled: true,
      kind: "collection",
    },
    {
      id: 103,
      title: "Lihat Lebih Banyak di NEMU",
      url: "https://shop.nemu-ai.com/products?utm_source=cekhargadisini&utm_medium=referral&utm_campaign=spill_section",
      icon: "website",
      color: "#704bfd",
      enabled: true,
      image: "/favicon.svg",
    },
    {
      id: 104,
      title: "Download NEMU AI di Google Play",
      url: "https://play.google.com/store/apps/details?id=com.nemump.nemumobile&pcampaignid=web_share",
      icon: "external",
      color: "#704bfd",
      enabled: true,
      image: "/nemu-app-icon.webp",
    },
    {
      id: 111,
      title: "Download NEMU AI di App Store",
      url: "https://apps.apple.com/id/app/nemu-ai-marketplace/id6789514376",
      icon: "appstore",
      color: "#704bfd",
      enabled: true,
      image: "/nemu-app-icon.webp",
    },
    {
      id: 105,
      title: "NEMU AI Link Bio",
      url: "https://linkbio.nemu-ai.com/nemu-ai",
      icon: "external",
      color: "#704bfd",
      enabled: true,
      image: "/favicon.svg",
    },
    {
      id: 106,
      title: "Ikuti Cek Harga di Sini",
      url: "",
      icon: "external",
      color: "#704bfd",
      enabled: true,
      kind: "collection",
    },
    {
      id: 107,
      title: "Instagram @cekhargadisinicom",
      url: "https://www.instagram.com/cekhargadisinicom/",
      icon: "instagram",
      color: "#e1306c",
      enabled: true,
    },
    {
      id: 108,
      title: "TikTok @cekhargadisinicom",
      url: "https://www.tiktok.com/@cekhargadisinicom?lang=en",
      icon: "tiktok",
      color: "#111111",
      enabled: true,
    },
    {
      id: 109,
      title: "Threads @cekhargadisinicom",
      url: "https://www.threads.com/@cekhargadisinicom?hl=en",
      icon: "threads",
      color: "#111111",
      enabled: true,
    },
    {
      id: 110,
      title: "X @cekhargadisini_",
      url: "https://x.com/cekhargadisini_",
      icon: "x",
      color: "#111111",
      enabled: true,
    },
  ],
  products: [],
};

const profilePages = [
  {
    slug: "nemu-ai",
    profile: fallbackProfile,
    siteName: "NEMU AI",
    title: "NEMU AI | Marketplace Indonesia",
    description: "Temukan marketplace NEMU AI, daftar Official Seller, download aplikasi, dan ikuti Instagram, Threads, X, TikTok, YouTube, serta LinkedIn resmi.",
    keywords: ["NEMU AI", "marketplace Indonesia", "official seller", "aplikasi NEMU AI", "belanja online Indonesia"],
    image: "/og-nemu-ai.png",
    imageAlt: "NEMU AI Marketplace Generasi Baru Indonesia",
  },
  {
    slug: "cekhargadisini",
    profile: cekHargaFallbackProfile,
    siteName: "Cek Harga di Sini",
    title: "Cek Harga Barang Pakai AI | Cek Harga di Sini",
    description: "Upload foto barangmu—mobil, motor, gadget, elektronik, dan lainnya. AI kasih estimasi harga pasar Indonesia dalam hitungan detik. Gratis.",
    keywords: ["cek harga barang", "estimasi harga pasar", "AI cek harga", "harga pasar Indonesia", "NEMU AI"],
    image: "/og-nemu-ai.png",
    imageAlt: "Cek Harga Barang Pakai AI untuk Pasar Indonesia",
    icon: { url: "/cekhargadisini-logo.svg", sizes: "any", type: "image/svg+xml" },
  },
  {
    slug: "nourriactive",
    profile: nourriProfile,
    siteName: "Nourri",
    title: "Nourri | Nutrition & Active",
    description: "Unduh Nourri untuk mencatat makanan dan olahraga. Temukan Nourri Active, Nourri Nutrition, dan akun media sosial resminya.",
    keywords: ["Nourri", "Nourri Active", "Nourri Nutrition"],
    image: "/og-nourri.webp",
    imageAlt: "Dua pelari di lintasan atletik untuk Nourri Active",
    icon: { url: "/nourri-icon.png", type: "image/png" },
  },
  {
    slug: "bosslekker",
    profile: bossLekkerProfile,
    siteName: "Boss Lekker",
    title: "Boss Lekker Surabaya | Pesan Lekker Premium",
    description: "Pesan Boss Lekker lewat website order, GoFood, GrabFood, ShopeeFood, atau WhatsApp. Cabang Mulyosari dan Unesa Citraland, buka setiap hari 16.00–22.30.",
    keywords: ["Boss Lekker", "lekker Surabaya", "lekker Mulyosari", "lekker Unesa"],
    image: "/bosslekker/og.jpg",
    imageAlt: "Logo Boss Lekker",
    icon: { url: "/bosslekker/avatar.webp", type: "image/webp" },
  },
  {
    slug: "sarvenacafe",
    profile: sarvenaProfile,
    siteName: "Sarvena Cafe",
    title: "Sarvena Cafe Pekanbaru | Menu, Pesan & Lokasi",
    description: "Lihat menu, pesan online, atau buka petunjuk arah ke Sarvena Cafe di Jl. Arifin Ahmad No. 6 & 7, Pekanbaru.",
    keywords: ["Sarvena Cafe", "menu Sarvena", "kafe Pekanbaru", "Arifin Ahmad"],
    image: "/sarvenacafe/logo.jpg",
    imageSize: 512,
    imageAlt: "Logo Sarvena Cafe",
    icon: { url: "/sarvenacafe/logo.jpg", type: "image/jpeg" },
  },
  {
    slug: "gutenmorgen",
    profile: gutenMorgenProfile,
    siteName: "Guten Mørgen Coffee Lab & Shop",
    title: "Guten Mørgen Coffee Lab & Shop | Menu & Lokasi",
    description: "Mau ngopi di mana? Cek menu 7 cabang Guten Mørgen dan buka petunjuk arah ke Tomang, Senayan City, atau Setiabudi One di Google Maps.",
    keywords: ["Guten Morgen", "Guten Mørgen", "Coffee Lab & Shop", "menu Guten Morgen", "kopi Jakarta"],
    image: "/gutenmorgen/og.png",
    imageAlt: "Guten Mørgen Coffee Lab & Shop | Menu dan lokasi cabang",
    icon: { url: "/gutenmorgen/logo.jpg", type: "image/jpeg" },
  },
];

function profilePageFor(slug: string) {
  return profilePages.find((page) => page.slug === slug) ?? profilePages[0];
}

function cleanSlug(value: unknown) {
  return String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 96);
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = cleanSlug((await params).slug) || "nemu-ai";
  const routeFallback = profilePageFor(slug).profile;
  let profile = routeFallback;

  try {
    const db = createSupabaseAdminClient();
    const { data, error } = await db
      .from("profiles")
      .select("data")
      .eq("public_id", slug)
      .maybeSingle();

    if (error) throw error;
    if (data?.data && typeof data.data === "object") {
      const stored = data.data as Partial<PublicProfile>;
      profile = {
        theme: stored.theme || routeFallback.theme,
        links: Array.isArray(stored.links) ? stored.links : [],
        name: stored.name || slug,
        bio: stored.bio || "",
        profileImage: stored.profileImage,
        products: Array.isArray(stored.products) ? stored.products : [],
        emailCapture: Boolean(stored.emailCapture),
        promo: routeFallback.promo,
      };
    }
  } catch {
    // Keep the public page available if the database is temporarily unavailable.
  }

  return <PublicProfileClient initialProfile={profile} slug={slug} />;
}
