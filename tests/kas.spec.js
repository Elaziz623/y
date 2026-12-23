// Antrenman geçmişi › "Son 7 gün kas grupları": grup başına set ve son gün; çalışılmayan gruplar. Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('son 7 günün kas grupları, bilinmeyen ad tahmini ve 7 günden eskiler hariç', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#gecmis');
  await page.evaluate(() => {
    S.sets = {
      '2026-12-09': { 'Bench press': [true, true, true], Plank: [true, true] },
      '2026-12-07': { 'Incline dumbbell press': [true, true], 'Lat pulldown': [true, true, true], 'Cable chest fly <x>': [true] },
      '2026-12-02': { Squat: [true, true, true] }, // 7 günden eski
      '2026-12-08': { 'Garip hareket': [true] } // tahmin edilemez
    };
    save();
  });
  const box = page.locator('#ghKas');
  await expect(box).toBeVisible();
  await expect(page.locator('#ghKasS')).toHaveText('3 grup çalıştın, 5 grup eksik');
  await box.locator('summary').click();
  const row = g => box.locator('.kasr').filter({ hasText: g });
  await expect(row('Göğüs')).toContainText('6 set · bugün');
  await expect(row('Sırt')).toContainText('3 set · 2 gün önce');
  await expect(row('Karın')).toContainText('2 set · bugün');
  await expect(box.locator('.kasr')).toHaveCount(3);
  await expect(box).toContainText('Son 7 günde çalışmadığın: Omuz, Kol, Bacak, Kalça ve arka bacak, Baldır');
  // Hareket seçilince kart gizlenir
  await page.locator('[data-ghx="Bench press"]').click();
  await expect(box).toBeHidden();
});
