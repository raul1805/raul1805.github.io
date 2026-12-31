import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type Route } from '@playwright/test';

/** What the pretend form service received. No test ever reaches the real one. */
let sent: Record<string, string>[];
let answer: (route: Route) => Promise<void>;
const accept = (route: Route) => route.fulfill({ json: { success: true } });

test.beforeEach(async ({ context }) => {
  sent = [];
  answer = accept;
  await context.route('https://api.web3forms.com/**', async (route) => {
    const body = route.request().postData() ?? '';
    sent.push(body.startsWith('{') ? JSON.parse(body) : Object.fromEntries(new URLSearchParams(body)));
    await answer(route);
  });
});

const langs = [
  { path: '/', lang: 'en', name: 'Name', topic: 'Topic', message: 'Message', send: 'Send', required: 'Please fill in this field.', badEmail: 'full email address', ok: 'Your message was sent', failed: "The message wasn't sent" },
  { path: '/ro/', lang: 'ro', name: 'Nume', topic: 'Subiect', message: 'Mesaj', send: 'Trimite', required: 'Te rog completează acest câmp.', badEmail: 'adresă de email completă', ok: 'Mesajul a fost trimis', failed: 'Mesajul nu a fost trimis' },
];
type L = (typeof langs)[number];

const fill = async (page: Page, l: L) => {
  const form = page.locator('#contact-form');
  await form.getByLabel(l.name, { exact: true }).fill('Ana Test');
  await form.getByLabel('Email').fill('ana@example.com');
  await form.getByLabel(l.topic).fill('Întrebare');
  await form.getByLabel(l.message).fill('Bună! <b>ăîșț</b>');
  return form;
};

for (const l of langs) {
  test(`${l.path}: #contact opens at the form on every size`, async ({ page }) => {
    for (const [width, height] of [[320, 568], [375, 800], [768, 1024], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('about:blank');
      await page.goto(`${l.path}#contact`);
      await expect(page.locator('#contact-form').getByLabel(l.name, { exact: true })).toBeInViewport({ ratio: 1 });
    }
  });

  test(`${l.path}: missing and wrong fields are explained and nothing is sent`, async ({ page }) => {
    await page.goto(`${l.path}#contact`);
    const form = page.locator('#contact-form');
    await form.getByRole('button', { name: l.send }).click();
    await expect(form.getByText(l.required)).toHaveCount(4);
    const name = form.getByLabel(l.name, { exact: true });
    await expect(name).toBeFocused();
    await expect(name).toHaveAccessibleDescription(l.required);
    await fill(page, l);
    await expect(form.getByText(l.required)).toHaveCount(0);
    await name.fill('   ');
    await form.getByLabel('Email').fill('ana@');
    await form.getByRole('button', { name: l.send }).click();
    await expect(name).toHaveAccessibleDescription(l.required);
    await expect(form.getByLabel('Email')).toHaveAccessibleDescription(new RegExp(l.badEmail));
    expect(sent).toEqual([]);
  });

  test(`${l.path}: a message is sent once, with only the needed data`, async ({ page }) => {
    await page.goto(`${l.path}#contact`);
    const form = await fill(page, l);
    let release = () => {};
    answer = async (route) => {
      await new Promise<void>((resolve) => (release = resolve));
      await accept(route);
    };
    await form.getByRole('button', { name: l.send }).dblclick();
    await expect.poll(() => sent.length).toBe(1);
    release();
    await expect(form.getByRole('status')).toContainText(l.ok);
    await expect(form.getByLabel(l.message)).toHaveValue('');
    const { access_key, ...rest } = sent[0]!;
    expect(access_key).toMatch(/^[0-9a-f-]{36}$/);
    expect(rest).toEqual({
      subject: 'Message from raul1805.github.io',
      from_name: 'raul1805.github.io',
      language: l.lang,
      name: 'Ana Test',
      email: 'ana@example.com',
      topic: 'Întrebare',
      message: 'Bună! <b>ăîșț</b>',
    });
    expect(sent).toHaveLength(1);
  });

  test(`${l.path}: on any failure the text stays and the email address is offered`, async ({ page }) => {
    await page.goto(`${l.path}#contact`);
    const form = await fill(page, l);
    const failures: (typeof answer)[] = [
      (route) => route.abort('internetdisconnected'),
      (route) => route.fulfill({ status: 500, body: 'broken' }),
      (route) => route.fulfill({ status: 200, body: '<html>' }),
      (route) => route.fulfill({ json: { success: false, message: 'limit' } }),
    ];
    for (const failure of failures) {
      answer = failure;
      await form.getByRole('button', { name: l.send }).click();
      await expect(form.getByRole('status')).toContainText(l.failed);
      await expect(form.getByRole('status').getByRole('link')).toHaveAttribute('href', 'mailto:raulit.1805@gmail.com');
      await expect(form.getByLabel(l.message)).toHaveValue('Bună! <b>ăîșț</b>');
    }
    answer = accept;
    await form.getByRole('button', { name: l.send }).click();
    await expect(form.getByRole('status')).toContainText(l.ok);
  });
}

test('the trap is out of sight and out of reach, and stops whoever ticks it', async ({ page }) => {
  await page.goto('/#contact');
  const form = await fill(page, langs[0]!);
  const trap = form.locator('[name="botcheck"]');
  await expect(trap).not.toBeInViewport();
  await expect(trap).toHaveAttribute('tabindex', '-1');
  await trap.evaluate((el: HTMLInputElement) => (el.checked = true));
  await form.getByRole('button', { name: 'Send' }).click();
  await expect(form.getByRole('status')).toContainText("wasn't sent");
  expect(sent).toEqual([]);
});

test('length limits hold', async ({ page }) => {
  await page.goto('/#contact');
  for (const [label, max] of [['Name', 120], ['Email', 200], ['Topic', 150], ['Message', 5000]] as const) {
    await expect(page.locator('#contact-form').getByLabel(label, { exact: true })).toHaveAttribute('maxlength', String(max));
  }
});

test('error messages have no accessibility problems', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/ro/#contact');
  await page.locator('#contact-form').getByRole('button').click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the browser checks and sends the form itself', async ({ page }) => {
    answer = (route) => route.fulfill({ contentType: 'text/html', body: 'received' });
    await page.goto('/#contact');
    const form = page.locator('#contact-form');
    await form.getByRole('button', { name: 'Send' }).click();
    expect(sent).toEqual([]);
    await fill(page, langs[0]!);
    await form.getByRole('button', { name: 'Send' }).click();
    await expect(page.locator('body')).toHaveText('received');
    expect(sent[0]).toMatchObject({ name: 'Ana Test', topic: 'Întrebare' });
  });
});
