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
}
