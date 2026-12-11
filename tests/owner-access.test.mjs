import assert from "node:assert/strict";
import { test } from "node:test";
import { applyOwnerEdit, cleanLinkUrl, iconForUrl } from "../lib/owner-profile.ts";
import { parseProfileOwners } from "../lib/profile-owners.ts";

test("owner list maps each email to one profile", () => {
  const owners = parseProfileOwners(" bosslekker = Boss@Example.com ,bad slug=x@y.z, nourri=boss@example.com,empty=");
  assert.equal(owners.get("boss@example.com"), "bosslekker");
  assert.equal(owners.size, 1);
  assert.equal(parseProfileOwners(undefined).size, 0);
});

test("only web, mail and phone links are accepted", () => {
  assert.equal(cleanLinkUrl("javascript:alert(1)"), "");
  assert.equal(cleanLinkUrl("data:text/html,hi"), "");
  assert.equal(cleanLinkUrl("shop.nemu-ai.com/toko/x"), "https://shop.nemu-ai.com/toko/x");
  assert.equal(cleanLinkUrl("tel:+628123"), "tel:+628123");
  assert.equal(iconForUrl("https://wa.me/123"), "chat");
});

const current = {
  theme: "lekker",
  profileImage: "/bosslekker/avatar.webp",
  name: "old",
  links: [{ id: 304, title: "GoFood", url: "https://gofood.link/a/x", icon: "external", image: "/bosslekker/gofood.webp", color: "#1d1b0a", enabled: true }],
};

test("owner edit changes name, bio, links and an allowed theme, keeping logos", () => {
  const result = applyOwnerEdit(current, {
    name: "  Boss   Lekker ",
    bio: "Baru",
    theme: "midnight",
    profileImage: "/evil.png",
    links: [
      { id: 304, title: "GoFood Unesa", url: "https://gofood.link/a/x", enabled: false },
      { title: "WhatsApp", url: "wa.me/62812" },
    ],
  });
  assert.ok("data" in result);
  assert.equal(result.data.theme, "midnight");
  assert.equal(result.data.profileImage, "/bosslekker/avatar.webp");
  assert.equal(result.data.name, "Boss Lekker");
  const [gofood, whatsapp] = result.data.links;
  assert.equal(gofood.image, "/bosslekker/gofood.webp");
  assert.equal(gofood.enabled, false);
  assert.equal(whatsapp.icon, "chat");
  assert.ok(whatsapp.id > 304);
});

test("owner edit rejects unsafe or empty links", () => {
  assert.ok("error" in applyOwnerEdit(current, { name: "x", links: [{ title: "Bad", url: "javascript:alert(1)" }] }));
  assert.ok("error" in applyOwnerEdit(current, { name: "x", links: [{ title: "", url: "https://a.b" }] }));
  assert.ok("error" in applyOwnerEdit(current, { name: "", links: [] }));
  assert.ok("error" in applyOwnerEdit(current, { name: "x", links: [], theme: "javascript" }));
  const kept = applyOwnerEdit(current, { name: "x", links: [] });
  assert.ok("data" in kept && kept.data.theme === "lekker");
});
