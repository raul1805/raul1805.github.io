import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { readCard } from '../../scripts/card.mjs';
import { fetchCards, saveCards } from '../../scripts/fetch-cards.mjs';

const sample = (await readFile(new URL('sample.md', import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
const PNG = Buffer.from('\x89PNG\r\n\x1a\n made up', 'latin1');
const JPG = Buffer.from('\xff\xd8\xff\xe0 made up', 'latin1');
const WEBP = Buffer.from('RIFF\x10\0\0\0WEBP made up', 'latin1');
const goodFiles = { 'PROJECT_CARD.md': sample, 'card/desktop.png': PNG, 'card/phone.webp': WEBP, 'card/client-one.jpg': JPG };

/** A pretend GitHub. Records every request. */
function github(files, repos = [{ name: 'sample-demo', private: false, fork: false }]) {
  const asked = [];
  const get = async (url, options) => {
    asked.push({ url, auth: options.headers.authorization, redirect: options.redirect });
    if (url.startsWith('https://api.github.com/')) return Response.json(repos);
    const [, repo, path] = /^https:\/\/raw\.githubusercontent\.com\/raul1805\/([^/]+)\/HEAD\/(.+)$/.exec(url);
    const body = files[`${repo}/${path}`] ?? (repo === 'sample-demo' ? files[path] : undefined);
    return body === undefined ? new Response('', { status: 404 }) : new Response(body);
  };
  return { get, asked, log: () => {}, pause: 0 };
}

test('reads every field in both languages', () => {
  assert.deepEqual(readCard(sample, 'sample-demo'), {
    slug: 'sample',
    name: 'Sample Shop',
    category: 'website',
    type: 'sellable',
    status: 'Live (demo 1.0.0)',
    en: {
      description: "A made-up project used only by the tests. It doesn't exist.",
      problem: 'The checks need a card that has every field.',
      features: ['First feature, with "quotes" & signs (100%)', 'Second feature'],
    },
    ro: {
      description: 'Un proiect inventat, folosit doar de teste. Nu există.',
      problem: 'Verificările au nevoie de un card care are toate câmpurile.',
      features: ['Prima funcție, cu ă, â, î, ș și ț', 'A doua funcție'],
    },
    technologies: ['TypeScript', 'Node.js', 'C#'],
    screenshots: [
      { file: 'card/desktop.png', en: 'The home page on a desktop', ro: 'Prima pagină pe desktop' },
      { file: 'card/phone.webp', en: 'The home page on a phone', ro: 'Prima pagină pe telefon' },
    ],
    clientVersions: [{ file: 'card/client-one.jpg', en: 'Version for a made-up bakery', ro: 'Versiune pentru o brutărie inventată' }],
    links: [
      { label: 'Demo', url: 'https://raul1805.github.io/sample-demo/' },
      { label: 'Contact', url: 'https://raul1805.github.io/#contact' },
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=example.sample' },
    ],
  });
  assert.deepEqual(readCard(sample.replaceAll('\n', '\r\n'), 'sample-demo'), readCard(sample, 'sample-demo'));
});

test('reads only public, own demo repositories that have a card', async () => {
  const hub = github(goodFiles, [
    { name: 'sample-demo', private: false, fork: false },
    { name: 'empty-demo', private: false, fork: false },
    { name: 'secret-demo', private: true, fork: false },
    { name: 'copied-demo', private: false, fork: true },
    { name: 'raul1805.github.io', private: false, fork: false },
    { name: 'demo-tools', private: false, fork: false },
  ]);
  const { cards, pictures } = await fetchCards({ ...hub, token: 'made-up-token' });
  assert.deepEqual(cards.map((c) => c.slug), ['sample']);
  assert.deepEqual([...pictures.keys()], ['sample/desktop.png', 'sample/phone.webp', 'sample/client-one.jpg']);
  assert.ok(!hub.asked.some((r) => /secret|copied|github\.io|tools/.test(r.url)));
  assert.deepEqual(hub.asked.filter((r) => r.auth).map((r) => new URL(r.url).host), ['api.github.com']);
  assert.ok(hub.asked.every((r) => r.redirect === 'error'));
});

test('reads every page of a long repository list', async () => {
  const many = Array.from({ length: 100 }, (_, i) => ({ name: `other-${i}`, private: false, fork: false }));
  const hub = github(goodFiles);
  const get = async (url, options) => (url.includes('api.github.com') && url.endsWith('page=1') ? Response.json(many) : hub.get(url, options));
  assert.equal((await fetchCards({ ...hub, get })).cards.length, 1);
});

test('saves the cards and pictures, and removes old ones', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'cards-'));
  try {
    const out = pathToFileURL(join(folder, 'cards') + '/');
    await saveCards(await fetchCards(github(goodFiles)), out);
    assert.deepEqual((await readdir(out, { recursive: true })).map((f) => f.replaceAll('\\', '/')).sort(), ['cards.json', 'sample', 'sample/client-one.jpg', 'sample/desktop.png', 'sample/phone.webp']);
    assert.equal(JSON.parse(await readFile(new URL('cards.json', out), 'utf8'))[0].name, 'Sample Shop');
    await saveCards(await fetchCards(github({})), out);
    assert.deepEqual(await readdir(out), ['cards.json']);
    assert.equal(await readFile(new URL('cards.json', out), 'utf8'), '[]');
  } finally {
    await rm(folder, { recursive: true });
  }
});
