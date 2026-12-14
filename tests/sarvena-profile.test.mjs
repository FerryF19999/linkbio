import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { applyOwnerEdit } from "../lib/owner-profile.ts";
import { sarvenaProfile } from "../lib/sarvena-profile.ts";
import { trackedProfiles } from "../lib/tracked-profiles.ts";

test("Sarvena keeps separate click targets for delivery, storefront, menu, Maps and socials", () => {
  const links = sarvenaProfile.links.filter((link) => link.enabled);
  assert.deepEqual(links.map((link) => link.icon), ["delivery", "website", "menu", "map", "instagram", "tiktok"]);
  assert.equal(new Set(links.map((link) => link.id)).size, links.length);
  const store = "https://shop.nemu-ai.com/toko/sarvena-cafe/";
  assert.deepEqual(links.map((link) => link.url), [
    store + "order", store, store + "order",
    "https://maps.app.goo.gl/387VGbREvosiVpe68?g_st=aw",
    "https://www.instagram.com/sarvenacafe/",
    "https://www.tiktok.com/@sarvenacoffeee",
  ]);
  assert.ok(existsSync(new URL("../public" + sarvenaProfile.profileImage, import.meta.url)));
  assert.equal(trackedProfiles.filter(({ slug }) => slug === "sarvenacafe").length, 1);
});

test("Sarvena's theme, logo and links survive a save by the owner", () => {
  const result = applyOwnerEdit(sarvenaProfile, { ...sarvenaProfile, bio: "Pekanbaru" });
  assert.deepEqual(result.data, { ...sarvenaProfile, bio: "Pekanbaru" });
});
