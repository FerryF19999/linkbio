import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { kampuangProfile as profile, kampuangSections } from "../lib/kampuang-profile.ts";
import { applyOwnerEdit } from "../lib/owner-profile.ts";
import { trackedProfiles } from "../lib/tracked-profiles.ts";

test("Kampuang uses its own site for delivery and a dedicated live menu", () => {
  assert.equal(profile.bio, "THE BEST NASI KAPAU IN TOWN!");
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

test("Kampuang lists separate full-width Maps and WhatsApp links for all eight outlets", () => {
  const branches = ["Sunter", "Balikpapan", "Semarang", "Bandung", "Sawangan", "Alam Sutera", "Gading Serpong", "Cikajang"];
  const actions = profile.links.slice(3, 19);
  for (const [index, branch] of branches.entries()) {
    const [map, chat] = actions.slice(index * 2);
    assert.deepEqual([map.id, map.title, map.icon], [610 + 2 * index, "Lokasi " + branch, "map"]);
    assert.deepEqual([chat.id, chat.title, chat.icon], [611 + 2 * index, "WhatsApp " + branch, "chat"]);
    assert.match(map.url, /^https:\/\/(maps\.app\.goo\.gl|www\.google\.com\/maps)\//);
    assert.match(chat.url, /^https:\/\/wa.me\/62\d+$/);
  }
  assert.equal(actions.find(l => l.title === "WhatsApp Sawangan").url, "https://wa.me/6281260003919");
  assert.equal(actions.find(l => l.title === "WhatsApp Gading Serpong").url, "https://wa.me/6287823644310");
  assert.equal(new Set(actions.map(l => l.url)).size, 16);
  const client = readFileSync(new URL("../app/[slug]/PublicProfileClient.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(client, /groupKampuangLinks|styles\.branch/);
  assert.match(client, /className=\{styles\.row\}[\s\S]*?trackClick\(link, "link"\)/);
});

test("owner edits keep individual outlet actions independent", () => {
  const [sunter, chat, balikpapan] = profile.links.slice(3);
  const links = [balikpapan, { ...chat, enabled: false }, { ...sunter, title: "Alamat baru" }];
  const saved = applyOwnerEdit(profile, { ...profile, links }).data.links;
  assert.deepEqual(saved.filter(link => link.enabled), [links[0], links[2]]);
  assert.deepEqual(saved[1], links[1]);
});

test("Maps and WhatsApp get separate sections in the same outlet order without changing IDs", () => {
  const links = profile.links.slice(0, -2);
  const groups = kampuangSections(links);
  assert.deepEqual(groups.map(g => [g.title, g.links.length]), [["", 3], ["Google Maps", 8], ["WhatsApp", 8], ["", 2]]);
  assert.deepEqual(groups[0].links, links.slice(0, 3));
  assert.deepEqual(groups[3].links, links.slice(-2));
  for (const [index, map] of groups[1].links.entries()) {
    assert.equal(map, links[3 + index * 2]);
    assert.equal(groups[2].links[index], links[4 + index * 2]);
  }
  const chats = groups[2].links.slice().reverse();
  assert.deepEqual(kampuangSections(chats), [{ title: "WhatsApp", links: chats }]);
  const custom = [{ id: 999, kind: "collection", title: "Kontak" }, ...links];
  assert.deepEqual(kampuangSections(custom), [{ title: "", links: custom }]);
});
