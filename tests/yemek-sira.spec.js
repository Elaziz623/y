// Beslenme › Yemeklerim: son 30 günde en sık yenen önce, "son 30 günde N gün". Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('sık yenenler başta, eşitse kayıt sırası, arama da aynı sırada', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#menu');
  await page.evaluate(() => {
    const f = (id, n) => ({ id, n, d: '', kcal: 100, p: 10 });
    S.foods = [f('a', 'Yulaf'), f('b', 'Tavuk <b>'), f('c', 'Yoğurt'), f('d', 'Ton balığı')];
    const e = n => ({ id: Math.random().toString(36).slice(2), n, q: 1, kcal: 100, p: 10, src: 'fav', t: 1 });
    S.log = {
      '2026-12-09': [e('tavuk <b>'), e('Tavuk <b>')], // aynı gün iki kez = 1 gün
      '2026-12-08': [e('Tavuk <b>'), e('Yoğurt')],
      '2026-12-01': [e('Yoğurt')],
      '2026-11-05': [e('Ton balığı'), e('Ton balığı')], // 30 günden eski: sayılmaz
    };
    save();
  });
  await page.click('[data-add="fav"]');
  const names = page.locator('#favL li .fl b');
  await expect(names).toHaveText(['Tavuk <b>', 'Yoğurt', 'Yulaf', 'Ton balığı']);
  await expect(page.locator('#favL li').first()).toContainText('son 30 günde 2 gün');
  await expect(page.locator('#favL li', { hasText: 'Yulaf' })).not.toContainText('son 30 günde');
  await expect(page.locator('#favL li', { hasText: 'Ton balığı' })).not.toContainText('son 30 günde');
  await page.locator('#favQ').fill('y');
  await expect(names).toHaveText(['Yoğurt', 'Yulaf']);
});
