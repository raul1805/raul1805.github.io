import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://raul1805.github.io',
  trailingSlash: 'always',
  i18n: { locales: ['en', 'ro'], defaultLocale: 'en' },
  devToolbar: { enabled: false },
  // CARDS is set only by the tests, to build with made-up projects.
  vite: { resolve: { alias: { '#cards': fileURLToPath(new URL(process.env.CARDS ?? 'src/data/cards', import.meta.url)) } } },
});
