// Reads one PROJECT_CARD.md. Cards are untrusted: anything not listed here is refused.
// `tests/cards/sample.md` shows the full format.

export const MAX_CARD = 64 * 1024;
export const MAX_IMAGE = 2 * 1024 * 1024;

const CATEGORIES = ['game', 'app', 'website'];
const TYPES = {
  Personal: 'personal',
  Portfolio: 'portfolio',
  'Portfolio/public site': 'portfolio',
  Store: 'store',
  'Store app or game': 'store',
  Sellable: 'sellable',
  'Sellable/client': 'sellable',
};
const PARTS = {
  'Project card': {
    fields: ['Name', 'Category', 'Type', 'Status', 'Description', 'Problem it solves'],
    sections: ['Features', 'Technologies', 'Screenshots', 'Client versions', 'Links'],
  },
  Romanian: { fields: ['Descriere', 'Problema rezolvată'], sections: ['Funcții'] },
};
const HOSTS = {
  Demo: 'raul1805.github.io',
  Contact: 'raul1805.github.io',
  'Google Play': 'play.google.com',
  Steam: 'store.steampowered.com',
};

/**
 * @typedef {{ file: string, en: string, ro: string }} Picture
 * @typedef {{ description: string, problem: string, features: string[] }} Texts
 * @typedef {{
 *   slug: string, name: string, category: 'game' | 'app' | 'website',
 *   type: 'personal' | 'portfolio' | 'store' | 'sellable', status: string,
 *   en: Texts, ro: Texts, technologies: string[], screenshots: Picture[], clientVersions: Picture[],
 *   links: { label: string, url: string }[],
 * }} Card
 */

/**
 * @param {string} source The text of PROJECT_CARD.md
 * @param {string} repo The repository it comes from, such as `bifalist-demo`
 * @returns {Card}
 */
export function readCard(source, repo) {
  /** @param {string} problem @returns {never} */
  const stop = (problem) => {
    throw new Error(`${repo}: PROJECT_CARD.md: ${problem}`);
  };
  const quote = (/** @type {string} */ text) => JSON.stringify(text.slice(0, 80));

  if (Buffer.byteLength(source) > MAX_CARD) stop('the file is over 64 KB');
  const lines = source.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').normalize('NFC').split('\n');

  // 1. Sort the lines into fields and sections.
  /** @type {Map<string, string>} */ const fields = new Map();
  /** @type {Map<string, string[]>} */ const sections = new Map();
  /** @type {keyof typeof PARTS | undefined} */ let part;
  /** @type {string[] | undefined} */ let section;
  const seen = new Set();
  lines.forEach((line, i) => {
    const at = `line ${i + 1}`;
    // HTML, control characters, and invisible or direction-changing characters.
    if (/[<>\p{Cc}\p{Cf}\u2028\u2029]/u.test(line)) stop(`${at}: HTML or hidden characters aren't allowed`);
    if (!line.trim()) return;
    const heading = /^(##?) (.+)$/.exec(line);
    if (heading) {
      const name = heading[2].trim();
      if (seen.has(name)) stop(`${at}: ${quote(name)} appears twice`);
      seen.add(name);
      if (heading[1] === '#') {
        if (!Object.hasOwn(PARTS, name)) stop(`${at}: unknown part ${quote(name)}`);
        part = /** @type {keyof typeof PARTS} */ (name);
        section = undefined;
      } else {
        if (!part || !PARTS[part].sections.includes(name)) stop(`${at}: unknown section ${quote(name)}`);
        section = [];
        sections.set(name, section);
      }
    } else if (section) {
      section.push(line.trim());
    } else {
      const field = /^- \*\*(.+?):\*\* +(.+)$/.exec(line);
      if (!field) return stop(`${at}: expected "- **Field:** text", found ${quote(line)}`);
      if (!part || !PARTS[part].fields.includes(field[1])) stop(`${at}: unknown field ${quote(field[1])}`);
      if (fields.has(field[1])) stop(`${at}: ${quote(field[1])} appears twice`);
      fields.set(field[1], field[2].trim());
    }
  });

  // 2. Check every value.
  const plain = (/** @type {string} */ text, /** @type {string} */ what, max = 500) => {
    if (!text) stop(`${what} is empty`);
    if (text.length > max) stop(`${what} is over ${max} characters: ${quote(text)}`);
    if (/[`*[\]|\\]|:\/\/|www\.|&#?\w+;/i.test(text)) stop(`${what} must be plain text, without links or formatting: ${quote(text)}`);
    return text;
  };
  const field = (/** @type {string} */ name, max = 500) => plain(fields.get(name) ?? stop(`"${name}" is missing`), `"${name}"`, max);
  const list = (/** @type {string} */ name) => {
    const items = sections.get(name);
    if (!items?.length) return stop(`"${name}" is missing or empty`);
    if (items.length > 30) stop(`"${name}" has over 30 lines`);
    return items.map((line) => (line.startsWith('- ') ? line.slice(2).trim() : stop(`"${name}": expected "- text", found ${quote(line)}`)));
  };
  const pictures = (/** @type {string} */ name) =>
    list(name).map((line) => {
      const match = /^`(card\/[a-z0-9][a-z0-9-]*\.(?:png|jpe?g|webp))`: ([^|]+)\|([^|]+)$/.exec(line);
      if (!match) return stop(`"${name}": expected "- \`card/name.png\`: English text | Romanian text", found ${quote(line)}`);
      return { file: match[1], en: plain(match[2].trim(), `"${name}"`, 200), ro: plain(match[3].trim(), `"${name}"`, 200) };
    });

  const category = field('Category');
  if (!CATEGORIES.includes(category)) stop(`"Category" must be ${CATEGORIES.join(', ')}, not ${quote(category)}`);
  const typeName = field('Type');
  if (!Object.hasOwn(TYPES, typeName)) stop(`"Type" must be one of ${Object.keys(TYPES).join(', ')}, not ${quote(typeName)}`);
  const type = TYPES[/** @type {keyof typeof TYPES} */ (typeName)];
  const status = field('Status', 60);
  if (!/^(Live|Finished)\b/.test(status)) stop(`"Status" must start with Live or Finished, not ${quote(status)}`);

  const links = list('Links').map((line) => {
    const [, label = '', url = ''] = /^([^:]+): (\S+)$/.exec(line) ?? [];
    if (!Object.hasOwn(HOSTS, label)) stop(`"Links": expected ${Object.keys(HOSTS).join(', ')} and an address, found ${quote(line)}`);
    const parsed = URL.parse(url);
    const host = HOSTS[/** @type {keyof typeof HOSTS} */ (label)];
    // The parsed address must be exactly the written one: no user name, port or odd spelling.
    if (!parsed || parsed.href !== url || parsed.origin !== `https://${host}` || parsed.username || parsed.password)
      stop(`"Links": ${label} must be an address on https://${host}/, found ${quote(url)}`);
    if (label === 'Demo' && !parsed?.pathname.startsWith(`/${repo}/`)) stop(`"Links": Demo must be under https://${host}/${repo}/, found ${quote(url)}`);
    return { label, url };
  });
  if (new Set(links.map((l) => l.label)).size < links.length) stop('"Links" has the same link twice');
  if (!links.some((l) => l.label === 'Demo')) stop('"Links" has no Demo');

  if (sections.has('Client versions') && type !== 'sellable') stop('"Client versions" is only for the type Sellable');
  const technologies = (sections.get('Technologies') ?? []).join(' ').split(',').map((t) => t.trim());
  if (technologies.length > 30) stop('"Technologies" has over 30 names');
  const texts = (/** @type {string} */ description, /** @type {string} */ problem, /** @type {string} */ features) => ({
    description: field(description),
    problem: field(problem),
    features: list(features).map((f) => plain(f, `"${features}"`, 250)),
  });
  const en = texts('Description', 'Problem it solves', 'Features');
  const ro = texts('Descriere', 'Problema rezolvată', 'Funcții');
  if (en.features.length !== ro.features.length) stop(`"Features" has ${en.features.length} lines and "Funcții" has ${ro.features.length}`);

  return {
    slug: repo.toLowerCase().replace(/-demo$/, ''),
    name: field('Name', 60),
    category: /** @type {Card['category']} */ (category),
    type: /** @type {Card['type']} */ (type),
    status,
    en,
    ro,
    technologies: technologies.map((t) => plain(t, '"Technologies"', 40)),
    screenshots: pictures('Screenshots'),
    clientVersions: sections.has('Client versions') ? pictures('Client versions') : [],
    links,
  };
}

/**
 * Refuses a picture that is too large or isn't what its name says.
 * @param {Uint8Array} bytes
 * @param {string} where Repository and file, for the message
 */
export function checkImage(bytes, where) {
  if (bytes.length > MAX_IMAGE) throw new Error(`${where}: the picture is over 2 MB`);
  const start = Buffer.from(bytes.subarray(0, 12)).toString('latin1');
  const kind = start.startsWith('\x89PNG\r\n\x1a\n')
    ? 'png'
    : start.startsWith('\xff\xd8\xff')
      ? 'jpg'
      : start.startsWith('RIFF') && start.endsWith('WEBP')
        ? 'webp'
        : undefined;
  if (!kind) throw new Error(`${where}: this isn't a PNG, JPEG or WebP picture`);
  const extension = where.split('.').pop()?.replace('jpeg', 'jpg');
  if (extension !== kind) throw new Error(`${where}: the name says ${extension}, but the picture is ${kind}`);
}
