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

test('glass is solid when the visitor asks for less transparency', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can simulate this setting');
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
  await page.goto('/');
  for (const glass of await page.locator('.glass').all()) await expect(glass).toHaveCSS('background-color', 'rgb(42, 26, 16)');
});

const running = (page: Page) =>
  page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a as CSSAnimation).animationName));

test('glitch is only on the logo and the name, stops within 5 seconds and returns on hover', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('.glitch').allTextContents()).toEqual(['RD', 'Raul Andrei Duia']);
  const ends = await page.evaluate(() =>
    document.getAnimations().filter((a) => (a as CSSAnimation).animationName.startsWith('glitch')).map((a) => Number(a.effect!.getComputedTiming().endTime)),
  );
  expect(ends).toHaveLength(4);
  expect(Math.max(...ends)).toBeLessThan(5000);
  await page.evaluate(() => document.getAnimations().forEach((a) => (a as CSSAnimation).animationName.startsWith('glitch') && a.finish()));
  expect((await running(page)).filter((n) => n.startsWith('glitch'))).toEqual([]);
  await page.locator('h1 .glitch').hover();
  expect((await running(page)).filter((n) => n.startsWith('glitch'))).toHaveLength(2);
  await expect(page.getByRole('heading', { level: 1, name: 'Raul Andrei Duia', exact: true })).toBeVisible();
});

test('cards rise on scroll and are fully visible once reached', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  const cards = page.locator('.card');
  if (await page.evaluate(() => CSS.supports('animation-timeline: view()'))) await expect(cards.last()).toHaveCSS('opacity', '0');
  for (const card of await cards.all()) {
    await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(card).toHaveCSS('opacity', '1');
  }
  for (const [width, height] of [[320, 568], [1280, 720], [1920, 1200]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('about:blank');
    await page.goto('/#contact');
    await expect(cards.last()).toHaveCSS('opacity', '1');
  }
});

test('reduced motion: nothing moves and everything is visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('h1 .glitch').hover();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  for (const card of await page.locator('.card').all()) await expect(card).toHaveCSS('opacity', '1');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('every section is visible when scrolled to', async ({ page }) => {
    await page.goto('/ro/');
    for (const card of await page.locator('.card').all()) {
      await card.scrollIntoViewIfNeeded();
      await expect(card).toBeInViewport();
    }
    await page.goto('/ro/#contact');
    await expect(page.locator('#contact .card')).toHaveCSS('opacity', '1');
  });
});

test('FIX-001: on a very short screen every menu link can be reached', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 }); // a 1280 x 1024 screen at 400% zoom
  await page.goto('/ro/');
  await page.getByRole('button', { name: 'Meniu' }).click();
  await page.mouse.move(150, 200);
  await page.mouse.wheel(0, 600);
  await expect(page.locator('#switch')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => scrollY), 'the page behind stays in place').toBe(0);
  await page.locator('#menu a[href$="#contact"]').click();
  await expect(page.locator('#contact h2')).toBeInViewport();
});

test('FIX-001: text at 200% fits on a phone', async ({ page }) => {
  for (const width of [305, 320, 375]) { // 305: a 320 px window with a scroll bar
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/ro/');
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  }
});

test('FIX-001: a printed page has dark text and every card', async ({ page }) => {
  await page.goto('/');
  await page.emulateMedia({ media: 'print' });
  const pale = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.name, h1, h2, p, .button, footer')]
      .filter((el) => el.checkVisibility())
      .filter((el) => getComputedStyle(el).color.match(/\d+/g)!.slice(0, 3).some((c) => Number(c) > 90))
      .map((el) => el.textContent!.trim()),
  );
  expect(pale).toEqual([]);
  for (const glass of await page.locator('.glass').all()) await expect(glass).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  for (const card of await page.locator('.card').all()) await expect(card).toHaveCSS('opacity', '1');
});

test('FIX-003: the header shows only RD, and the glitch is grey with red and blue edges', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.name')).toHaveText('RD');
  await expect(page.getByRole('link', { name: 'RD, Raul Andrei Duia' })).toBeVisible();
  for (const text of ['.logo', 'h1 .glitch']) {
    const { seen, colour, shadow } = await page.locator(text).evaluate((el) => {
      const animations = document.getAnimations().filter((a) => (a.effect as KeyframeEffect).target === el);
      let seen = 0;
      for (let time = 0; time < 2400; time += 24) {
        for (const a of animations) {
          a.pause();
          a.currentTime = time;
        }
        if (getComputedStyle(el, '::before').opacity === '1') seen += 24;
      }
      const { color, textShadow } = getComputedStyle(el, '::before');
      return { seen, colour: color, shadow: textShadow };
    });
    expect(seen, 'milliseconds of glitch in each round').toBeGreaterThan(600);
    expect(colour).toBe('rgb(201, 204, 211)');
    expect(shadow).toMatch(/rgb\(255, 31, 68\).*rgb\(31, 123, 255\)/);
  }
});

test('there is space under the send button, the date of a post and the footer links', async ({ page }) => {
  const gap = (above: string, below: string) =>
    page.evaluate(([a, b]) => document.querySelector(b!)!.getBoundingClientRect().top - document.querySelector(a!)!.getBoundingClientRect().bottom, [above, below]);
  await page.goto('/');
  expect(await gap('#contact-form [type="submit"]', '#contact-form ~ p')).toBeGreaterThanOrEqual(16);
  expect(await gap('footer .link-groups', '.tip')).toBeGreaterThanOrEqual(16);
  await page.goto('/devlog/new-site/');
  expect(await gap('time', '.kind + p')).toBeGreaterThanOrEqual(16);
});
