import type { PublicProfile } from "@/app/[slug]/PublicProfileClient";
import { nourriProfile } from "./nourri-profile";
import { bossLekkerProfile } from "./bosslekker-profile";
import { sarvenaProfile } from "./sarvena-profile";
import { gutenMorgenProfile } from "./gutenmorgen-profile";
import { kampuangProfile } from "./kampuang-profile";
import { haoProfile } from "./haoshaokao-profile";
import { bakwanProfile } from "./bakwan-profile";

/** Profiles defined in code, used until they have their own database row. */
export const seedProfiles: Record<string, PublicProfile> = {
  nourriactive: nourriProfile,
  bosslekker: bossLekkerProfile,
  sarvenacafe: sarvenaProfile,
  gutenmorgen: gutenMorgenProfile,
  nasikapaukampuang: kampuangProfile,
  haoshaokao: haoProfile,
  bakwansurabaya: bakwanProfile,
};
