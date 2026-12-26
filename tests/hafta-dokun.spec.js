// Beslenme › Son 7 gün: güne dokununca o günün günlüğü açılır; "Hedefte kaldığın gün: N / M". Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, hedef: true } });

test('hedefte kalınan gün sayısı ve güne dokununca o gün açılır', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#menu');
  await page.evaluate(() => {
    const k = C(), x = (kcal, p) => [{ id: 'i' + kcal + p, n: 'Yemek', q: 1, kcal, p, src: 'man', t: 1 }];
    S.log = {
      '2026-12-08': x(Math.round((k.kcalLo + k.kcalHi) / 2), k.protLo),
      '2026-12-07': x(k.kcalHi + 300, k.protLo),
      '2026-12-05': x(k.kcalLo, k.protLo - 1)
    };
    save();
  });
  await expect(page.locator('#fWeekT')).toContainText('Hedefte kaldığın gün: 1 / 3.');
  await expect(page.locator('[data-fw="2026-12-09"]')).toHaveClass(/on/);
  await expect(page.locator('#fWeekS')).toContainText('1 / 3 gün hedefte');
  await page.click('#fWeekC summary');
  await page.locator('[data-fw="2026-12-07"]').click();
  await expect(page.locator('#fDay')).toContainText('7');
  await expect(page.locator('[data-fw="2026-12-07"]')).toHaveClass(/on/);
  await expect(page.locator('#fWeekT')).toContainText('Hedefte kaldığın gün: 1 / 3.');
});
