import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('dashboard keeps server-side access protection and has no design simulation in production source', async () => {
  const route = await readFile(new URL('../app/app/page.tsx', import.meta.url), 'utf8');
  const client = await readFile(new URL('../app/app/ClientDashboard.tsx', import.meta.url), 'utf8');
  assert.match(route, /await requireDashboardAccess\(\)/);
  assert.match(route, /redirect\(`\/\$\{access.slug\}\/dashboard`\)/);
  const ownerRoute = await readFile(new URL('../app/[slug]/dashboard/page.tsx', import.meta.url), 'utf8');
  assert.match(ownerRoute, /await requireDashboardAccess\(\)/);
  assert.match(ownerRoute, /access.role === "owner" && access.slug !== slug/);
  assert.doesNotMatch(client, /design-review|designFailureCount|TEMPORARY LOCAL|Simulasi gagal/);
  assert.match(client, /response.status === 401 \|\| response.status === 403/);
});

test('autosave reports rejected responses and exposes a retry path', async () => {
  const client = await readFile(new URL('../app/app/ClientDashboard.tsx', import.meta.url), 'utf8');
  assert.match(client, /if \(!response.ok\) throw new Error\("Save failed"\)/);
  assert.match(client, /setSaveState\("saved"\)/);
  assert.match(client, /setSaveState\("error"\)/);
  assert.match(client, /setSaveVersion\(\(value\) => value \+ 1\)/);
  assert.match(client, /Bio<textarea/);
});

test('NEMU restyling retains click tracking and is scoped to its slug', async () => {
  const client = await readFile(new URL('../app/[slug]/PublicProfileClient.tsx', import.meta.url), 'utf8');
  assert.match(client, /const isNemu = slug === "nemu-ai"/);
  assert.match(client, /isNemu \? groupNemuLinks\(enabledLinks\)/);
  assert.match(client, /onClick=\{\(\) => trackClick\(link, "link"\)\}/);
  assert.match(client, /data-profile=\{slug\}/);
});
