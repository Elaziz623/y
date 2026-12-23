const { test, expect } = require('./fixtures');

// Vücut › Aylık özet: ayın antrenman günü/set, tartı ortalaması ve değişim, beslenme günlüğü ortalaması; ‹ › ile aylar. Veri yazmaz.
const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const PERSEMBE = new Date(2026, 11, 10, 12, 0, 0);
const e = (kcal, p) => [{ id: 'x' + kcal, n: 'Yemek', q: 1, kcal, p, src: 'man', t: 1 }];

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('veri yoksa gizli; bu ay ve önceki ay, değişim, düğmeler', async ({ page }) => {
  await page.clock.setFixedTime(PERSEMBE);
  await page.goto('/#kilo');
  await expect(page.locator('#aoCard')).toBeHidden();
  await page.evaluate(([a, b]) => {
    S.body = { '2026-12-02': { ag: { Squat: 60 }, rp: { Squat: [5, 5, 8] } } }; // 3. set işaretli değil → 60 × 10 = 600
    S.sets = { '2026-12-02': { Squat: [true, true, false] }, '2026-12-05': { Bench: [true] }, '2026-12-06': { Bench: [false] }, '2026-11-20': { Squat: [true] } };
    S.w = [{ d: '2026-11-10', kg: 82 }, { d: '2026-11-20', kg: 81 }, { d: '2026-12-03', kg: 80.6 }, { d: '2026-12-09', kg: 80 }];
    S.log = { '2026-12-01': a, '2026-12-08': b, '2026-12-09': [] };
    save();
  }, [e(2000, 140), e(2400, 160)]);
  const box = page.locator('#aoCard');
  await expect(box).toBeVisible();
  await expect(page.locator('#aoAy')).toHaveText('Aralık 2026');
  await expect(box).toContainText('2 gün · 3 set · 600 kg hacim');
  await expect(box).toContainText('80,3 kg · 2 tartı · önceki aya göre −1,2 kg');
  await expect(box).toContainText('2 gün · ort. 2.200 kcal, 150 g protein');
  await expect(page.locator('#aoNext')).toBeDisabled();
  await page.locator('#aoCard summary').click();
  await page.locator('#aoPrev').click();
  await expect(page.locator('#aoAy')).toHaveText('Kasım 2026');
  await expect(box).toContainText('1 gün · 1 set');
  await expect(box.locator('li').first()).not.toContainText('hacim');
  await expect(box).toContainText('81,5 kg · 2 tartı');
  await expect(box.locator('li').nth(2)).toContainText('Yok');
  await expect(page.locator('#aoPrev')).toBeDisabled();
});
