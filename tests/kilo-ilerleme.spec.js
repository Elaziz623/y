const { test, expect } = require('./fixtures');

// Vücut › kilo ilerlemesi ve en düşük tartı: ilk tartıdan 7 günlük ortalamaya değişim, hedefe giden yolun yüzdesi,
// en düşük (kas kazanmada en yüksek) tartı etiketi, yeni en düşük girilince tebrik. Veri yazmaz.
const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const PERSEMBE = new Date(2026, 11, 10, 12, 0, 0);
const CUT = { goalLo: 76, goalHi: 78, kcalLo: 2000, kcalHi: 2200, protLo: 150, protHi: 170, lossLo: 0.5, lossHi: 0.7 };
const kur = (page, cfg, w) => page.evaluate(([c, w]) => { S.cfg = c; S.w = w; save(); }, [cfg, w]);
const W = [{ d: '2026-11-19', kg: 84 }, { d: '2026-12-01', kg: 81 }, { d: '2026-12-05', kg: 80.6 }, { d: '2026-12-10', kg: 81.4 }];

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(PERSEMBE); await page.goto('/#kilo'); });

test('yağ verirken: başlangıçtan değişim, yüzde ve en düşük etiketi', async ({ page }) => {
  await kur(page, CUT, W);
  // 7 gün ort. (4–10 Ara): 80,6 ve 81,4 → 81,0; 84 → 81 = −3 kg; yol 84 → 78 = 6 kg → %50
  await expect(page.locator('#wProgT')).toHaveText('Başlangıçtan bu yana −3,0 kg (84,0 → 81,0, 3 haftada).');
  await expect(page.locator('#wHedS')).toHaveText('Hedefe giden yol: %50 tamam');
  // Kapalıyken yüzde ve çubuk görünür, ayrıntı dokununca açılır
  await expect(page.locator('#wProgB')).toBeVisible();
  await expect(page.locator('#wProgT')).toBeHidden();
  await page.click('#wHed summary');
  await expect(page.locator('#wProgT')).toBeVisible();
  await expect(page.locator('#wProgI')).toHaveAttribute('style', /width: 50%/);
  await expect(page.locator('#wList .wlo')).toHaveCount(1);
  await expect(page.locator('#wList li').filter({ has: page.locator('.wlo') })).toContainText('80,6 kg');
  await expect(page.locator('#wList .wlo')).toHaveText('En düşük');
  await expect(page.locator('#wNew')).toBeHidden();
});

test('yeni en düşük girilince tebrik çıkar, başka sekmeye geçince kaybolur', async ({ page }) => {
  await kur(page, CUT, W);
  await page.fill('#wIn', '81,2'); await page.click('#wForm button');
  await expect(page.locator('#wNew')).toBeHidden();
  await page.fill('#wDate', '2026-12-09');
  await page.fill('#wIn', '80,1'); await page.click('#wForm button');
  await expect(page.locator('#wNew')).toHaveText('Yeni en düşük kilo: 80,1 kg. Tebrikler!');
  await page.click('#cut nav a[data-v="bugun"]');
  await page.click('#cut nav a[data-v="kilo"]');
  await expect(page.locator('#wNew')).toBeHidden();
  await expect(page.locator('#wList li').filter({ has: page.locator('.wlo') })).toContainText('80,1 kg');
});

test('kas kazanmada en yüksek; korumada ilerleme ve etiket yok', async ({ page }) => {
  await kur(page, { ...CUT, mode: 'bulk', goalLo: 80, goalHi: 82, lossLo: 0, lossHi: 0, gainLo: 0.2, gainHi: 0.3 },
    [{ d: '2026-11-19', kg: 74 }, { d: '2026-12-10', kg: 77 }]);
  await expect(page.locator('#wProgT')).toContainText('+3,0 kg');
  await expect(page.locator('#wHedS')).toContainText('%50');
  await expect(page.locator('#wList .wlo')).toHaveText('En yüksek');
  await kur(page, { ...CUT, mode: 'koru', goalLo: 76, goalHi: 80, lossLo: 0, lossHi: 0 }, W);
  await expect(page.locator('#wHedS')).toHaveText('Hedefine varış tahmini');
  await expect(page.locator('#wProgB')).toBeHidden();
  await expect(page.locator('#wProgT')).toHaveJSProperty('hidden', true);
  await expect(page.locator('#wList .wlo')).toHaveCount(0);
});

test('tek tartıda ilerleme gösterilmez; hedefin ötesinden başlayınca yüzde yok', async ({ page }) => {
  await kur(page, CUT, [{ d: '2026-12-10', kg: 80 }]);
  await expect(page.locator('#wHed')).toBeHidden();
  await kur(page, CUT, [{ d: '2026-12-01', kg: 77 }, { d: '2026-12-10', kg: 76.5 }]);
  await expect(page.locator('#wHedS')).toHaveText('Başlangıçtan bu yana değişim');
  await expect(page.locator('#wProgB')).toBeHidden();
});

test('ara hedefler: sıradaki yuvarlak kilo ve geçilenler, çubukta işaretler', async ({ page }) => {
  await kur(page, CUT, W);
  // 84 → 78 (6 kg, 2 kg arayla): 82, 80, 78. Ortalama 81,0 → 82 geçildi, sıradaki 80
  await expect(page.locator('#wProgM')).toHaveText('Sıradaki ara hedef: 80,0 kg (1,0 kg kaldı). Geçtiklerin: 82,0 kg.');
  await expect(page.locator('#wProgK b')).toHaveCount(2);
  // Kas kazanma: 74 → 80 (6 kg): 76, 78, 80; 7 gün ort. 75 → sıradaki 76, geçilen yok
  await kur(page, { ...CUT, mode: 'bulk', goalLo: 80, goalHi: 82, lossLo: 0, lossHi: 0, gainLo: 0.2, gainHi: 0.3 },
    [{ d: '2026-11-19', kg: 74 }, { d: '2026-12-10', kg: 75 }]);
  await expect(page.locator('#wProgM')).toHaveText('Sıradaki ara hedef: 76,0 kg (1,0 kg kaldı).');
  // Hedefe varınca ara hedef satırı yok
  await page.click('#wHed summary');
  await expect(page.locator('#wProgM')).toBeVisible();
  await kur(page, CUT, [{ d: '2026-11-19', kg: 84 }, { d: '2026-12-10', kg: 77.5 }]);
  await expect(page.locator('#wProgM')).toBeHidden();
});
