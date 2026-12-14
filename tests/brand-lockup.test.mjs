import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('brand uses the official symbol, NEMU wordmark and separated Link Bio descriptor', async () => {
  const component = await readFile(new URL('../app/BrandLockup.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../app/BrandLockup.module.css', import.meta.url), 'utf8');
  assert.match(component, /src="\/favicon.svg"/);
  assert.match(component, /<NemuWordmark /);
  assert.doesNotMatch(component, /mascot|foodWordmark|>NEMU<\/strong>/i);
  assert.match(component, />Link Bio<\/span>/);
  assert.match(css, /border-left: 1px solid/);
  assert.doesNotMatch(css, /display: none/);
});

test('primary brand placements share one lockup implementation', async () => {
  for (const file of [
    'app/LandingHeader.tsx', 'app/page.tsx', 'app/ProfileShowcase.tsx',
    'app/app/ClientDashboard.tsx', 'app/app/OwnerDashboard.tsx', 'app/[slug]/PublicProfileClient.tsx',
    'app/login/page.tsx', 'app/login/forgot/page.tsx', 'app/login/reset/page.tsx', 'app/challenge/page.tsx',
  ]) {
    const source = await readFile(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(source, /<BrandLockup/, file);
  }
});

test('all public profiles use the same accessible NEMU lettering in their theme color', async () => {
  const profile = await readFile(new URL('../app/[slug]/PublicProfileClient.tsx', import.meta.url), 'utf8');
  const wordmark = await readFile(new URL('../app/NemuWordmark.tsx', import.meta.url), 'utf8');
  assert.match(profile, /<BrandLockup size="compact" inheritColor \/>/);
  assert.match(wordmark, /fill="currentColor" role="img" aria-label="NEMU"/);
});

test('Powered by and the NEMU logo link together to the official NEMU homepage', async () => {
  const brand = await readFile(new URL('../app/BrandLockup.tsx', import.meta.url), 'utf8');
  assert.match(brand, /<a\b[^>]*href="https:\/\/nemu-ai\.com\/"[^>]*>\s*Powered by[^<]*<NemuLogo \/>\s*<\/a>/);
  assert.match(brand, /<NemuLogo \/>[^<]*<span className=\{styles.descriptor\}>Link Bio/);
  for (const file of ['app/HeroShowcase.tsx', 'app/challenge/page.tsx', 'app/page.tsx', 'app/[slug]/PublicProfileClient.tsx']) {
    const source = await readFile(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(source, /<PoweredByNemu \/>/, file);
    assert.doesNotMatch(source, /Powered by NEMU/, file);
  }
});
