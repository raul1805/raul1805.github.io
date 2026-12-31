// Finds the approved project cards in the owner's public `*-demo` repositories and saves them for Astro.
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkImage, MAX_CARD, MAX_IMAGE, readCard } from './card.mjs';

const OWNER = 'raul1805';
const OUT = new URL('../src/data/cards/', import.meta.url);

/** @typedef {(url: string, options?: RequestInit) => Promise<Response>} Get */

/**
 * @param {string} url
 * @param {{ get: Get, headers?: Record<string, string>, pause: number }} options
 */
async function download(url, { get, headers = {}, pause }) {
  for (let attempt = 1; ; attempt++) {
    let problem;
    try {
      // No redirects: an answer can only come from the address asked for.
      const answer = await get(url, { headers, redirect: 'error', signal: AbortSignal.timeout(20_000) });
      if (answer.ok || answer.status === 404) return answer;
      problem = `answer ${answer.status}`;
      if (answer.status < 500) attempt = 3;
    } catch (error) {
      problem = String(/** @type {Error} */ (error).cause ?? error);
    }
    if (attempt >= 3) throw new Error(`${url}: ${problem}`);
    await new Promise((resolve) => setTimeout(resolve, pause * attempt));
  }
}

/**
 * Reads everything before returning, so one bad card stops the build and nothing is half saved.
 * @param {{ get?: Get, token?: string | undefined, pause?: number, log?: (line: string) => void }} [options]
 */
export async function fetchCards({ get = fetch, token, pause = 1000, log = console.log } = {}) {
  // The token only raises GitHub's request limit. It goes to this address and nowhere else.
  const headers = { accept: 'application/vnd.github+json', 'user-agent': 'portfolio-build', ...(token ? { authorization: `Bearer ${token}` } : {}) };
  const repos = [];
  for (let page = 1; ; page++) {
    const answer = await download(`https://api.github.com/users/${OWNER}/repos?type=owner&sort=created&per_page=100&page=${page}`, { get, headers, pause });
    const found = answer.ok ? await answer.json() : undefined;
    if (!Array.isArray(found)) throw new Error('GitHub did not return the list of repositories');
    repos.push(...found);
    if (found.length < 100) break;
  }

  const cards = [];
  /** @type {Map<string, Uint8Array>} */ const pictures = new Map();
  for (const repo of repos) {
    if (repo.private !== false || repo.fork !== false || !/^[a-z0-9][\w.-]*-demo$/i.test(repo.name)) continue;
    // Read without the token, so only public files can answer.
    const file = async (/** @type {string} */ path, /** @type {number} */ max) => {
      const answer = await download(`https://raw.githubusercontent.com/${OWNER}/${repo.name}/HEAD/${path}`, { get, pause });
      if (!answer.ok) return undefined;
      if (Number(answer.headers.get('content-length')) > max) throw new Error(`${repo.name}/${path}: the file is over ${max / 1024} KB`);
      return new Uint8Array(await answer.arrayBuffer());
    };
    const source = await file('PROJECT_CARD.md', MAX_CARD);
    if (!source) {
      log(`${repo.name}: skipped, no PROJECT_CARD.md`);
      continue;
    }
    const card = readCard(new TextDecoder().decode(source), repo.name);
    for (const { file: path } of [...card.screenshots, ...card.clientVersions]) {
      const where = `${repo.name}/${path}`;
      const bytes = await file(path, MAX_IMAGE);
      if (!bytes) throw new Error(`${where}: the card names this picture, but it doesn't exist`);
      checkImage(bytes, where);
      pictures.set(`${card.slug}/${path.slice('card/'.length)}`, bytes);
    }
    cards.push(card);
    log(`${repo.name}: read "${card.name}" (${card.category}, ${card.en.features.length} features, ${card.screenshots.length} screenshots, ${card.clientVersions.length} client versions)`);
  }
  return { cards, pictures };
}

/** @param {Awaited<ReturnType<typeof fetchCards>>} result */
export async function saveCards({ cards, pictures }, out = OUT) {
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  for (const [path, bytes] of pictures) {
    const target = new URL(path, out);
    await mkdir(dirname(fileURLToPath(target)), { recursive: true });
    await writeFile(target, bytes);
  }
  await writeFile(new URL('cards.json', out), JSON.stringify(cards, null, 2));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const result = await fetchCards({ token: process.env.GITHUB_TOKEN });
    await saveCards(result);
    console.log(`${result.cards.length} project card(s) ready`);
  } catch (error) {
    console.error(`Project cards: ${/** @type {Error} */ (error).message}`);
    process.exitCode = 1;
  }
}
