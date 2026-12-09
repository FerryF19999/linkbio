import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('landing makes the service free, not only its waitlist', async () => {
  const page = await readFile(new URL('../app/page.tsx', import.meta.url), 'utf8');
  assert.match(page, /NEMU Link Bio Gratis \| Tanpa Biaya Langganan/);
  assert.match(page, /Semua tautanmu/);
  assert.match(page, /Satu halaman <span>gratis/);
  assert.match(page, /NEMU Link Bio gratis digunakan, tanpa biaya langganan/);
  assert.match(page, /<strong>Gratis<\/strong>/);
  assert.doesNotMatch(page, /Rp19[.,]000|19000|launchPrice|Rencana harga peluncuran|\/ bulan/);
});

test('registration stays an honest free early-access waitlist', async () => {
  const page = await readFile(new URL('../app/page.tsx', import.meta.url), 'utf8');
  const form = await readFile(new URL('../app/WaitlistForm.tsx', import.meta.url), 'utf8');
  assert.match(page, /Akses dibuka bertahap/);
  assert.match(form, /fetch\("\/api\/waitlist"/);
  assert.match(form, /Daftar gratis/);
  assert.match(form, /saat akses tersedia/);
});

test('desktop and mobile navigation use the free section, not pricing', async () => {
  const header = await readFile(new URL('../app/LandingHeader.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../app/landing.module.css', import.meta.url), 'utf8');
  assert.match(header, /href: "#gratis", label: "Gratis"/);
  assert.match(header, /Daftar gratis/);
  assert.doesNotMatch(header, /#harga|label: "Harga"/);
  assert.match(css, /\.freeAccess/);
  assert.doesNotMatch(css, /\.pricing|\.priceHint/);
});
