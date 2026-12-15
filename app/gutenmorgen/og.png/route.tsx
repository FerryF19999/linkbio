import { gutenMorgenCard } from "../share-card";

export const dynamic = "force-static";

export function GET() {
  return gutenMorgenCard("Menu & Lokasi Cabang");
}
