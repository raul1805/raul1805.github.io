import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const plan = readFileSync('docs/IDEA.md', 'utf8').split('## Links')[1]!.split('\n## ')[0]!;
const urls = (text: string) => text.match(/https:\/\/[^\s|]+/g)!.sort();
const all = urls(plan);
const gaming = urls(plan.split('\n').find((line) => line.startsWith('| Gaming'))!);
const outside = (page: Page, where: string) => page.locator(`${where} a[href^="https://"]`).evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).getAttribute('href')!).sort());

test('the links page and the footer have every link from the plan, and nothing else', async ({ page }) => {
  expect(all).toHaveLength(9);
  expect(gaming).toHaveLength(4);
  for (const path of ['/links/', '/ro/links/']) {
    await page.goto(path);
    expect(await outside(page, 'main')).toEqual(all);
    expect(await outside(page, 'footer')).toEqual(all);
    await expect(page.locator('body')).not.toContainText(/partner|partener|discount|reducere|promo/i);
  }
});

test('gaming links appear only on the links page and in the footer', async ({ page }) => {
  test.setTimeout(60_000);
  // Follows every link inside the site with projects and posts, so new pages are checked too.
  const site = 'http://localhost:4335';
  const seen = new Set<string>();
  const next = ['/', '/ro/'];
  await page.addInitScript(() => localStorage.setItem('portfolio.lang', location.pathname.startsWith('/ro/') ? 'ro' : 'en'));
  while (next.length) {
    const path = next.pop()!;
    if (seen.has(path)) continue;
    seen.add(path);
    const answer = await page.goto(site + path);
    if (path.endsWith('/privacy/') && answer!.status() === 404) continue; // made in T-009
    expect(answer!.status(), path).toBe(200);
    if (!path.endsWith('/links/')) for (const url of await outside(page, 'main')) expect(gaming, path).not.toContain(url);
    expect(await outside(page, 'footer'), path).toEqual(all);
    next.push(...(await page.locator('a[href^="/"]').evaluateAll((links) => links.map((a) => new URL((a as HTMLAnchorElement).href).pathname))));
  }
  expect([...seen]).toEqual(expect.arrayContaining(['/links/', '/ro/links/', '/devlog/newer/', '/ro/projects/sample/', '/review/']));
});

for (const [path, name] of [['/', 'Leave a tip (coming soon)'], ['/ro/', 'Susține-mă (în curând)']] as const) {
  test(`${path}: the tip button is announced as unavailable and does nothing`, async ({ page }) => {
    await page.goto(path);
    const tip = page.getByRole('button', { name, exact: true });
    await expect(tip).toBeDisabled();
    const before = await page.content();
    await tip.click({ force: true });
    await tip.focus();
    await expect(tip).toBeFocused();
    await page.keyboard.press('Enter');
    expect(page.context().pages()).toHaveLength(1);
    expect(new URL(page.url()).pathname).toBe(path);
    expect(await page.content()).toBe(before);
  });
}

test('the links page fits every screen, without accessibility errors', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/links/', '/ro/links/']) {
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
