import { expect, test, type Page } from '@playwright/test';

/** Lowest contrast between each text on screen and the pixels really behind it. axe can't see through glass and gradients. */
async function lowestContrast(page: Page, within: 'header' | 'page') {
  const hide = await page.addStyleTag({
    content: `${within === 'header' ? 'header *' : '*'} { color: transparent !important; text-decoration-color: transparent !important; }`,
  });
  // Colours are read before hiding, so ask for them with the style switched off.
  const texts = await page.evaluate(
    ([style, within]) => {
      (style as HTMLStyleElement).disabled = true;
      const headerBottom = document.querySelector('header')!.getBoundingClientRect().bottom;
      const found: { text: string; color: string; x: number; y: number; w: number; h: number }[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement!;
        if (!node.textContent!.trim() || parent.closest('script, style, .skip')) continue;
        if (!!parent.closest('header') !== (within === 'header')) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          const top = within === 'header' ? r.top : Math.max(r.top, headerBottom);
          const bottom = Math.min(r.bottom, innerHeight);
          if (bottom - top < 4 || r.width < 4) continue;
          found.push({ text: node.textContent!.trim().slice(0, 30), color: getComputedStyle(parent).color, x: r.x, y: top, w: r.width, h: bottom - top });
        }
      }
      (style as HTMLStyleElement).disabled = false;
      return found;
    },
    [hide, within] as const,
  );
  const picture = (await page.screenshot({ scale: 'css' })).toString('base64');
  return page.evaluate(
    async ([style, picture, texts]) => {
      (style as HTMLStyleElement).remove();
      const image = new Image();
      image.src = `data:image/png;base64,${picture}`;
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(image, 0, 0);
      const light = (r: number, g: number, b: number) =>
        [r, g, b].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
      let worst = { ratio: 21, text: '' };
      for (const t of texts as { text: string; color: string; x: number; y: number; w: number; h: number }[]) {
        const [r, g, b] = t.color.match(/[\d.]+/g)!.map(Number);
        const front = light(r!, g!, b!);
        const { data } = ctx.getImageData(Math.ceil(t.x), Math.ceil(t.y), Math.floor(t.w), Math.floor(t.h));
        for (let i = 0; i < data.length; i += 4) {
          const back = light(data[i]!, data[i + 1]!, data[i + 2]!);
          const ratio = (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05);
          if (ratio < worst.ratio) worst = { ratio, text: t.text };
        }
      }
      return worst;
    },
    [hide, picture, texts] as const,
  );
}

for (const width of [320, 1280]) {
  test(`${width}px: every text has contrast of at least 4.5, also over glass and light`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/ro/');
    await page.evaluate(() => document.fonts.ready);
    if (width === 320) await page.getByRole('button', { name: 'Meniu' }).click();
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y < end + 260; y += 260) {
      await page.evaluate((y) => scrollTo(0, y), y);
      for (const part of ['page', 'header'] as const) {
        const worst = await lowestContrast(page, part);
        expect(worst.ratio, `${part}, scrolled to ${y}: "${worst.text}"`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
}

test('glass is solid when the visitor asks for less transparency', async ({ page }) => {
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
  await page.goto('/');
  for (const glass of await page.locator('.glass').all()) await expect(glass).toHaveCSS('background-color', 'rgb(42, 26, 16)');
});
