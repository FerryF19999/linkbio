import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { haoProfile as profile } from "../lib/haoshaokao-profile.ts";
import { applyOwnerEdit } from "../lib/owner-profile.ts";
import { trackedProfiles } from "../lib/tracked-profiles.ts";

test("HAO orders use delivery, with independent click IDs and the restaurant's own menu", () => {
  const [goSend, web, menu, map] = profile.links;
  assert.deepEqual(profile.links.slice(0, 3).map(link => link.title), ["Pesan via GoSend", "Pesan via website", "Lihat menu"]);
  assert.equal(goSend.url, "https://shop.nemu-ai.com/toko/hao-shaokao/order?cara=antar");
  assert.equal(web.url, goSend.url);
  assert.equal(new Set(profile.links.map(link => link.id)).size, profile.links.length);
  assert.ok(profile.links.every(link => link.enabled && link.url.startsWith("https://")));
  assert.equal(menu.url, "https://hao-shaokao-menu.netlify.app/");
  assert.equal(map.url, "https://share.google/5r4dRUPpYhvlRrphE");
});

test("HAO keeps restaurant socials, the chef credit and direct WhatsApp chat distinct", () => {
  const [instagram, facebook, chef, chat] = profile.links.slice(4);
  assert.deepEqual([instagram, facebook, chef, chat].map(link => link.icon), ["instagram", "facebook", "chef", "chat"]);
  assert.equal(instagram.url, "https://www.instagram.com/haoshaokao.id/");
  assert.equal(facebook.url, "https://www.facebook.com/1389579890906161");
  assert.equal(chef.url, "https://www.instagram.com/audrey_mci7/");
  assert.match(chef.title, /Chef Audrey.*MasterChef Indonesia S7/);
  assert.equal(chat.id, 706);
  assert.equal(chat.title, "Chat via WhatsApp");
  assert.equal(chat.url, "https://wa.me/6282315885068");
});

test("HAO is tracked and the owner can save without losing the logo, theme or IDs", () => {
  assert.equal(trackedProfiles.filter(p => p.slug === "haoshaokao").length, 1);
  assert.ok(existsSync(new URL("../public" + profile.profileImage, import.meta.url)));
  assert.deepEqual(applyOwnerEdit(profile, profile).data, profile);
});
