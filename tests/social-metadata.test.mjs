import assert from "node:assert/strict";
import test from "node:test";
import { shareImages, socialMetadata } from "../lib/social-metadata.ts";

test("new share cards have distinct image URLs, including both Sarvena pages", () => {
  const images = Object.values(shareImages);
  assert.equal(new Set(images).size, 5);
  assert.notEqual(shareImages.sarvena, shareImages.menu);
  for (const image of images) assert.match(image, /^\/og\/[a-z-]+\.jpg$/);
});

test("Open Graph and X use the same page copy, image, dimensions and alternative text", () => {
  const url = "https://linkbio.nemu-ai.com/sarvenacafe/menu";
  const page = {
    title: "Menu Sarvena", siteName: "Sarvena Cafe", description: "Lihat daftar harga.",
    image: shareImages.menu, imageAlt: "Menu makanan dan minuman",
  };
  const { alternates, openGraph, twitter } = socialMetadata(url, page);
  assert.equal(alternates.canonical, url);
  assert.equal(openGraph.url, url);
  assert.equal(openGraph.siteName, page.siteName);
  assert.equal(openGraph.locale, "id_ID");
  assert.equal(openGraph.type, "website");
  assert.equal(twitter.card, "summary_large_image");
  for (const card of [openGraph, twitter]) {
    assert.equal(card.title, page.title);
    assert.equal(card.description, page.description);
    assert.deepEqual(card.images, [{ url: page.image, alt: page.imageAlt, width: 1200, height: 630 }]);
  }
});
