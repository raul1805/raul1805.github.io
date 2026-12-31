import { expect, test } from '@playwright/test';

const pages = [
  { path: '/', menu: 'Menu', about: 'About me', title: 'Indie Game & App Developer | Game QA Tester', text: 'I learn by building.', job: 'R&D technician' },
  { path: '/ro/', menu: 'Meniu', about: 'Despre mine', title: 'Dezvoltator indie de jocuri și aplicații | Tester de jocuri', text: 'Învăț construind.', job: 'Tehnician R&D' },
];

for (const p of pages) {
  test(`${p.path}: About has the title, text and photo space, beside or above the text`, async ({ page }) => {
    await page.goto(p.path);
    const about = page.locator('#about');
    for (const text of [p.title, p.text, p.job, 'Cluj-Napoca (2026)']) await expect(about).toContainText(text);
    for (const width of [320, 375, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const photo = (await about.locator('.photo').boundingBox())!;
      const text = (await about.locator('.job').boundingBox())!;
      if (width < 768) expect(photo.y + photo.height).toBeLessThanOrEqual(text.y);
      else expect(photo.x + photo.width).toBeLessThanOrEqual(text.x);
      expect(Math.abs(photo.width - photo.height)).toBeLessThan(1);
    }
  });

  test(`${p.path}: the round photo in the menu opens About`, async ({ page }) => {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(p.path);
      if (width === 375) await page.getByRole('button', { name: p.menu }).click();
      const link = page.getByRole('link', { name: p.about, exact: true }); // the photo adds nothing to the spoken name
      await expect(link.locator('.photo')).toHaveCSS('border-radius', '50%');
      await link.locator('.photo').click();
      await expect(page.locator('#about h2')).toBeInViewport();
    }
  });
}
