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
