// Ortak görünüm: boş ekranlarda uygulamanın simgesi, dokunulan satırın tepkisi, kapalı başlıkların aynı boyda olması.
const { test, expect } = require('./fixtures');

const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const user = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test.describe('boş', () => {
  test.use({ state: { user } });
  test('boş ekranlarda uygulamanın simgesi görünür', async ({ page }) => {
    for (const h of ['animsatici', 'ders', 'aliskanlik', 'notlar', 'tkliste']) {
      await page.goto('/#' + h);
      await expect(page.locator(`#v-${h} .bosk .boski svg`)).toBeVisible();
    }
  });
  test('kapalı başlıkların yazısı bütün uygulamalarda aynı boyda', async ({ page }) => {
    await page.goto('/#ana');
    const boy = await page.evaluate(() => [...new Set([...document.querySelectorAll('.acl>summary')].map(s => s.firstElementChild.tagName + getComputedStyle(s.firstElementChild).fontSize))]);
    expect(boy).toEqual(['B16px']);
  });
});

test.describe('dolu', () => {
  test.use({ state: { user, docs: {
    'users/u-recep/apps/animsatici': { v: 1, t: 1, r: J({ a: { n: 'Süt al' } }) },
    'users/u-recep/apps/notlar/bolum/1': { t: 1, n: J({ a: { m: 'Not', t: 1 } }) }
  } } });
  test('dokunulan satır rengiyle tepki verir', async ({ page }) => {
    for (const [h, dokun, kart] of [['notlar', '.ynk', '.ynk'], ['animsatici', '#anLs .anlr', '#anLs .anlr']]) {
      await page.goto('/#' + h);
      const renk = () => page.locator(kart).first().evaluate(e => getComputedStyle(e).backgroundColor);
      await expect(page.locator(kart).first()).toBeVisible();
      const once = await renk();
      await page.locator(dokun).first().hover();
      await page.mouse.down();
      expect(await renk()).not.toBe(once);
      await page.mouse.move(0, 0); await page.mouse.up();
    }
  });
});
