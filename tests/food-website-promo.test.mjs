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

test('the duplicate side card is removed while the floating banner remains', async () => {
  const profile = await source('app/[slug]/PublicProfileClient.tsx');
  const css = await source('app/[slug]/PublicProfile.module.css');
  assert.doesNotMatch(profile, /styles\.promo(?:Mark|Brand)?\b/);
  assert.doesNotMatch(css, /\.promoMark|\.promoBrand/);
  assert.match(profile, /profile.promo && <FoodWebsitePromo/);
});

test('clickable action has bounded motion, pauses for targeting and respects reduced motion', async () => {
  const css = await source('app/FoodWebsitePromo.module.css');
  assert.match(css, /animation: promoNudge 2\.2s ease-in-out 2/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.pill:focus-within \.action/);
  assert.match(css, /\.pill:hover \.action \{ animation: none/);
  assert.doesNotMatch(css, /infinite/);
});
