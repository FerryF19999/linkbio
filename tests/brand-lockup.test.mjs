import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('brand uses the official symbol, NEMU wordmark and separated Link Bio descriptor', async () => {
  const component = await readFile(new URL('../app/BrandLockup.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../app/BrandLockup.module.css', import.meta.url), 'utf8');
  assert.match(component, /src="\/favicon.svg"/);
  assert.match(component, />NEMU<\/strong>/);
  assert.match(component, />Link Bio<\/span>/);
  assert.match(css, /border-left: 1px solid/);
  assert.doesNotMatch(css, /display: none/);
});

test('primary brand placements share one lockup implementation', async () => {
  for (const file of ['app/LandingHeader.tsx', 'app/page.tsx', 'app/app/ClientDashboard.tsx', 'app/[slug]/PublicProfileClient.tsx', 'app/login/page.tsx']) {
    const source = await readFile(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(source, /<BrandLockup/);
  }
});

test('BossLekker keeps the standard star next to the NEMU Food lettering', async () => {
  const profile = await readFile(new URL('../app/[slug]/PublicProfileClient.tsx', import.meta.url), 'utf8');
  const lockup = await readFile(new URL('../app/BrandLockup.tsx', import.meta.url), 'utf8');
  const wordmark = await readFile(new URL('../app/NemuWordmark.tsx', import.meta.url), 'utf8');
  assert.match(profile, /<BrandLockup [^>]*foodWordmark=\{slug === "bosslekker"\}/);
  assert.match(lockup, /foodWordmark = false/);
  assert.match(lockup, /src="\/favicon\.svg"[^>]*\/>\s*\{foodWordmark \? \(\s*<NemuWordmark /);
  assert.doesNotMatch(lockup, /mascot/i);
  assert.match(wordmark, /fill="currentColor" role="img" aria-label="NEMU"/);
});

test('visible attribution uses Powered by NEMU without renaming the product', async () => {
  for (const file of ['app/HeroShowcase.tsx', 'app/challenge/page.tsx', 'app/page.tsx', 'app/[slug]/PublicProfileClient.tsx']) {
    const source = await readFile(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(source, /Powered by NEMU/);
    assert.doesNotMatch(source, /Powered by NEMU AI/);
  }
});
