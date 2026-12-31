// Makes 50 one-time review codes for the owner's private sheet (docs/REVIEWS.md). They go only in a git-ignored
// file and are never shown on the screen.
import { randomInt } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // without I, L, O, 0 and 1, which look alike
const SITE = 'https://raul1805.github.io';
const part = () => Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('');

const rows = Array.from({ length: 50 }, () => {
  const code = [part(), part(), part()].join('-');
  return [code, '', '', '', '', `${SITE}/ro/review/#code=${code}`, `${SITE}/review/#code=${code}`];
});
const table = [['Code', 'Person', 'Project', 'Created', 'Used', 'Link RO', 'Link EN'], ...rows];

const folder = new URL('../private/', import.meta.url);
await mkdir(folder, { recursive: true });
// `wx`: codes that weren't pasted yet are never overwritten.
await writeFile(new URL('review-codes.tsv', folder), table.map((row) => row.join('\t')).join('\n'), { flag: 'wx' });
console.log('50 codes are ready in private/review-codes.tsv');
