// Antrenman geçmişi › "Rekorlarım": hareket başına en yüksek kg, tarihi, bu yılın en iyisi. Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('rekorlar en yeniden eskiye, bu yılın en iyisi, ilk 5 ve tümü, dokununca grafik', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#gecmis');
  await expect(page.locator('#ghRek')).toBeHidden();
  await page.evaluate(() => {
    S.sets = { '2026-12-08': { 'Bench press': [true] } };
    S.body = {
      '2025-11-01': { ag: { Squat: 100, 'Bench press': 60 } },
      '2026-03-01': { ag: { Squat: 90, 'Bench press': 65 } },
      '2026-12-08': { ag: { 'Bench press': 70, 'Lat pulldown': 50, 'A <b>': 10, B: 11, C: 12 }, rp: { 'Bench press': [6] } },
      '2026-12-20': { ag: { 'Bench press': 99 } } // gelecekteki gün sayılmaz
    };
    save();
  });
  const box = page.locator('#ghRek');
  await expect(box).toBeVisible();
  await expect(page.locator('#ghRekS')).toHaveText('Son rekor: Bench press 70 kg, 8 Ara');
  await box.locator('summary').click();
  const rows = box.locator('.ghx');
  await expect(rows).toHaveCount(5);
  await expect(rows.first()).toContainText('A <b>');
  await expect(box.locator('[data-ghx="Bench press"]')).toContainText('70 kg · 8 Ara · 1RM ~84 kg');
  await page.locator('#ghRekT').click();
  await expect(rows).toHaveCount(6);
  await expect(box.locator('[data-ghx="Squat"]')).toContainText('100 kg · 1 Kas 2025 · bu yıl 90 kg');
  await expect(page.locator('#ghRekT')).toHaveText('Daha az göster');
  await box.locator('[data-ghx="Squat"]').click();
  await expect(page.locator('#ghEx')).toContainText('Rekor 100 kg');
  await expect(box).toBeHidden();
});
