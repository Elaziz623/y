// Beslenme › Son 7 gün: Kalori / Protein seçimi. Protein grafiğinde çizgi protein alt sınırı, kırmızı yok. Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP, hedef: true } });

test('protein grafiğine geçiş, değerler ve hedef çizgisi', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#menu');
  const lo = await page.evaluate(() => {
    const k = C(), x = (kcal, p) => [{ id: 'i' + kcal + p, n: 'Yemek', q: 1, kcal, p, src: 'man', t: 1 }];
    S.log = { '2026-12-08': x(k.kcalHi + 500, 152.4), '2026-12-07': x(1500, 90) };
    save();
    return k.protLo;
  });
  await page.click('#fWeekC summary');
  const day = page.locator('[data-fw="2026-12-08"]');
  await expect(page.locator('[data-fwm="k"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(day.locator('i')).toHaveClass(/over/);
  await page.locator('[data-fwm="p"]').click();
  await expect(page.locator('[data-fwm="p"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-fwm="k"]')).toHaveClass('');
  await expect(day.locator('.fwv')).toHaveText('152 g');
  await expect(page.locator('[data-fw="2026-12-07"] .fwv')).toHaveText('90 g');
  await expect(day.locator('i')).not.toHaveClass(/over/);
  await expect(page.locator('#fWeekT')).toContainText(`Çizgi: ${lo} g protein hedefi.`);
  // güne dokununca seçim kalır
  await day.click();
  await expect(page.locator('[data-fwm="p"]')).toHaveClass(/on/);
  await page.locator('[data-fwm="k"]').click();
  await expect(page.locator('#fWeekT')).toContainText('kcal hedef.');
});
