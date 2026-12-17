// Beslenme "Kayıt serisi" ve Antrenman geçmişi "Bu hafta: N / M antrenman". Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');
const e = n => [{ id: 'x' + n, n: 'Yumurta', q: 1, kcal: 150, p: 12, src: 'man', t: 1 }];

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('kayıt serisi: bugün boşsa dünden sayılır, boşluk seriyi keser, 2 günden azsa gizli', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#menu');
  const sr = page.locator('#fStreak');
  await page.evaluate(([a]) => { S.log = { '2026-12-08': a, '2026-12-07': a, '2026-12-06': a, '2026-12-04': a }; save(); }, [e(1)]);
  await expect(sr).toHaveText('Kayıt serisi: 3 gün üst üste günlük tuttun.');
  await page.evaluate(([a]) => { S.log['2026-12-09'] = a; save(); }, [e(2)]);
  await expect(sr).toHaveText('Kayıt serisi: 4 gün üst üste günlük tuttun.');
  await page.evaluate(() => { S.log = { '2026-12-09': S.log['2026-12-09'] }; save(); });
  await expect(sr).toBeHidden();
});

test('geçmiş: bu haftaki plan günlerinden kaçı yapıldı', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#gecmis');
  // Örnek plan: Salı, Çarşamba, Cuma, Cumartesi (4 gün). Pazartesi plan dışı, Salı ve Çarşamba yapıldı.
  await page.evaluate(() => { S.sets = { '2026-12-07': { Squat: [true] }, '2026-12-08': { 'Bench press': [true] }, '2026-12-09': { Squat: [true] }, '2026-12-01': { Squat: [true] } }; save(); });
  await expect(page.locator('#ghSum')).toContainText('Bu hafta: 2 / 4 antrenman. Seri: 2 hafta üst üste antrenman yaptın.');
  // Arada boş hafta varsa seri orada biter; tek hafta seri sayılmaz
  await page.evaluate(() => { S.sets['2026-11-18'] = { Squat: [true] }; save(); });
  await expect(page.locator('#ghSum')).toContainText('Seri: 2 hafta');
  await page.evaluate(() => { S.sets['2026-11-24'] = { Squat: [true] }; save(); });
  await expect(page.locator('#ghSum')).toContainText('Seri: 4 hafta');
  await page.evaluate(() => { S.sets = { '2026-12-09': { Squat: [true] } }; save(); });
  await expect(page.locator('#ghSum')).not.toContainText('Seri');
});
