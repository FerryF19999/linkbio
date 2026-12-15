import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { gutenMorgenProfile as profile, groupGutenMorgenLinks } from "../lib/gutenmorgen-profile.ts";
import { sarvenaProfile } from "../lib/sarvena-profile.ts";
import { applyOwnerEdit } from "../lib/owner-profile.ts";
import { trackedProfiles } from "../lib/tracked-profiles.ts";

test("Guten Morgen's three tracked actions open Tomang delivery or its live menu", () => {
  const actions = profile.links.slice(0, 3);
  const labels = ({ title, icon }) => ({ title, icon });
  assert.deepEqual(actions.map(labels), sarvenaProfile.links.slice(0, 3).map(labels));
  const delivery = "https://shop.nemu-ai.com/toko/guten-morgen-tomang/order?cara=antar";
  assert.deepEqual(actions.map(({ url }) => url), [delivery, delivery, "https://linkbio.nemu-ai.com/gutenmorgen/menu"]);
  assert.ok(actions.every(({ enabled }) => enabled));
  assert.equal(new Set(profile.links.map(({ id }) => id)).size, 15);
});

test("Tomang actions and PDF menus stay distinct even when reordered or hidden", () => {
  const groups = groupGutenMorgenLinks(profile.links);
  assert.deepEqual(groups.map(({ title }) => title), ["Cabang Tomang", "Menu per cabang", ""]);
  assert.deepEqual(groups[0].links.map(({ id }) => id), [513, 514, 515]);
  assert.deepEqual(groups[1].links.map(({ id }) => id), [501, 502, 503, 504, 505, 506, 507]);
  const reordered = [profile.links[3], profile.links[1], profile.links[4]];
  assert.deepEqual(groupGutenMorgenLinks(reordered).flatMap(({ links }) => links), reordered);
  assert.deepEqual(groupGutenMorgenLinks([]), []);
});

test("Guten Morgen has a distinct menu for each branch and keeps the original Maps and shop links", () => {
  const links = profile.links.slice(3).filter((link) => link.enabled);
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
