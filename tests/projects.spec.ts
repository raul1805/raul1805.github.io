import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** The site built with this many made-up projects (tests/sites.mjs). */
const site = (count: 0 | 1 | 2 | 5) => ({ baseURL: `http://localhost:${4330 + count}` });
const langs = [
  { path: '/projects/', all: 'All', games: 'Games', apps: 'Apps', websites: 'Websites', soon: 'Coming soon' },
  { path: '/ro/projects/', all: 'Toate', games: 'Jocuri', apps: 'Aplicații', websites: 'Site-uri', soon: 'În curând' },
];

test.describe('list with five projects', () => {
  test.use(site(5));

  for (const l of langs) {
    test(`${l.path}: filters work with the keyboard and say how many projects are shown`, async ({ page }) => {
      await page.goto(l.path);
      const items = page.locator('.projects > li');
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      await expect(items.filter({ visible: true })).toHaveCount(5);
      for (const [name, count] of [[l.games, 1], [l.apps, 1], [l.websites, 3], [l.all, 5]] as const) {
        await button(name).focus();
        await page.keyboard.press('Enter');
        await expect(button(name)).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('[aria-pressed="true"]')).toHaveCount(1);
        await expect(items.filter({ visible: true })).toHaveCount(count);
        await expect(page.getByRole('status')).toContainText(String(count));
      }
    });
  }

  test('no sideways scroll and no accessibility errors', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const { path } of langs) {
      for (const width of [320, 375, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} ${width}`).toBe(0);
      }
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('every project is listed and the filters are hidden', async ({ page }) => {
      await page.goto('/projects/');
      await expect(page.locator('.projects > li').filter({ visible: true })).toHaveCount(5);
      await expect(page.locator('.filters')).toBeHidden();
    });
  });
});

test.describe('list with two projects', () => {
  test.use(site(2));
  test('a category without projects says coming soon', async ({ page }) => {
    for (const l of langs) {
      await page.goto(l.path);
      await page.getByRole('button', { name: l.games, exact: true }).click();
      await expect(page.locator('.projects > li').filter({ visible: true })).toHaveCount(0);
      await expect(page.getByRole('status')).toHaveText(l.soon);
    }
  });
});

test('without projects the list says coming soon, and the landing page links to it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#projects').getByRole('link', { name: 'All projects' }).click();
  await expect(page.locator('main')).toContainText('Coming soon');
});
