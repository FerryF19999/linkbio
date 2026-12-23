import type { Metadata } from "next";

export const cardSize = { width: 1200, height: 630 } as const;

export const shareImages = {
  landing: "/og/link-bio.jpg",
  cekHarga: "/og/cekhargadisini.jpg",
  challenge: "/og/challenge.jpg",
  sarvena: "/og/sarvenacafe.jpg",
  haoshaokao: "/og/haoshaokao-meruya.jpg",
  bakwan: "/og/bakwan-surabaya-denpasar.jpg",
  menu: "/og/sarvenacafe-menu.jpg",
} as const;

type SharePage = {
  title: string;
  description: string;
  socialTitle?: string;
  socialDescription?: string;
  siteName: string;
  image: string;
  imageAlt: string;
};

export function socialMetadata(url: string, page: SharePage): Metadata {
  const { siteName, image, imageAlt } = page;
  const title = page.socialTitle ?? page.title;
  const description = page.socialDescription ?? page.description;
  const card = { url: image, alt: imageAlt, ...cardSize };
  return {
    alternates: { canonical: url },
    openGraph: {
      title, description, url, siteName, locale: "id_ID", type: "website",
      images: [card],
    },
    twitter: {
      card: "summary_large_image", title, description, images: [card],
    },
  };
}
