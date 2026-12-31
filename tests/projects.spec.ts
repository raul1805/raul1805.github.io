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

test.describe('project pages', () => {
  test.use(site(5));

  test('show everything from the card, in both languages', async ({ page, request }) => {
    for (const [path, texts] of [
      ['/projects/sample/', ["A made-up project used only by the tests. It doesn't exist.", 'The checks need a card', 'Second feature', 'TypeScript, Node.js, C#', 'Open the demo', 'The home page on a phone']],
      ['/ro/projects/sample/', ['Un proiect inventat', 'Verificările au nevoie', 'A doua funcție', 'TypeScript, Node.js, C#', 'Deschide demo-ul', 'Prima pagină pe telefon']],
    ] as const) {
      await page.goto(path);
      await expect(page).toHaveTitle('Sample Shop · Raul Andrei Duia');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sample Shop');
      for (const text of texts) await expect(page.locator('main')).toContainText(text);
      await expect(page.locator('main .button.primary')).toHaveAttribute('href', 'https://raul1805.github.io/sample-demo/');
      const picture = page.getByRole('img', { name: texts[5] });
      await picture.scrollIntoViewIfNeeded();
      await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      expect((await request.get((await picture.getAttribute('src'))!)).headers()['content-type']).toBe('image/webp');
    }
  });

  test('open from the whole card in the list, and change language on the same project', async ({ page }) => {
    await page.goto('/projects/');
    await page.locator('.projects > li').nth(1).click({ position: { x: 20, y: 20 } });
    await expect(page).toHaveURL(/\/projects\/sample-app\/$/);
    await page.locator('#switch').click();
    await expect(page).toHaveURL(/\/ro\/projects\/sample-app\/$/);
    await page.getByRole('link', { name: 'Toate proiectele' }).click();
    await expect(page).toHaveURL(/\/ro\/projects\/$/);
  });

  test('fit every screen, also with the longest name, without accessibility errors', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of ['/projects/sample-long/', '/ro/projects/sample/']) {
      for (const width of [305, 375, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        for (const size of ['100%', '200%']) {
          await page.addStyleTag({ content: `html { font-size: ${size} !important; }` });
          expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} ${width} ${size}`).toBe(0);
        }
      }
      await page.reload();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });
});
