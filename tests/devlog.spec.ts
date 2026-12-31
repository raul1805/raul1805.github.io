import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const made = 'http://localhost:4335'; // the site with made-up posts
const langs = [
  { path: '/devlog/', titles: ['The newer post', 'The older post'], date: '9 March 2026', all: 'All posts', text: 'Newer text' },
  { path: '/ro/devlog/', titles: ['Postarea mai nouă', 'Postarea mai veche'], date: '9 martie 2026', all: 'Toate postările', text: 'Text mai nou' },
];

for (const l of langs) {
  test(`${l.path}: newest first, each post has its page, drafts stay hidden`, async ({ page, request }) => {
    await page.goto(made + l.path);
    await expect(page.locator('.posts h2')).toHaveText(l.titles);
    expect(await page.content()).not.toMatch(/secret/i);
    expect((await request.get(`${made}${l.path}hidden/`)).status()).toBe(404);
    await page.getByRole('link', { name: l.titles[0] }).click();
    await expect(page).toHaveURL(`${made}${l.path}newer/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(l.titles[0]!);
    await expect(page.locator('time')).toHaveText(l.date);
    await expect(page.locator('time')).toHaveAttribute('datetime', '2026-03-09');
    await expect(page.locator('article')).toContainText(l.text);
    await page.getByRole('link', { name: l.all }).click();
    await expect(page).toHaveURL(made + l.path);
  });
}

test('the language switch opens the same post', async ({ page }) => {
  await page.goto(`${made}/devlog/newer/`);
  await page.locator('#switch').click();
  await expect(page).toHaveURL(`${made}/ro/devlog/newer/`);
});

test('the devlog fits every screen, without accessibility errors', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/devlog/', '/ro/devlog/newer/', '/devlog/newer/']) {
    for (const width of [305, 375, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(made + path);
      for (const size of ['100%', '200%']) {
        await page.addStyleTag({ content: `html { font-size: ${size} !important; }` });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} ${width} ${size}`).toBe(0);
      }
    }
    await page.reload();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
});

test('the links inside the real posts work, in the language of the post', async ({ page, request }) => {
  for (const path of ['/devlog/', '/ro/devlog/']) {
    await page.goto(path);
    const posts = await page.locator('.posts a').evaluateAll((links) => links.map((a) => a.getAttribute('href')!));
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      await page.goto(post);
      for (const href of await page.locator('article a[href^="/"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')!))) {
        expect(href.startsWith('/ro/'), href).toBe(path.startsWith('/ro/'));
        expect((await request.get(href)).ok(), href).toBe(true);
      }
    }
  }
});
