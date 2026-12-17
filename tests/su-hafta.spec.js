// Beslenme › Su: son 7 günün ortalaması ve hedefe ulaşılan gün. Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('en az 2 gün yazılınca ortalama ve hedef günü', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#menu');
  const w = page.locator('#suW');
  await expect(w).toBeHidden();
  await page.evaluate(() => { S.body = { '2026-12-08': { su: 2500 } }; save(); });
  await expect(page.locator('#suN')).toBeVisible();
  await expect(w).toBeHidden();
  // 7 günden eski sayılmaz; hedef 2,5 L
  await page.evaluate(() => { S.body = { '2026-12-08': { su: 2500 }, '2026-12-05': { su: 1500 }, '2026-12-01': { su: 3000 } }; save(); });
  await expect(w).toHaveText('Son 7 gün: ortalama 2 L · hedefe ulaştığın gün 1 / 2.');
  await page.locator('#suPlus').click(); // bugün 250 ml
  await expect(w).toHaveText('Son 7 gün: ortalama 1,4 L · hedefe ulaştığın gün 1 / 3.');
});
