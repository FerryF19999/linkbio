import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('the product preview exposes native radio themes and real profile destinations', async () => {
  const hero = await source('app/HeroShowcase.tsx');
  assert.match(hero, /type="radio"/);
  assert.match(hero, /checked=\{theme === item.id\}/);
  assert.match(hero, /data-theme=\{theme\}/);
  assert.match(hero, /href="\/nemu-ai"/);
  assert.match(hero, /https:\/\/www.threads.com\/@nemumarketplace/);
});

test('QR example points to the canonical public NEMU profile', async () => {
  const features = await source('app/ThemePreview.tsx');
  assert.match(features, /QRCode value="https:\/\/linkbio.nemu-ai.com\/nemu-ai"/);
  assert.match(features, /Buka profil NEMU AI/);
});

test('all existing featured public profiles stay discoverable', async () => {
  const profiles = await source('app/ProfileShowcase.tsx');
  for (const slug of ['nemu-ai', 'cekhargadisini', 'nourriactive']) {
    assert.ok(profiles.includes('href: "/' + slug + '"'));
  }
});

test('landing keeps focus navigation and reduced-motion treatment', async () => {
  const header = await source('app/LandingHeader.tsx');
  const css = await source('app/landing.module.css');
  const heroCss = await source('app/HeroShowcase.module.css');
  assert.match(header, /href="#main-content"/);
  assert.match(header, /aria-expanded=\{menuOpen\}/);
  assert.match(header, /event.key === "Escape"/);
  assert.match(css, /focus-visible/);
  assert.match(heroCss, /prefers-reduced-motion: reduce/);
});
