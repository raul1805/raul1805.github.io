import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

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

  test('the demo opens in a new tab and the project stays open', async ({ page, context }) => {
    await context.route('https://raul1805.github.io/**', (route) => route.fulfill({ contentType: 'text/html', body: 'demo' }));
    for (const [path, name] of [['/projects/sample/', 'Open the demo (opens in a new tab)'], ['/ro/projects/sample/', 'Deschide demo-ul (se deschide într-un tab nou)']] as const) {
      await page.goto(path);
      const [demo] = await Promise.all([context.waitForEvent('page'), page.getByRole('link', { name }).click()]);
      await expect(demo).toHaveURL('https://raul1805.github.io/sample-demo/');
      expect(new URL(page.url()).pathname).toBe(path);
      await demo.close();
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

test.describe('one project', () => {
  test.use(site(1));
  test('is a large fixed card that opens its page', async ({ page }) => {
    await page.goto('/ro/');
    const section = page.locator('#projects');
    await expect(section.getByRole('heading', { level: 3 })).toHaveText(['Sample Shop']);
    await expect(section.getByRole('button')).toHaveCount(0);
    await section.getByRole('link', { name: 'Vezi proiectul: Sample Shop' }).click();
    await expect(page).toHaveURL(/\/ro\/projects\/sample\/$/);
  });
});

for (const count of [2, 5] as const) {
  test.describe(`carousel with ${count} projects`, () => {
    test.use(site(count));

    /** Opens the carousel with a clock the test moves by hand. */
    const open = async (page: Page) => {
      await page.clock.install();
      await page.goto('/');
      await page.locator('.carousel').scrollIntoViewIfNeeded();
      await page.mouse.move(0, 0);
    };
    const current = (page: Page) => page.locator('.slides').evaluate((el) => el.scrollLeft / el.clientWidth);
    const at = (page: Page, slide: number) => expect.poll(() => current(page)).toBeCloseTo(slide, 1);

    test('moves by itself through every project and starts again', async ({ page }) => {
      await open(page);
      for (let i = 1; i <= count; i++) {
        await page.clock.runFor(6000);
        await at(page, i % count);
      }
    });

    test('stops with the button, on hover, on keyboard focus and with reduced motion', async ({ page }) => {
      await open(page);
      const button = page.locator('#pause');
      const stays = async (why: string) => {
        await page.clock.runFor(15_000);
        await page.waitForTimeout(300);
        expect(await current(page), why).toBe(0);
      };
      // The page hears about the setting a moment later; the clock must not run before that.
      const motion = async (reducedMotion: 'reduce' | 'no-preference') => {
        await page.emulateMedia({ reducedMotion });
        await expect.poll(() => page.evaluate((value) => matchMedia(`(prefers-reduced-motion: ${value})`).matches, reducedMotion)).toBe(true);
        await page.waitForTimeout(100);
      };
      await expect(button).toBeInViewport({ ratio: 1 });
      await button.click();
      await expect(button).toHaveText('Play');
      await page.mouse.move(0, 0);
      await stays('button');
      await button.click();
      await expect(button).toHaveText('Pause');
      await stays('hover');
      await page.mouse.move(0, 0);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await expect(button).toBeFocused();
      await stays('focus');
      await button.blur();
      await motion('reduce');
      await stays('reduced motion');
      await expect(button).toBeHidden();
      await motion('no-preference');
      await page.clock.runFor(6000);
      await at(page, 1);
    });

    test('the arrows change the project and stop the automatic movement', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: 'Previous project' }).click();
      await at(page, count - 1);
      await page.getByRole('button', { name: 'Next project' }).click();
      await at(page, 0);
      await expect(page.locator('#pause')).toHaveText('Play');
    });

    test('fits every screen, without accessibility errors', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const width of [305, 375, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto('/ro/');
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width}`).toBe(0);
      }
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });

    test.describe('without JavaScript', () => {
      test.use({ javaScriptEnabled: false });
      test('is a list with every project', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('.controls')).toBeHidden();
        for (const slide of await page.locator('.slide').all()) {
          await slide.scrollIntoViewIfNeeded();
          const box = (await slide.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(1280);
        }
      });
    });
  });
}

test.describe('client versions and stores', () => {
  test.use(site(5));

  test('client versions come only from the card; other Sellable projects show the placeholder', async ({ page }) => {
    for (const [lang, title, logo, client] of [
      ['', 'Client versions', 'Your logo goes here', 'Version for a made-up bakery'],
      ['/ro', 'Versiuni pentru clienți', 'Logo-ul tău aici', 'Versiune pentru o brutărie inventată'],
    ] as const) {
      const main = page.locator('main');
      await page.goto(`${lang}/projects/sample/`); // Sellable, with a client version
      await expect(main.getByRole('heading', { name: title })).toBeVisible();
      await expect(main.getByRole('img', { name: client })).toBeVisible();
      await expect(main).not.toContainText(logo);
      await page.goto(`${lang}/projects/sample-tool/`); // Sellable, without one
      await expect(main).toContainText(logo);
      await page.goto(`${lang}/projects/sample-app/`); // Personal
      await expect(main).not.toContainText(title);
      await expect(main).not.toContainText(logo);
    }
  });

  test('store links appear only when the card has them', async ({ page }) => {
    const stores = () => page.locator('main a').filter({ hasText: /Google Play|Steam|App Store/ }).allTextContents();
    for (const [slug, expected] of [['sample', ['Google Play']], ['sample-game', ['Google Play', 'Steam']], ['sample-app', []]] as const) {
      await page.goto(`/projects/${slug}/`);
      expect(await stores()).toEqual(expected);
    }
    await page.goto('/');
    expect(await stores()).toEqual([]);
    await expect(page.locator('#projects')).toContainText('App Store: coming soon');
  });
});
