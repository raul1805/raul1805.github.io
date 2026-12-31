import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = [
  { lang: 'en', path: '/', menu: 'Menu', about: 'About me', other: 'Română', otherPath: '/ro/' },
  { lang: 'ro', path: '/ro/', menu: 'Meniu', about: 'Despre mine', other: 'English', otherPath: '/' },
];
const widths = [320, 375, 768, 1280];

const address = (page: Page) => {
  const { pathname, search, hash } = new URL(page.url());
  return pathname + search + hash;
};

for (const p of pages) {
  for (const width of widths) {
    test(`${p.lang} ${width}px: page frame, no sideways scroll, no accessibility errors`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' }); // measures the finished page, not a card halfway through its animation
      await page.setViewportSize({ width, height: 800 });
      await page.goto(p.path);
      await expect(page.locator('html')).toHaveAttribute('lang', p.lang);
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeAttached();
      const small = width <= 768;
      const button = page.getByRole('button', { name: p.menu });
      await expect(button).toBeVisible({ visible: small });
      if (small) await button.click();
      await expect(page.getByRole('link', { name: p.about })).toBeVisible();
      await expect(page.getByRole('link', { name: p.other })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations).toEqual([]);
    });
  }

  test(`${p.lang}: the switch keeps the page, the section and the query, and saves the choice`, async ({ page }) => {
    await page.goto(`${p.path}?a=1#services`);
    await expect(page.locator('#services h2')).toBeInViewport(); // the page scrolls there smoothly
    await page.getByRole('link', { name: p.other }).click();
    await page.waitForURL(`**${p.otherPath}?a=1#services`);
    expect(address(page)).toBe(`${p.otherPath}?a=1#services`);
    await expect(page.locator('#services')).toBeInViewport();
    expect(await page.evaluate(() => localStorage.getItem('portfolio.lang'))).toBe(p.lang === 'en' ? 'ro' : 'en');
  });

  test(`${p.lang}: #contact opens the contact section`, async ({ page }) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('about:blank');
      await page.goto(`${p.path}#contact`);
      await expect(page.locator('#contact h2')).toBeInViewport();
    }
  });
}

test('the switch follows a visitor who scrolled away from the section in the address', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#about');
  await page.locator('#projects').evaluate((el) => el.scrollIntoView());
  await page.getByRole('link', { name: 'Română' }).click();
  await page.waitForURL('**/ro/#projects');
});

test('phone menu works with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Menu' });
  const about = page.getByRole('link', { name: 'About me' });

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeInViewport();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await expect(about).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(about).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(about).toBeHidden();
  await expect(button).toBeFocused();

  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(about).toBeHidden();
  expect(address(page)).toBe('/#about');
});

test.describe('phone menu with touch', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 800 } });
  test('opens, closes and closes on a tap outside', async ({ page }) => {
    await page.goto('/ro/');
    const button = page.getByRole('button', { name: 'Meniu' });
    const link = page.getByRole('link', { name: 'Servicii' });
    await button.tap();
    await expect(link).toBeVisible();
    await button.tap();
    await expect(link).toBeHidden();
    await button.tap();
    await page.touchscreen.tap(180, 700);
    await expect(link).toBeHidden();
  });
});

test('the skip link moves to the content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('moving through the header with Tab does not scroll the page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#projects').evaluate((el) => el.scrollIntoView());
  const before = await page.evaluate(() => scrollY);
  await page.locator('.name').evaluate((el: HTMLElement) => el.focus({ preventScroll: true }));
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Română' })).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(before);
});

test('fonts load, and everything comes from the site itself', async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(baseURL!) && !r.url().startsWith('data:')) outside.push(r.url());
  });
  await page.goto('/ro/');
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/['"]/g, ''));
  });
  expect(loaded).toEqual(expect.arrayContaining(['Bricolage Grotesque Variable', 'Hanken Grotesk Variable']));
  expect(outside).toEqual([]);
});

test('FIX-003: the language button shows RO | EN, with the language of the page lighter', async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const [path, current, next] of [['/', 'EN', '/ro/'], ['/ro/', 'RO', '/']] as const) {
      await page.goto(path);
      if (width === 375) await page.locator('#menu-button').click();
      const button = page.locator('#switch');
      await expect(button).toHaveText(/^\s*RO\s*\|\s*EN\s*$/);
      await expect(button.locator('.on')).toHaveText(current);
      const [on, off] = await button.evaluate((el) =>
        [el.querySelector('.on')!, el.querySelector('span:not(.on)')!].map((part) => getComputedStyle(part).color.match(/\d+/g)!.slice(0, 3).reduce((sum, v) => sum + Number(v), 0)),
      );
      expect(on! - off!).toBeGreaterThan(150);
      const { width: wide, height: high } = (await button.boundingBox())!;
      expect(high).toBeGreaterThanOrEqual(40);
      expect(wide, 'a small button, also in the phone menu').toBeLessThan(130);
      await button.click({ position: { x: 20, y: high / 2 } }); // the whole button switches, also on RO
      await expect(page).toHaveURL((url) => url.pathname === next);
    }
  }
});
