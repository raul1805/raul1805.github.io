import type { ImageMetadata } from 'astro';
import type { Card, Picture } from '../../scripts/card.mjs';

// `#cards` is src/data/cards, filled by `npm run cards`. The tests point it at made-up cards (astro.config.mjs).
const [cards = []] = Object.values(import.meta.glob<Card[]>('#cards/cards.json', { eager: true, import: 'default' }));
const images = Object.entries(import.meta.glob<ImageMetadata>('#cards/*/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' }));

export type Shot = Omit<Picture, 'file'> & { image: ImageMetadata };

const withImage = (slug: string, { file, en, ro }: Picture): Shot => {
  const found = images.find(([path]) => path.endsWith(`/${slug}/${file.replace(/^card\//, '')}`));
  if (!found) throw new Error(`${slug}: ${file} was not saved by npm run cards`);
  return { en, ro, image: found[1] };
};

export const projects = cards.map((card) => ({
  ...card,
  path: `/projects/${card.slug}/`,
  screenshots: card.screenshots.map((picture) => withImage(card.slug, picture)),
  clientVersions: card.clientVersions.map((picture) => withImage(card.slug, picture)),
}));
export type Project = (typeof projects)[number];

export const categories = ['game', 'app', 'website'] as const;
