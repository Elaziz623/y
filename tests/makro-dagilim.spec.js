// Beslenme: günün kalorisinin protein/karbonhidrat/yağ dağılımı (%). Sadece gösterim.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('dağılım sadece karb/yağ bilgisi olan kayıtlardan', async ({ page }) => {
  await page.clock.install({ time: WED });
  await page.goto('/#menu');
  const pct = page.locator('#fPct');
  await expect(pct).toBeHidden();
  // sadece protein bilgisi: dağılım yok
  await page.evaluate(() => { S.log = { '2026-12-09': [{ id: 'a', n: 'Ekmek', q: 1, kcal: 300, p: 10, src: 'man', t: 1 }] }; save(); });
  await expect(page.locator('#fList li.fe')).toHaveCount(1);
  await expect(pct).toBeHidden();
  // 50 g protein (200) + 100 g karb (400) + 20 g yağ (180) = 780 → %26 · %51 · %23
  await page.evaluate(() => { S.log['2026-12-09'].push({ id: 'b', n: 'Tavuk pilav', q: 1, kcal: 780, p: 50, c: 100, f: 20, src: 'man', t: 2 }); save(); });
  await expect(pct).toHaveText('Dağılım: protein %26 · karbonhidrat %51 · yağ %23');
});
