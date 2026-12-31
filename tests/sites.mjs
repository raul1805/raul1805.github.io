// Builds and serves the site with 0, 1, 2 and 5 made-up projects, on ports 4330 to 4335.
// The one with 5 also has made-up devlog posts; the others have the real ones.
// Run by Playwright. The cards go through the same reading and saving as the real ones, and are never published.
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { preview } from 'astro';
import sharp from 'sharp';
import { readCard } from '../scripts/card.mjs';
import { saveCards } from '../scripts/fetch-cards.mjs';

const root = new URL('../', import.meta.url);
const sample = (await readFile(new URL('cards/sample.md', import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
const steam = '- Steam: https://store.steampowered.com/app/1/Sample/';
const without = (/** @type {string} */ text, /** @type {RegExp} */ part) => text.replace(part, '');
const noClients = without(sample, /## Client versions\n.*\n\n/);
const noStore = without(noClients, /- Google Play.*\n/);

/** Each project: the sample card with a few changes. */
const cards = [
  ['sample', sample],
  ['sample-app', noStore.replace('Sample Shop', 'Sample App').replace('website', 'app').replace('Sellable', 'Personal')],
  ['sample-game', noClients.replace('Sample Shop', 'Sample Game').replace('website', 'game').replace('Sellable', 'Store').replace(/(- Google Play.*)/, `$1\n${steam}`)],
  ['sample-tool', noStore.replace('Sample Shop', 'Sample Tool')],
  ['sample-long', noStore.replace('Sample Shop', 'A project with a very long name, as long as a card allows it').replace('Sellable', 'Personal')],
].map(([slug, text]) => readCard(/** @type {string} */ (text).replace('/sample-demo/', `/${slug}-demo/`), `${slug}-demo`));

const picture = (/** @type {number} */ width, /** @type {number} */ height, /** @type {string} */ background) =>
  sharp({ create: { width, height, channels: 3, background } });
const files = {
  'desktop.png': await picture(1280, 800, '#3a7d8c').png().toBuffer(),
  'phone.webp': await picture(390, 844, '#7a5c9e').webp().toBuffer(),
  'client-one.jpg': await picture(1280, 800, '#5c8a4a').jpeg().toBuffer(),
};

await Promise.all(
  [0, 1, 2, 5].map(async (count) => {
    const folder = `.cache/tests/${count}`;
    const used = cards.slice(0, count);
    const pictures = new Map(used.flatMap(({ slug }) => Object.entries(files).map(([name, bytes]) => /** @type {const} */ ([`${slug}/${name}`, bytes]))));
    await saveCards({ cards: used, pictures }, new URL(`${folder}/cards/`, root));
    // Its own process, because the site's settings are read once per process.
    const code = `import { build } from 'astro'; await build({ outDir: '${folder}/site', cacheDir: '${folder}/cache', logLevel: 'warn' })`;
    const child = spawn(process.execPath, ['--input-type=module', '-e', code], { cwd: root, stdio: 'inherit', env: { ...process.env, CARDS: `${folder}/cards`, ...(count === 5 && { DEVLOG: 'tests/devlog' }) } });
    const exit = await new Promise((resolve) => child.on('exit', resolve));
    if (exit !== 0) throw new Error(`the site with ${count} projects was not built`);
  }),
);
// Playwright waits for the site without projects, so it starts last.
for (const count of [5, 2, 1, 0]) await preview({ outDir: `.cache/tests/${count}/site`, server: { port: 4330 + count }, logLevel: 'warn' });
