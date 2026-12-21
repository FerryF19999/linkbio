import { kampuangCard } from "../share-card";
import { kampuangBio } from "@/lib/kampuang-profile";

export const dynamic = "force-static";

export function GET() {
  return kampuangCard("Menu & lokasi 8 cabang", kampuangBio);
}
