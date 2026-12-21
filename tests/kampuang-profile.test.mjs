import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { kampuangProfile as profile, groupKampuangLinks } from "../lib/kampuang-profile.ts";
import { applyOwnerEdit } from "../lib/owner-profile.ts";
import { trackedProfiles } from "../lib/tracked-profiles.ts";

test("Kampuang uses its own site for delivery and a dedicated live menu", () => {
  const [goSend, web, menu] = profile.links;
  assert.equal(goSend.url, "https://www.kapaukampuang.id/order?cara=antar");
  assert.equal(web.url, goSend.url);
  assert.notEqual(goSend.id, web.id);
  assert.equal(menu.url, "https://linkbio.nemu-ai.com/nasikapaukampuang/menu");
  assert.equal(new Set(profile.links.map(link => link.id)).size, 23);
  assert.ok(profile.links.every(link => link.enabled && link.url.startsWith("https://")));
  assert.ok(existsSync(new URL("../public" + profile.profileImage, import.meta.url)));
  assert.ok(trackedProfiles.find(p => p.slug === "nasikapaukampuang"));
  assert.deepEqual(applyOwnerEdit(profile, profile).data, profile);
});

test("each of the eight outlets has its own Maps and WhatsApp action", () => {
  const groups = groupKampuangLinks(profile.links).filter(g => g.area);
  assert.equal(groups.length, 8);
  for (const { title, links } of groups) {
    assert.deepEqual(links.map(l => l.title), ["Lokasi " + title, "WhatsApp " + title]);
    assert.match(links[0].url, /^https:\/\/(maps\.app\.goo\.gl|www\.google\.com\/maps)\//);
    assert.match(links[1].url, /^https:\/\/wa.me\/62\d+$/);
  }
  assert.equal(groups.find(g => g.title === "Sawangan").links[1].url, "https://wa.me/6281260003919");
  assert.equal(groups.find(g => g.title === "Gading Serpong").links[1].url, "https://wa.me/6287823644310");
  assert.equal(new Set(groups.flatMap(g => g.links.map(l => l.url))).size, 16);
});

test("reordered, hidden and renamed actions do not get paired with a different outlet", () => {
  const [sunter, chat, balikpapan] = profile.links.slice(3);
  const reordered = [balikpapan, chat, { ...sunter, title: "Alamat baru" }];
  const groups = groupKampuangLinks(reordered);
  assert.deepEqual(groups.map(g => g.title), ["Balikpapan", "Sunter", ""]);
  assert.deepEqual(groups.flatMap(g => g.links), reordered);
});
