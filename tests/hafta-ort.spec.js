const { test, expect } = require('./fixtures');

// Vücut › Haftalık ortalamalar: Pazartesi–Pazar ortalaması, önceki haftaya göre değişim, hedef hızındaysa "Hedefte". Veri yazmaz.
const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const PERSEMBE = new Date(2026, 11, 10, 12, 0, 0);
const CUT = { goalLo: 76, goalHi: 78, kcalLo: 2000, kcalHi: 2200, protLo: 150, protHi: 170, lossLo: 0.5, lossHi: 0.7 };
const kur = (page, cfg, w) => page.evaluate(([c, w]) => { S.cfg = c; S.w = w; save(); }, [cfg, w]);

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(PERSEMBE); await page.goto('/#kilo'); });

test('tek hafta varsa gizli; haftalar yeniden eskiye, değişim ve hedefte etiketi', async ({ page }) => {
  await kur(page, CUT, [{ d: '2026-12-08', kg: 80 }, { d: '2026-12-10', kg: 80.4 }]);
  await expect(page.locator('#wWk')).toBeHidden();
  await kur(page, CUT, [
    { d: '2026-11-17', kg: 84 }, // 16 Kas haftası
    { d: '2026-11-30', kg: 81.2 }, { d: '2026-12-05', kg: 80.8 }, // 30 Kas haftası: 81,0 (önceki hafta bitişik değil)
    { d: '2026-12-08', kg: 80 }, { d: '2026-12-10', kg: 80.8 } // 7 Ara haftası: 80,4 → −0,6 (hedef 0,5–0,7)
  ]);
  const li = page.locator('#wWkL li');
  await expect(li).toHaveCount(3);
  await expect(li.nth(0)).toContainText('7 Ara haftası · 2 tartı');
  await expect(li.nth(0)).toContainText('Hedefte80,4 kg −0,6');
  await expect(li.nth(1)).toContainText('81,0 kg −3,0');
  await expect(li.nth(1).locator('.wlo')).toHaveCount(0);
  await expect(li.nth(2)).toContainText('84,0 kg');
  await expect(page.locator('#wWkT')).toContainText('Hedef hızın: haftada 0,5–0,7 kg kayıp.');
  // Kas kazanmada artış hızı; aralık yoksa hedef yazmaz
  await kur(page, { ...CUT, mode: 'bulk', goalLo: 85, goalHi: 88, lossLo: 0, lossHi: 0, gainLo: 0.2, gainHi: 0.4 }, [{ d: '2026-12-01', kg: 81 }, { d: '2026-12-08', kg: 81.3 }]);
  await expect(page.locator('#wWkL li').first()).toContainText('Hedefte81,3 kg +0,3');
  await expect(page.locator('#wWkT')).toContainText('haftada 0,2–0,4 kg artış.');
  await kur(page, { ...CUT, mode: 'bulk', goalLo: 85, goalHi: 88, lossLo: 0, lossHi: 0 }, [{ d: '2026-12-01', kg: 81 }, { d: '2026-12-08', kg: 81.3 }]);
  await expect(page.locator('#wWkT')).toHaveText('Değişim: bir önceki haftanın ortalamasına göre.');
  // Korumada hedef etiketi yok
  await kur(page, { ...CUT, mode: 'koru', lossLo: 0, lossHi: 0 }, [{ d: '2026-12-01', kg: 81 }, { d: '2026-12-08', kg: 80.4 }]);
  await expect(page.locator('#wWkL .wlo')).toHaveCount(0);
  await expect(page.locator('#wWkT')).toHaveText('Değişim: bir önceki haftanın ortalamasına göre.');
});
