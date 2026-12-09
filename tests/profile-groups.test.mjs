import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupNemuLinks } from '../lib/profile-groups.ts';

test('NEMU groups retain every original link, ID, URL and object', () => {
  const links = [
    { id: 1, url: 'https://seller.nemu-ai.com/register', icon: 'external' },
    { id: 2, url: 'https://onboarding.nemu-ai.com/', icon: 'website' },
    { id: 3, url: 'https://play.google.com/store/apps/details?id=nemu', icon: 'external' },
    { id: 4, url: 'https://apps.apple.com/id/app/nemu/id6789514376', icon: 'appstore' },
    { id: 5, url: 'https://www.threads.com/@nemumarketplace', icon: 'threads' },
    { id: 6, url: 'mailto:info@nemu-ai.com', icon: 'email' },
    { id: 7, url: 'https://shop.nemu-ai.com/', icon: 'website' },
    { id: 8, url: 'https://', icon: 'external' },
  ];
  const groups = groupNemuLinks(links);
  assert.deepEqual(groups.map((group) => group.title), ['Untuk bisnis', 'Unduh NEMU', 'Jelajahi NEMU', 'Kreator & komunitas', 'Ikuti NEMU']);
  assert.equal(groups.flatMap((group) => group.links).length, links.length);
  for (const link of links) assert.ok(groups.some((group) => group.links.includes(link)));
  assert.deepEqual(groups[0].links.map((link) => link.id), [1, 2]);
});

test('administrator-defined collections and ordering take precedence', () => {
  const links = [
    { id: 1, url: '', icon: '', kind: 'collection' },
    { id: 2, url: 'https://shop.nemu-ai.com/', icon: 'website' },
  ];
  const groups = groupNemuLinks(links);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].title, '');
  assert.equal(groups[0].links, links);
});

test('empty NEMU profiles produce no empty headings', () => {
  assert.deepEqual(groupNemuLinks([]), []);
});
