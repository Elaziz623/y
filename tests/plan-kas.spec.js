// Plan: haftalık programda kas grubu başına set. Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, hedef: true } });

test('örnek planda kas grubu setleri, az/çok etiketi, planda olmayan grup', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#plan');
  const box = page.locator('#planKas');
  await expect(box).toBeVisible();
  // Kapalı başlıkta az olanlar yazar; dokununca liste açılır
  await expect(page.locator('#planKasS')).toContainText('Az: ');
  await expect(page.locator('#planKasS')).toContainText('Baldır');
  await expect(page.locator('#planKasB')).toBeHidden();
  await box.locator('summary').click();
  await expect(page.locator('#planKasB')).toBeVisible();
  const row = g => box.locator('.kasr').filter({ has: page.locator('span:text-is("' + g + '")') });
  // Örnek plan: Upper A + Upper B → göğüs: bench 4 + incline 4 + dips 3 = 11
  await expect(row('Göğüs')).toContainText('11 set');
  await expect(row('Baldır')).toContainText('8 set · az');
  // Tek antrenmanlık plan: planda olmayanlar listelenir
  await page.evaluate(() => {
    S.cfg = Object.assign({}, S.cfg, { saved: 1, days: { 0: '', 1: 'a', 2: '', 3: 'a', 4: '', 5: 'a', 6: '' },
      workouts: { a: { n: 'Tüm vücut', s: '', x: [['Bench press', 8, '8'], ['Squat', 3, '8']] } } });
    save();
  });
  await expect(row('Göğüs')).toContainText('24 set · çok');
  await expect(row('Bacak')).toContainText('9 set · az');
  await expect(box).toContainText('Planında olmayan: Sırt, Omuz, Kol, Kalça ve arka bacak, Baldır, Karın.');
  // Hiç antrenman günü yoksa kart gizli
  await page.evaluate(() => { S.cfg = Object.assign({}, S.cfg, { days: { 0: '', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' } }); save(); });
  await expect(box).toBeHidden();
});

test('örnek planda "Yeni program", kendi planında "Planımı düzenle" öne çıkar', async ({ page }) => {
  await page.goto('/#plan');
  await expect(page.locator('#planOr')).toBeVisible();
  await expect(page.locator('#planYeni')).toHaveClass(/\bbtn\b/);
  await page.evaluate(() => { S.cfg = Object.assign({}, S.cfg, { saved: 1 }); save(); });
  await expect(page.locator('#planOr')).toBeHidden();
  await expect(page.locator('#planEd')).toHaveClass(/\bbtn\b/);
  await expect(page.locator('#planYeni')).not.toHaveClass(/\bbtn\b/);
  await expect(page.locator('#planR')).toBeHidden();
  await page.click('#planRD summary');
  await expect(page.locator('#planR')).toBeVisible();
});
