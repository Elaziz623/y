// Antrenman geçmişi › "Haftalık hacim": son 8 haftanın kg × tekrar toplamı, sütun grafik. Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('son 8 hafta hacmi, bu hafta farkı, tekrar yoksa gizli', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#gecmis');
  const box = page.locator('#ghHac');
  await expect(box).toBeHidden();
  // tekrar yazılmamış antrenman: kart yine gizli
  await page.evaluate(() => { S.sets = { '2026-12-08': { 'Bench press': [true] } }; S.body = { '2026-12-08': { ag: { 'Bench press': 70 } } }; save(); });
  await expect(page.locator('#ghList .gh')).toHaveCount(1);
  await expect(box).toBeHidden();
  await page.evaluate(() => {
    S.sets = {
      '2026-09-01': { 'Bench press': [true] },          // 8 haftadan eski: sayılmaz
      '2026-12-01': { 'Bench press': [true, false] },  // geçen hafta: 60×10 = 600 (işaretsiz set sayılmaz)
      '2026-12-08': { 'Bench press': [true, true] },   // bu hafta: 70×6 + 70×5 = 770
    };
    S.body = {
      '2026-09-01': { ag: { 'Bench press': 50 }, rp: { 'Bench press': [10] } },
      '2026-12-01': { ag: { 'Bench press': 60 }, rp: { 'Bench press': [10, 10] } },
      '2026-12-08': { ag: { 'Bench press': 70 }, rp: { 'Bench press': [6, 5] } },
    };
    save();
  });
  await expect(box).toBeVisible();
  await expect(box).toContainText('Bu hafta 770 kg, geçen hafta 600 kg');
  await box.locator('summary').click();
  const cols = box.locator('.fwc');
  await expect(cols).toHaveCount(8);
  await expect(cols.nth(7)).toContainText('770');
  await expect(cols.nth(7)).toContainText('Bu');
  await expect(cols.nth(6)).toContainText('600');
  await expect(cols.nth(6)).toContainText('30 Kas');
  await expect(cols.nth(0).locator('.fwv')).toHaveText('');
  // hareket seçilince gizlenir
  await page.locator('#ghList [data-ghx="Bench press"]').first().click();
  await expect(box).toBeHidden();
});
