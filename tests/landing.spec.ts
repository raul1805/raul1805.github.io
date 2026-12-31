import { expect, test } from '@playwright/test';

const pages = [
  { path: '/', title: 'Indie Game & App Developer | Game QA Tester', projects: 'See projects', contact: 'Contact me', notice: "I don't take paid orders yet.", soon: 'coming soon' },
  { path: '/ro/', title: 'Dezvoltator indie de jocuri și aplicații | Tester de jocuri', projects: 'Vezi proiectele', contact: 'Scrie-mi', notice: 'Încă nu preiau comenzi plătite.', soon: 'în curând' },
];

for (const p of pages) {
  test(`${p.path}: landing top has the name, title and working buttons, all on the first screen`, async ({ page }) => {
    for (const [width, height] of [[320, 640], [375, 667], [768, 1024], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('about:blank');
      await page.goto(p.path);
      await expect(page.locator('.hero').getByText(p.title, { exact: true })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('link', { name: p.projects })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('link', { name: p.contact, exact: true })).toBeInViewport({ ratio: 1 });
    }
    await page.getByRole('link', { name: p.projects }).click();
    await expect(page.locator('#projects h2')).toBeInViewport();
    await page.goto(p.path);
    await page.getByRole('link', { name: p.contact, exact: true }).click();
    await expect(page.locator('#contact h2')).toBeInViewport();
  });

  test(`${p.path}: services have no prices, show the notice, and invent no store links`, async ({ page }) => {
    await page.goto(p.path);
    const services = page.locator('#services');
    await expect(services.locator('dt')).toHaveCount(7);
    await expect(services).toContainText(p.notice);
    await expect(services.locator('dd').nth(5)).toContainText('Târgoviște');
    await expect(services.locator('dd').last()).toHaveText(new RegExp(`^${p.soon}$`, 'i'));
    expect(await page.locator('main').innerText()).not.toMatch(/\d\s*(€|\$|lei|ron|eur|usd)|[€$]\s*\d/i);
    await expect(page.locator('#projects')).toContainText(`App Store: ${p.soon}`);
    await expect(page.locator('a[href*="play.google.com"], a[href*="steampowered.com"], a[href*="apps.apple.com"]')).toHaveCount(0);
  });
}

const LIT = 'rgb(235, 164, 58)';
const DARK = 'rgb(42, 26, 16)';

for (const { path, notice } of pages) {
  test(`${path}: five steps, with the notice on the same screen`, async ({ page }) => {
    for (const [width, height] of [[375, 800], [768, 1024], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      const how = page.locator('#how');
      await expect(how.getByRole('listitem')).toHaveCount(5);
      await how.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
      await expect(how.getByText(notice)).toBeInViewport({ ratio: 1 });
      await expect(how.getByRole('listitem').last()).toBeInViewport({ ratio: 1 });
    }
  });
}

test('steps light up one after another on scroll', async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('about:blank');
    await page.goto('/');
    test.skip(!(await page.evaluate(() => CSS.supports('animation-timeline: view()'))), 'this browser shows them lit from the start');
    const list = await page.locator('.steps').evaluate((el) => ({ top: el.getBoundingClientRect().top + scrollY, height: el.clientHeight }));
    const colours = async (cover: number) => {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), list.top - 800 + (800 + list.height) * cover);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      return page.locator('.number').evaluateAll((all) => all.map((el) => getComputedStyle(el).backgroundColor));
    };
    expect(await colours(0.05)).toEqual([DARK, DARK, DARK, DARK, DARK]);
    const middle = await colours(0.335);
    expect(middle.slice(0, 2)).toEqual([LIT, LIT]);
    expect(middle.slice(3)).toEqual([DARK, DARK]);
    expect(await colours(0.55)).toEqual([LIT, LIT, LIT, LIT, LIT]);
    // The number stays readable while its circle lights up (step 3 does so between 29% and 36%).
    for (let cover = 0.29; cover <= 0.36; cover += 0.0025) {
      await colours(cover);
      const contrast = await page.locator('.number').nth(2).evaluate((el) => {
        const light = (c: string) => c.match(/[\d.]+/g)!.slice(0, 3).map((v) => Number(v) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
        const [a, b] = [light(getComputedStyle(el).color), light(getComputedStyle(el).backgroundColor)].sort((x, y) => y - x);
        return (a! + 0.05) / (b! + 0.05);
      });
      expect(contrast, `at ${cover}`).toBeGreaterThan(3); // 3 is enough for large bold text
    }
  }
});

test('reduced motion: all steps are lit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const number of await page.locator('.number').all()) await expect(number).toHaveCSS('background-color', LIT);
});
