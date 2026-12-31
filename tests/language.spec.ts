import { expect, test } from '@playwright/test';

const block = () => {
  Object.defineProperty(window, 'localStorage', {
    get() {
      throw new Error('blocked');
    },
  });
};

test.describe('Romanian browser', () => {
  test.use({ locale: 'ro-RO' });

  test('goes from / to /ro/ and keeps ? and #', async ({ page }) => {
    await page.goto('/?a=1#contact');
    await page.waitForURL('**/ro/?a=1#contact');
    await expect(page.locator('#contact h2')).toBeInViewport();
  });

  test('a saved English choice wins', async ({ page }) => {
    await page.goto('/ro/');
    await page.getByRole('link', { name: 'English' }).click();
    await page.waitForURL(/:\d+\/(#.*)?$/);
    await page.goto('about:blank');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('can still open English when storage is blocked', async ({ page }) => {
    await page.addInitScript(block);
    await page.goto('/');
    await page.waitForURL('**/ro/');
    await page.getByRole('link', { name: 'English' }).click();
    await page.waitForURL(/:\d+\/(#.*)?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('a link from a demo on the same address counts as a first visit', async ({ page }) => {
    await page.route('**/some-demo/', (route) => route.fulfill({ contentType: 'text/html', body: '<a href="/#contact">Contact</a>' }));
    await page.goto('/some-demo/');
    await page.getByRole('link').click();
    await page.waitForURL('**/ro/#contact');
  });
});

test('other browsers stay on English, and a saved Romanian choice wins', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('link', { name: 'Română' }).click();
  await page.waitForURL('**/ro/**');
  await page.goto('about:blank');
  await page.goto('/#services');
  await page.waitForURL('**/ro/#services');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, locale: 'ro-RO', viewport: { width: 320, height: 800 } });
  test('/ is English and the menu and switch work', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('link', { name: 'Services' })).toBeVisible();
    await page.getByRole('link', { name: 'Română' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ro');
  });
});
