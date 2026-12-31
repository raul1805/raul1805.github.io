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

/** [what is wrong, text to replace, replacement, part of the message] */
const refused = [
  ['missing name', '- **Name:** Sample Shop\n', '', '"Name" is missing'],
  ['missing Romanian description', /- \*\*Descriere.*\n/, '', '"Descriere" is missing'],
  ['missing Romanian part', /# Romanian[^]*/, '', '"Descriere" is missing'],
  ['missing features', /## Features[^]*?(?=## Tech)/, '', '"Features" is missing'],
  ['missing technologies', /## Technologies[^]*?(?=## Screen)/, '', '"Technologies" is empty'],
  ['missing screenshots', /## Screenshots[^]*?(?=## Client)/, '', '"Screenshots" is missing'],
  ['missing links', /## Links[^]*?(?=# Romanian)/, '', '"Links" is missing'],
  ['no demo link', /- Demo.*\n/, '', 'no Demo'],
  ['a feature without translation', '- A doua funcție\n', '', '"Features" has 2 lines and "Funcții" has 1'],
  ['screenshot without translation', ' | Prima pagină pe desktop', '', 'English text | Romanian text'],
  ['unknown category', 'website', 'casino', '"Category" must be'],
  ['inherited object name as type', 'Sellable', 'constructor', '"Type" must be'],
  ['not released', 'Live (demo 1.0.0)', 'Planning', '"Status" must start with'],
  ['status that only looks released', 'Live (demo 1.0.0)', 'Lively', '"Status" must start with'],
  ['client versions on another type', 'Sellable', 'Personal', 'only for the type Sellable'],
  ['unknown field', '- **Name:**', '- **Price:** 10\n- **Name:**', 'unknown field "Price"'],
  ['unknown section', '## Links', '## Notes\n- private\n\n## Links', 'unknown section "Notes"'],
  ['field twice', '- **Name:**', '- **Name:** Other\n- **Name:**', '"Name" appears twice'],
  ['section twice', '## Links', '## Features\n- x\n\n## Links', '"Features" appears twice'],
  ['loose text', '## Features', 'Some text\n\n## Features', 'expected "- **Field:** text"'],
  ['HTML', 'First feature', '<img src=x onerror=alert(1)>', "HTML or hidden characters aren't allowed"],
  ['HTML comment', '## Features', '<!-- private note -->\n## Features', "HTML or hidden characters aren't allowed"],
  ['HTML code for a character', 'First feature', '&lt;script&gt;', 'plain text'],
  ['Markdown link', 'First feature', '[click](//evil.example)', 'plain text'],
  ['address in text', 'First feature', 'see https://evil.example', 'plain text'],
  ['invisible character', 'First', 'Fi\u200Brst', "hidden characters aren't allowed"],
  ['direction-changing character', 'First', 'Fi\u202Erst', "hidden characters aren't allowed"],
  ['control character', 'First', 'Fi\u001B[31mrst', "hidden characters aren't allowed"],
  ['very long text', 'First feature', 'a'.repeat(300), 'over 250 characters'],
  ['very large card', 'First feature', 'a'.repeat(70_000), 'over 64 KB'],
  ['too many lines', '- Second feature', '- x\n'.repeat(40), 'over 30 lines'],
  ['foreign site', 'https://raul1805.github.io/sample-demo/', 'https://evil.example/sample-demo/', 'Demo must be an address on'],
  ['similar site name', 'https://raul1805.github.io/sample-demo/', 'https://raul1805.github.io.evil.example/sample-demo/', 'Demo must be an address on'],
  ['user name in address', 'https://raul1805.github.io/sample-demo/', 'https://raul1805.github.io@evil.example/sample-demo/', 'Demo must be an address on'],
  ['script address', 'https://raul1805.github.io/sample-demo/', 'javascript:alert(1)', 'Demo must be an address on'],
  ['no encryption', 'https://raul1805.github.io/sample-demo/', 'http://raul1805.github.io/sample-demo/', 'Demo must be an address on'],
  ['other port', 'https://raul1805.github.io/sample-demo/', 'https://raul1805.github.io:8443/sample-demo/', 'Demo must be an address on'],
  ['demo of another project', 'https://raul1805.github.io/sample-demo/', 'https://raul1805.github.io/bifalist-demo/', 'Demo must be under'],
  ['demo that climbs out', 'https://raul1805.github.io/sample-demo/', 'https://raul1805.github.io/sample-demo/../x/', 'Demo must be an address on'],
  ['private repository link', '- Contact: https://raul1805.github.io/#contact', '- Code: https://github.com/raul1805/sample', '"Links": expected'],
  ['picture outside card/', 'card/desktop.png', '../secret.png', 'expected "- `card/name.png`'],
  ['picture that climbs out', 'card/desktop.png', 'card/../../x.png', 'expected "- `card/name.png`'],
  ['SVG picture', 'card/desktop.png', 'card/desktop.svg', 'expected "- `card/name.png`'],
  ['picture from another site', 'card/desktop.png', 'https://evil.example/x.png', 'expected "- `card/name.png`'],
];
for (const [what, from, to, message] of refused) {
  test(`refuses: ${what}`, () => {
    const changed = sample.replace(from, () => to);
    assert.notEqual(changed, sample, 'the test must change the card');
    assert.throws(
      () => readCard(changed, 'sample-demo'),
      (error) => error.message.startsWith('sample-demo: PROJECT_CARD.md: ') && error.message.includes(message) || assert.fail(error.message),
    );
  });
}

const badFiles = [
  ['a picture that is missing', { 'card/desktop.png': undefined }, "sample-demo/card/desktop.png: the card names this picture, but it doesn't exist"],
  ['a web page named .png', { 'card/desktop.png': '<html><script>' }, "sample-demo/card/desktop.png: this isn't a PNG"],
  ['a GIF named .png', { 'card/desktop.png': 'GIF89a' }, "this isn't a PNG"],
  ['a JPEG named .png', { 'card/desktop.png': JPG }, 'the name says png, but the picture is jpg'],
  ['a picture over 2 MB', { 'card/desktop.png': Buffer.concat([PNG, Buffer.alloc(2 * 1024 * 1024)]) }, 'the picture is over 2 MB'],
  ['an empty card', { 'PROJECT_CARD.md': '' }, '"Category" is missing'],
];
for (const [what, change, message] of badFiles) {
  test(`stops the build: ${what}`, async () => {
    await assert.rejects(fetchCards(github({ ...goodFiles, ...change })), (error) => error.message.includes(message) || assert.fail(error.message));
  });
}

test('tries again after a network problem, and stops if it stays', async () => {
  const hub = github(goodFiles);
  let failures = 2;
  const shaky = async (...request) => {
    if (failures-- > 0) throw new TypeError('fetch failed');
    return hub.get(...request);
  };
  assert.equal((await fetchCards({ ...hub, get: shaky })).cards.length, 1);
  let tries = 0;
  const down = async () => (tries++, new Response('', { status: 503 }));
  await assert.rejects(fetchCards({ ...hub, get: down }), /answer 503/);
  assert.equal(tries, 3);
  tries = 0;
  const limited = async () => (tries++, new Response('', { status: 403 }));
  await assert.rejects(fetchCards({ ...hub, get: limited }), /answer 403/);
  assert.equal(tries, 1);
});
