import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { cardSize, shareImages } from "@/lib/social-metadata";
import { landingCard, challengeCard, priceCard, sarvenaCard, haoCard, bakwanCard, menuCard } from "../cards";

const templates = {
  [shareImages.landing]: landingCard,
  [shareImages.challenge]: challengeCard,
  [shareImages.cekHarga]: priceCard,
  [shareImages.sarvena]: sarvenaCard,
  [shareImages.haoshaokao]: haoCard,
  [shareImages.bakwan]: bakwanCard,
  "/og/bakwan-surabaya.jpg": bakwanCard, // Keep previously shared previews working.
  [shareImages.menu]: menuCard,
};

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(templates).map((path) => ({ file: path.split("/").at(-1)! }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const template = templates[`/og/${file}` as keyof typeof templates];
  if (!template) return new Response(null, { status: 404 });

  const fonts = join(process.cwd(), "node_modules/@fontsource");
  const [card, regular, bold, serif] = await Promise.all([
    template(),
    readFile(join(fonts, "geist/files/geist-latin-400-normal.woff")),
    readFile(join(fonts, "geist/files/geist-latin-800-normal.woff")),
    readFile(join(fonts, "dm-serif-display/files/dm-serif-display-latin-400-normal.woff")),
  ]);
  const png = new ImageResponse(card, {
    ...cardSize,
    fonts: [
      { name: "Geist", data: regular, weight: 400 },
      { name: "Geist", data: bold, weight: 800 },
      { name: "DM Serif Display", data: serif, weight: 400 },
    ],
  });
  // Keep photo-heavy previews small and serve the final file without a runtime render.
  const jpeg = await sharp(await png.arrayBuffer()).jpeg({ quality: 90, chromaSubsampling: "4:4:4" }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
