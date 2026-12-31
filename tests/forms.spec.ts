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

const reviews = [
  { path: '/', page: '/review/', none: 'No reviews yet.', leave: 'Leave a review', code: 'The code from me', name: 'Name', project: 'The project we worked on', review: 'Your review', consent: /I agree that my name/, send: 'Send the review', ok: 'only after I check and approve it', tick: 'Please tick this box' },
  { path: '/ro/', page: '/ro/review/', none: 'Încă nu sunt recenzii.', leave: 'Lasă o recenzie', code: 'Codul primit de la mine', name: 'Nume', project: 'Proiectul la care am lucrat împreună', review: 'Recenzia ta', consent: /Sunt de acord ca numele meu/, send: 'Trimite recenzia', ok: 'doar după ce o verific și o aprob', tick: 'Te rog bifează căsuța' },
];

for (const r of reviews) {
  test(`${r.page}: all fields and the consent are needed, then the review is sent`, async ({ page }) => {
    await page.goto(r.path);
    await expect(page.locator('#reviews')).toContainText(r.none);
    await page.locator('#reviews').getByRole('link', { name: r.leave }).click();
    await expect(page).toHaveURL((url) => url.pathname === r.page);
    const form = page.locator('#review-form');
    const send = form.getByRole('button', { name: r.send });
    await expect(form.getByLabel(r.consent)).not.toBeChecked();
    await send.click();
    await expect(form.locator('[aria-invalid="true"]')).toHaveCount(5);
    await form.getByLabel(r.code).fill('made-up');
    await form.getByLabel(r.name, { exact: true }).fill('Ana Test');
    await form.getByLabel(r.project).fill('Sample');
    await form.getByLabel(r.review).fill('Totul a mers bine.');
    await send.click();
    await expect(form.getByLabel(r.consent)).toHaveAccessibleDescription(new RegExp(r.tick));
    expect(sent).toEqual([]);
    await form.getByLabel(r.consent).check();
    await send.click();
    await expect(form.getByRole('status')).toContainText(r.ok); // the same words for any code
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ subject: 'Review from raul1805.github.io', code: 'made-up', name: 'Ana Test', project: 'Sample', review: 'Totul a mers bine.', consent: 'yes' });
  });
}

test('the review page fits every screen, without accessibility errors', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const { page: path } of reviews) {
    for (const width of [305, 375, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      for (const size of ['100%', '200%']) {
        await page.addStyleTag({ content: `html { font-size: ${size} !important; }` });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} ${width} ${size}`).toBe(0);
      }
    }
    await page.reload();
    await page.locator('#review-form').getByRole('button').click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
});

test('a personal link fills in the code, clears it from the address and survives a language change', async ({ page }) => {
  for (const { page: path, code } of reviews) {
    await page.goto('about:blank');
    await page.goto(`${path}?a=1#code=TEST-TEST-TEST`);
    await expect(page.getByLabel(code)).toHaveValue('TEST-TEST-TEST');
    expect(page.url()).toMatch(/\/review\/\?a=1$/);
  }
  await page.locator('#switch').click();
  await expect(page).toHaveURL((url) => url.pathname === '/review/' && url.hash === '');
  await expect(page.getByLabel(reviews[0]!.code)).toHaveValue('TEST-TEST-TEST');
  // Another link opened in the same tab, then one that tries to put markup in the page.
  await page.evaluate(() => (location.hash = 'code=NEXT-NEXT-NEXT'));
  await expect(page.getByLabel(reviews[0]!.code)).toHaveValue('NEXT-NEXT-NEXT');
  await page.evaluate(() => (location.hash = `code=${encodeURIComponent('"><img src=x onerror=alert(1)>')}`));
  await expect(page.getByLabel(reviews[0]!.code)).toHaveValue('"><img src=x onerror');
  await expect(page.locator('#review-form img')).toHaveCount(0);
  expect(sent).toEqual([]);
});
