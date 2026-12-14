import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('food promotion uses the configured destination with separate link and dismiss controls', async () => {
  const component = await source('app/FoodWebsitePromo.tsx');
  assert.match(component, /href=\{href\}/);
  assert.match(component, /Buat website gratis di NEMU Food/);
  assert.match(component, /aria-label="Tutup promo website gratis NEMU Food"/);
  assert.match(component, /type="button"/);
  assert.match(component, /src="\/favicon.svg"/);
  assert.match(component, /if \(dismissed\) return null/);
});

test('the attribution pairs the caption with the full NEMU Food logo', async () => {
  const component = await source('app/FoodWebsitePromo.tsx');
  assert.match(component, /Untuk restomu, dari[^<]*<Image [^>]*src="\/nemu-food-logo\.png" alt="NEMU Food"/);
  const logo = await readFile(new URL('../public/nemu-food-logo.png', import.meta.url));
  assert.equal(logo.toString('ascii', 1, 4), 'PNG');
});

test('dismissal is scoped to the profile session and safe without browser storage', async () => {
  const component = await source('app/FoodWebsitePromo.tsx');
  assert.match(component, /nemu-food-promo-dismissed:\$\{slug\}/);
  assert.match(component, /sessionStorage.setItem\(sessionKey, "1"\)/);
  assert.match(component, /sessionStorage.getItem\(sessionKey\)/);
  assert.match(component, /catch/);
});

test('only configured profiles display the floating promo, with space below the final content', async () => {
  const profile = await source('app/[slug]/PublicProfileClient.tsx');
  const css = await source('app/[slug]/PublicProfile.module.css');
  const promoCss = await source('app/FoodWebsitePromo.module.css');
  assert.match(profile, /profile.promo && <FoodWebsitePromo/);
  assert.match(profile, /href=\{profile.promo.url\}/);
  assert.match(css, /\[data-food-promo\] \.footer \{ padding-bottom: calc\(150px/);
  assert.match(promoCss, /position: fixed/);
  assert.match(promoCss, /\[data-preview\] \{ position: sticky/);
  assert.match(promoCss, /pointer-events: none/);
  assert.match(promoCss, /pointer-events: auto/);
});

test('Sarvena uses the same bottom-fixed promo as Boss Lekker even on short screens', async () => {
  const css = await source('app/[slug]/PublicProfile.module.css');
  const promo = await source('app/FoodWebsitePromo.module.css');
  assert.match(promo, /\.promo\s*\{[^}]*position:\s*fixed;[^}]*inset:\s*auto 0 0;/);
  assert.doesNotMatch(css, /\[data-profile="sarvenacafe"\][^{]*aside\s*\{[^}]*position:/);
  assert.doesNotMatch(css, /\[data-profile="sarvenacafe"\][^{]*\.footer\s*\{[^}]*padding-(?:block|bottom):/);
});

test('the duplicate side card is removed while the floating banner remains', async () => {
  const profile = await source('app/[slug]/PublicProfileClient.tsx');
  const css = await source('app/[slug]/PublicProfile.module.css');
  assert.doesNotMatch(profile, /styles\.promo(?:Mark|Brand)?\b/);
  assert.doesNotMatch(css, /\.promoMark|\.promoBrand/);
  assert.match(profile, /profile.promo && <FoodWebsitePromo/);
});

test('floating capsule repeats every four seconds and pauses for targeting and reduced motion', async () => {
  const css = await source('app/FoodWebsitePromo.module.css');
  const component = await source('app/FoodWebsitePromo.tsx');
  assert.match(css, /\.pill \{ animation: promoFloat 4s ease-in-out infinite/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.pill:focus-within, \.pill:active/);
  assert.match(css, /\.pill:hover \{ animation-play-state: paused/);
  assert.match(css, /\.promo\[data-motion-paused\] \.pill/);
  assert.match(component, /document.addEventListener\("visibilitychange", syncVisibility\)/);
  assert.match(component, /document.removeEventListener\("visibilitychange", syncVisibility\)/);
});

test('promo uses a single high-contrast branded capsule instead of nested pale pills', async () => {
  const css = await source('app/FoodWebsitePromo.module.css');
  assert.match(css, /\.pill \{[^}]*background: #5d33df/);
  assert.match(css, /\.action \{[^}]*color: #fff;[^}]*background: transparent/);
  assert.match(css, /\.close::before/);
  assert.doesNotMatch(css, /#f5f0ff/);
  const luminance = (hex) => {
    const rgb = hex.match(/../g).map((part) => parseInt(part, 16) / 255)
      .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  assert.ok((1.05 / (luminance('5d33df') + 0.05)) >= 4.5);
});

test('compact promo preserves touch targets without an oversized label or icon', async () => {
  const css = await source('app/FoodWebsitePromo.module.css');
  assert.match(css, /\.pill \{[^}]*padding: 2px/);
  assert.match(css, /\.action \{[^}]*min-height: 44px/);
  assert.match(css, /\.action strong \{ font-size: 13px/);
  assert.match(css, /\.action img \{ width: 18px; height: 18px/);
  assert.match(css, /\.close \{[^}]*width: 44px; height: 44px/);
});

test('narrow promo uses a short label without a redundant arrow', async () => {
  const component = await source('app/FoodWebsitePromo.tsx');
  assert.match(component, /<strong>Website gratis<\/strong>/);
  assert.doesNotMatch(component, /FiArrowUpRight/);
});
