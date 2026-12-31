import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://raul1805.github.io',
  trailingSlash: 'always',
  i18n: { locales: ['en', 'ro'], defaultLocale: 'en' },
  devToolbar: { enabled: false },
});
