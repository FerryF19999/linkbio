import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { bakwanProfile as profile } from "../lib/bakwan-profile.ts";
import { sarvenaProfile } from "../lib/sarvena-profile.ts";
import { cafeSections } from "../lib/cafe-menu.ts";
import { applyOwnerEdit } from "../lib/owner-profile.ts";
import { trackedProfiles } from "../lib/tracked-profiles.ts";
import { shareImages } from "../lib/social-metadata.ts";

test("Bakwan keeps the standard NEMU masthead and visible share button used by Sarvena", () => {
  const client = readFileSync(new URL("../app/[slug]/PublicProfileClient.tsx", import.meta.url), "utf8");
  const header = client.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
  assert.match(header, /<BrandLockup size="compact" inheritColor \/>/);
  assert.match(header, /"Tersalin" : "Bagikan"/);
  assert.doesNotMatch(header, /bakwan|visually-hidden/i);
});

test("Bakwan uses the red gradient across the profile, not just on the delivery button", () => {
  assert.equal(profile.theme, "bakwan");
  const client = readFileSync(new URL("../app/[slug]/PublicProfileClient.tsx", import.meta.url), "utf8");
  const palette = client.match(/bakwan:\s*\{([^}]+)\}/)?.[1] ?? "";
  assert.match(palette, /bg: "linear-gradient\([^"]*#c41900[^"]*#760016/);
  assert.match(palette, /text: "#fff"/);
  assert.match(palette, /outline: true/);
});

test("Bakwan Surabaya combines the two Instagram profiles with one shared WhatsApp", () => {
  assert.equal(profile.name, "Bakwan Surabaya");
  assert.deepEqual(profile.links.filter(l => l.icon === "instagram").map(l => l.url), [
    "https://www.instagram.com/bakwansurabaya.gatsu/", "https://www.instagram.com/bakwansurabaya.dps/",
  ]);
  assert.deepEqual(profile.links.filter(l => l.icon === "chat").map(l => l.url), ["https://wa.me/6281246535708"]);
  assert.equal(profile.links.find(l => l.icon === "map").url, "https://maps.app.goo.gl/q1JJD3CTYSiLFEEM6?g_st=ic");
  assert.equal(profile.promo.url, sarvenaProfile.promo.url);
});

test("The first three buttons have separate click IDs and open delivery or the Bakwan menu", () => {
  const actions = profile.links.slice(0, 3);
  const label = ({ title, icon }) => [title, icon];
  assert.deepEqual(actions.map(label), sarvenaProfile.links.slice(0, 3).map(label));
  const order = "https://shop.nemu-ai.com/toko/bakwan-surabaya/order?cara=antar";
  assert.deepEqual(actions.map(a => a.url), [order, order, "https://linkbio.nemu-ai.com/bakwansurabaya/menu"]);
  assert.deepEqual(actions.map(a => a.id), [809, 810, 811]);
});

test("WhatsApp follows GoFood Teuku Umar and precedes both Maps links", () => {
  const links = profile.links.filter(l => l.enabled);
  const chat = links.findIndex(l => l.icon === "chat");
  assert.deepEqual(links.slice(chat - 1, chat + 3).map(l => l.id), [805, 801, 806, 812]);
});

test("Only Gatsu Barat and Teuku Umar have locations in the bio and Maps", () => {
  const maps = profile.links.filter(l => l.icon === "map");
  assert.deepEqual(maps.map(l => l.id), [806, 812]);
  assert.equal(new URL(maps[1].url).searchParams.get("query_place_id"), "ChIJ3-V2cM1A0i0RGd-ME8JosXo");
  assert.equal(profile.bio.split("\n").filter(line => line.startsWith("📍 ")).length, 2);
  assert.match(profile.bio, /Senin–Sabtu.*Minggu tutup/);
  assert.match(profile.bio, /Gatsu Barat.*11\.00–21\.00/);
  assert.match(profile.bio, /Teuku Umar.*54X.*09\.00–21\.00/);
});

test("The closed outlet and its former delivery and Maps links stay off the profile", () => {
  assert.doesNotMatch(JSON.stringify(profile), /Hayam[+ ](?:Muruk|Wuruk)|\bRTB\b|yMa2rh9|0xeaaf4aadc45aa461/i);
  assert.ok(profile.links.every(l => l.id !== 804 && l.id !== 813));
});

test("An unnamed NEMU menu group still displays its valid products", () => {
  const products = [{ id: "bowl", name: "Bakwan Campur", price: "38000" }];
  const sections = cafeSections({ data: { websiteAktif: true, menuGroups: [{ name: null, products }] } });
  assert.equal(sections[0].name, "Semua menu");
  assert.equal(sections[0].items[0].price, 38000);
});

test("Order links use the outlet at the destination, not stale Linktree labels", () => {
  const byName = Object.fromEntries(profile.links.map(l => [l.title, l.url]));
  assert.equal(byName["GoFood Teuku Umar"], "https://gofood.link/u/k51Dj");
  assert.equal(byName["GrabFood Gatsu"], "https://r.grab.com/g/2-1-6-C3LWVK31DAEKJE");
  assert.equal(byName["GrabFood Teuku Umar"], "https://r.grab.com/g/2-1-6-CYN2CBMFGXWAJ2");
  assert.ok(profile.links.every(l => l.enabled && !["shp.ee", "tokopedia.link"].includes(new URL(l.url).hostname)));
});

test("Stable click IDs, images and owner editing survive the combined profile", () => {
  assert.equal(trackedProfiles.filter(p => p.slug === "bakwansurabaya").length, 1);
  assert.equal(new Set(profile.links.map(l => l.id)).size, profile.links.length);
  assert.equal(shareImages.bakwan, "/og/bakwan-surabaya-denpasar.jpg");
  for (const path of [profile.profileImage, ...profile.links.map(l => l.image).filter(Boolean)]) {
    assert.ok(existsSync(new URL("../public" + path, import.meta.url)));
  }
  assert.deepEqual(applyOwnerEdit(profile, profile).data, profile);
});
