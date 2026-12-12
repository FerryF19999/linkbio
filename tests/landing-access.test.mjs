import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('landing exposes login and free registration without changing admin auth', async () => {
  const header = await readFile(new URL('../app/LandingHeader.tsx', import.meta.url), 'utf8');
  const page = await readFile(new URL('../app/page.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../app/LandingHeader.module.css', import.meta.url), 'utf8');
  assert.match(header, /className=\{styles.login\} href="\/login"/);
  assert.match(header, /href=\{isAdmin \? "\/app" : "#waitlist"\}/);
  assert.match(page, /<WaitlistForm \/>/);
  assert.match(page, /href="\/login">Login ke dashboard/);
  assert.match(css, /\.signup \{ order: 5; flex-basis: 100%/);
  assert.doesNotMatch(css, /\.signup \{ display: none/);
});
