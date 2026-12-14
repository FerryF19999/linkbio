import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { applyOwnerEdit } from "../lib/owner-profile.ts";
import { sarvenaProfile } from "../lib/sarvena-profile.ts";
import { sarvenaSections } from "../lib/sarvena-menu.ts";
import { trackedProfiles } from "../lib/tracked-profiles.ts";

test("Sarvena keeps separate click targets for delivery, storefront, menu, Maps and socials", () => {
  const links = sarvenaProfile.links.filter((link) => link.enabled);
  assert.deepEqual(links.map((link) => link.icon), ["delivery", "website", "menu", "map", "instagram", "tiktok", "chat", "chat"]);
  assert.equal(new Set(links.map((link) => link.id)).size, links.length);
  const store = "https://shop.nemu-ai.com/toko/sarvena-cafe/";
  assert.deepEqual(links.slice(0, 6).map((link) => link.url), [
    store + "order?cara=antar", store + "order?cara=antar", "https://linkbio.nemu-ai.com/sarvenacafe/menu",
    "https://maps.app.goo.gl/387VGbREvosiVpe68?g_st=aw",
    "https://www.instagram.com/sarvenacafe/",
    "https://www.tiktok.com/@sarvenacoffeee",
  ]);
  assert.ok(existsSync(new URL("../public" + sarvenaProfile.profileImage, import.meta.url)));
  assert.equal(trackedProfiles.filter(({ slug }) => slug === "sarvenacafe").length, 1);
});

test("Sarvena ends with two independently tracked table reservation chats", () => {
  const chats = sarvenaProfile.links.slice(-2);
  assert.deepEqual(chats.map(({ title }) => title), ["Reservasi meja · Admin 1", "Reservasi meja · Admin 2"]);
  const numbers = ["6288277089424", "6285252858886"];
  chats.forEach(({ url, enabled }, index) => {
    const target = new URL(url);
    assert.ok(enabled);
    assert.equal(target.origin + target.pathname, "https://wa.me/" + numbers[index]);
    assert.match(target.searchParams.get("text"), /reservasi meja.*\n\nNama:\nTanggal:\nJam \(WIB\):\nJumlah orang:/);
  });
});

test("Sarvena's theme, logo and links survive a save by the owner", () => {
  const result = applyOwnerEdit(sarvenaProfile, { ...sarvenaProfile, bio: "Pekanbaru" });
  assert.deepEqual(result.data, { ...sarvenaProfile, bio: "Pekanbaru" });
});

test("Sarvena menu keeps live prices, availability and illustration labels from the store", () => {
  const product = {
    id: "pizza", name: "Pizza", price: "73000.00", description: "Foto ilustrasi.",
    promoActive: true, promoPrice: "62500", habisHariIni: false,
  };
  const products = [
    product,
    { ...product, id: "pizza2", promoActive: false, habisHariIni: true },
    { ...product, id: "invalid", promoActive: false, price: "" },
  ];
  const groups = sarvenaSections({ data: { websiteAktif: true, menuGroups: [{ name: "Makanan", products }] } });
  assert.equal(groups[0].name, "Makanan");
  assert.deepEqual(groups[0].items.map(({ price, soldOut }) => [price, soldOut]), [[62500, false], [73000, true]]);
  assert.equal(groups[0].items[0].description, "Foto ilustrasi.");
  assert.deepEqual(sarvenaSections({ data: { websiteAktif: false, menuGroups: groups } }), []);
  assert.deepEqual(sarvenaSections({}), []);
});
