import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { gutenMorgenProfile as profile, gutenMorgenUpcoming } from "../lib/gutenmorgen-profile.ts";
import { sarvenaProfile } from "../lib/sarvena-profile.ts";
import { applyOwnerEdit } from "../lib/owner-profile.ts";
import { trackedProfiles } from "../lib/tracked-profiles.ts";

test("Guten Morgen shows Sarvena's three actions in order without destinations or click IDs", () => {
  assert.deepEqual(gutenMorgenUpcoming, sarvenaProfile.links.slice(0, 3).map(({ title, icon }) => ({ title, icon })));
  for (const action of gutenMorgenUpcoming) {
    assert.ok(!profile.links.some((link) => link.title === action.title));
  }
});

test("Guten Morgen has a distinct menu for each branch and keeps the original Maps and shop links", () => {
  const links = profile.links.filter((link) => link.enabled);
  assert.equal(links.length, 12);
  assert.equal(new Set(links.map(({ id }) => id)).size, links.length);
  assert.equal(new Set(links.map(({ url }) => url)).size, links.length);
  assert.deepEqual(links.slice(0, 7).map(({ title }) => title), [
    "Menu Tomang", "Menu Senayan City", "Menu Setiabudi One", "Menu IDD", "Menu Backyard Padel", "Menu Athletiqs Airdome", "Menu CP2",
  ]);
  for (const { url, icon } of links.slice(0, 7)) {
    assert.equal(icon, "menu");
    assert.match(url, /^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view\?usp=drive_link$/);
  }
  assert.deepEqual(links.slice(7).map(({ url }) => url), [
    "https://www.tokopedia.com/gutenmorgen", "https://maps.app.goo.gl/nVpDNXrUi47ybKDPA",
    "https://maps.app.goo.gl/b5BuhZsYASZkHzh96", "https://maps.app.goo.gl/hVkcgoCsXHZj4pmW9",
    "https://www.instagram.com/gutenmorgencoffeelab/",
  ]);
});

test("Guten Morgen is tracked and its assets, promo and menu icons survive a dashboard save", () => {
  assert.equal(trackedProfiles.filter(({ slug }) => slug === "gutenmorgen").length, 1);
  assert.ok(existsSync(new URL("../public" + profile.profileImage, import.meta.url)));
  assert.ok(existsSync(new URL("../public/gutenmorgen/logo.jpg", import.meta.url)));
  assert.equal(profile.promo.url, "https://seller.nemu-ai.com/register?type=restaurant");
  assert.deepEqual(applyOwnerEdit(profile, profile).data, profile);
});
