// Refuses pictures with hidden data, such as the place where a photo was taken. This repository is public,
// and whatever is pushed stays in its history, so run `npm run check` before every commit.
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/**
 * @param {Buffer} file
 * @returns {string | undefined} What is wrong, or nothing
 */
export function hiddenData(file) {
  if (file.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return jpeg(file);
  if (file.subarray(0, 8).toString('latin1') === '\x89PNG\r\n\x1a\n') return png(file);
  if (file.toString('latin1', 0, 4) === 'RIFF' && file.toString('latin1', 8, 12) === 'WEBP') return webp(file);
  return 'not a JPEG, PNG or WebP picture';
}

/** @param {Buffer} file */
function jpeg(file) {
  let at = 2;
  while (at + 4 <= file.length) {
    if (file[at] !== 0xff) return 'damaged JPEG';
    const marker = file[at + 1];
    if (marker === 0xff) {
      at++;
      continue;
    }
    if (marker === 0xd9) break;
    const size = file.readUInt16BE(at + 2);
    const label = file.toString('latin1', at + 4, at + 4 + Math.min(size - 2, 12));
    // Allowed: JFIF, colour profile and Adobe colour information. Everything else in these blocks is about the photo.
    const harmless = (marker === 0xe0 && label.startsWith('JFIF')) || (marker === 0xe2 && label.startsWith('ICC_PROFILE')) || (marker === 0xee && label.startsWith('Adobe'));
    if (marker === 0xfe || (marker >= 0xe0 && marker <= 0xef && !harmless)) return `hidden data (${marker === 0xfe ? 'comment' : label.replace(/[^\w :/.].*$/s, '') || 'unknown'})`;
    at += 2 + size;
    // After the start of a scan come the pixels, up to the next real marker.
    if (marker === 0xda) while (at + 1 < file.length && !(file[at] === 0xff && file[at + 1] !== 0 && !(file[at + 1] >= 0xd0 && file[at + 1] <= 0xd7))) at++;
  }
  if (file[at] !== 0xff || file[at + 1] !== 0xd9) return 'damaged JPEG';
  return at + 2 < file.length ? 'hidden data (after the end of the picture)' : undefined;
}

/** @param {Buffer} file */
function png(file) {
  const allowed = ['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'gAMA', 'cHRM', 'sRGB', 'iCCP', 'cICP', 'sBIT', 'bKGD', 'pHYs'];
  for (let at = 8; at + 12 <= file.length; ) {
    const name = file.toString('latin1', at + 4, at + 8);
    if (!allowed.includes(name)) return `hidden data (${name})`;
    at += 12 + file.readUInt32BE(at);
    if (name === 'IEND') return at < file.length ? 'hidden data (after the end of the picture)' : undefined;
  }
  return 'damaged PNG';
}

/** @param {Buffer} file */
function webp(file) {
  const allowed = ['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ICCP'];
  const end = 8 + file.readUInt32LE(4);
  let at = 12;
  while (at + 8 <= end && at + 8 <= file.length) {
    const name = file.toString('latin1', at, at + 4);
    if (!allowed.includes(name)) return `hidden data (${name.trim()})`;
    const size = file.readUInt32LE(at + 4);
    at += 8 + size + (size % 2);
  }
  if (at !== end || end > file.length) return 'damaged WebP';
  return end < file.length ? 'hidden data (after the end of the picture)' : undefined;
}

/** @param {URL} root The project folder */
export async function checkPhotos(root) {
  const problems = [];
  for (const folder of ['src/', 'public/']) {
    for (const entry of await readdir(new URL(folder, root), { recursive: true })) {
      const path = folder + entry.replaceAll('\\', '/');
      if (path.startsWith('src/data/cards/')) continue; // downloaded at build time, never committed
      if (!/\.(jpe?g|jfif|png|webp|gif|avif|heic|heif|tiff?|bmp)$/i.test(path)) continue;
      const problem = hiddenData(await readFile(new URL(encodeURI(path), root)));
      if (problem) problems.push(`${path}: ${problem}`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = await checkPhotos(new URL('../', import.meta.url));
  for (const problem of problems) console.error(`Photo check: ${problem}`);
  if (problems.length) {
    console.error('Save the picture again without its extra data, then try again.');
    process.exitCode = 1;
  }
}
