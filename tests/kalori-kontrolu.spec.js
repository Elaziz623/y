const { test, expect } = require('./fixtures');

// Vücut › Kalori kontrolü: son 21 günün yemek günlüğü + tartı eğiliminden harcama tahmini ve kalori aralığı önerisi.
const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const PAZARTESI = new Date(2026, 11, 14, 12, 0, 0);
const CUT = { goalLo: 76, goalHi: 78, kcalLo: 2200, kcalHi: 2400, protLo: 150, protHi: 170, lossLo: 0.5, lossHi: 0.7 };
// gun gün geriye: her gün tartı (kg0'dan günde adim kadar), kayitli gün sayısı kadar günlük kcal kaydı (bugün hariç)
const kur = (page, cfg, { kg0 = 84, adim = -0.04, gun = 28, kcal = 2300, kayit = 21, tartiSon = 0 } = {}) =>
  page.evaluate(([c, o]) => {
    const w = [], log = {};
    for (let i = o.gun - 1; i >= o.tartiSon; i--) w.push({ d: fmt(new Date(2026, 11, 14 - i)), kg: Math.round((o.kg0 + o.adim * (o.gun - 1 - i)) * 100) / 100 });
    for (let i = 1; i <= o.kayit; i++) log[fmt(new Date(2026, 11, 14 - i))] = [{ id: 'x' + i, n: 'Gün', q: 1, kcal: o.kcal, p: 150, c: null, f: null, src: 'man', t: 0 }];
    S.cfg = c; S.w = w; S.log = log; save();
  }, [cfg, { kg0, adim, gun, kcal, kayit, tartiSon }]);

test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(PAZARTESI); await page.goto('/#kilo'); });

test('harcamayı tahmin eder, aralık önerir ve tek dokunuşla uygular (geri alınabilir)', async ({ page }) => {
  // Haftada −0,28 kg ile 2300 kcal → harcama ≈ 2300 + 0,04×7700 ≈ 2610; hedef −0,6 kg/hafta → ≈ 1950
  await kur(page, CUT);
  await expect(page.locator('#kkCard')).toBeVisible();
  await expect(page.locator('#kkTxt')).toContainText('21 günde ortalama 2.300 kcal yedin, kilon haftada −0,3 kg değişti. Tahmini günlük harcaman: ~2.600 kcal.');
  await expect(page.locator('#kkOner')).toContainText('1.850–2.050 kcal');
  await expect(page.locator('#kkOner')).toContainText('Şu an: 2.200–2.400 kcal');
  // Kapalı başlık öneriyi söyler
  await expect(page.locator('#kkS')).toHaveText('Önerilen: 1.850–2.050 kcal');
  await expect(page.locator('#kkS')).toBeVisible();
  await page.click('#kkCard summary');
  await page.click('#kkUse');
  expect(await page.evaluate(() => [S.cfg.kcalLo, S.cfg.kcalHi, S.cfg.protLo, S.cfg.goalHi])).toEqual([1850, 2050, 150, 78]);
  await expect(page.locator('#kkUse')).toBeHidden();
  await expect(page.locator('#kkOner')).toBeVisible();
  await expect(page.locator('#kkS')).toHaveText('Kalori aralığın uygun');
  await expect(page.locator('#kkOner')).toContainText('uygun. Böyle devam.');
  await page.click('#undoB');
  expect(await page.evaluate(() => [S.cfg.kcalLo, S.cfg.kcalHi])).toEqual([2200, 2400]);
});

test('karbonhidrat hedefi varsa kalori farkıyla birlikte kayar', async ({ page }) => {
  await kur(page, Object.assign({}, CUT, { kcalLo: 1600, kcalHi: 1800, carbLo: 150, carbHi: 200 }), { adim: -0.02, kcal: 2400 });
  // harcama ≈ 2400 + 154 ≈ 2554 → hedef −0,6 → ≈ 1894 → 1800–2000; fark +200 kcal = +50 g karb.
  await expect(page.locator('#kkOner')).toContainText('1.800–2.000 kcal');
  await page.click('#kkCard summary');
  await page.click('#kkUse');
  expect(await page.evaluate(() => [S.cfg.kcalLo, S.cfg.kcalHi, S.cfg.carbLo, S.cfg.carbHi])).toEqual([1800, 2000, 200, 250]);
});

test('kas kazanmada artış hedefine göre önerir', async ({ page }) => {
  const BULK = Object.assign({}, CUT, { mode: 'bulk', goalLo: 80, goalHi: 82, lossLo: 0, lossHi: 0, gainLo: 0.2, gainHi: 0.4, kcalLo: 2600, kcalHi: 2800 });
  await kur(page, BULK, { kg0: 70, adim: 0, kcal: 2500 });
  await expect(page.locator('#kkTxt')).toContainText('kilon haftada 0,0 kg değişti. Tahmini günlük harcaman: ~2.500 kcal.');
  await expect(page.locator('#kkOner')).toContainText('Haftada +0,3 kg için önerilen: 2.750–2.950 kcal.');
});

test('aralık zaten uygunsa düğme çıkmaz', async ({ page }) => {
  await kur(page, Object.assign({}, CUT, { kcalLo: 1850, kcalHi: 2050 }));
  await page.click('#kkCard summary');
  await expect(page.locator('#kkOner')).toContainText('Böyle devam.');
  await expect(page.locator('#kkUse')).toBeHidden();
});

test('eksik günlük, az tartı ya da eski tartıda sayı uydurulmaz', async ({ page }) => {
  await kur(page, CUT, { kayit: 6 });
  await expect(page.locator('#kkTxt')).toHaveText('Kalori kontrolü için son 3 haftada en az 10 günün tüm öğünlerini günlüğe yaz (şu an 6 gün).');
  await expect(page.locator('#kkS')).toHaveText('Tahmin için daha çok kayıt gerekli');
  await page.click('#kkCard summary');
  await expect(page.locator('#kkTxt')).toBeVisible();
  await expect(page.locator('#kkUse')).toBeHidden();
  // 800 kcal altındaki günler eksik sayılır
  await kur(page, CUT, { kcal: 600 });
  await expect(page.locator('#kkTxt')).toContainText('(şu an 0 gün)');
  await kur(page, CUT, { gun: 7 });
  await expect(page.locator('#kkTxt')).toHaveText('Kalori kontrolü için son 4 haftada en az 2 haftaya yayılan tartı gerekli.');
  await kur(page, CUT, { tartiSon: 10 });
  await expect(page.locator('#kkTxt')).toHaveText('Kalori kontrolü için yeni bir tartı gir.');
  await expect(page.locator('#kkS')).toHaveText('Yeni bir tartı gerekli');
  // Kayıtlar tam ama sonuç olanaksız: başlık kayıt eksik demez
  await kur(page, CUT, { kg0: 100, adim: -0.5 });
  await expect(page.locator('#kkTxt')).toContainText('Tahmini harcama tutarsız çıktı');
  await expect(page.locator('#kkS')).toHaveText('Tahmin tutarsız çıktı');
  expect(await page.evaluate(() => [S.cfg.kcalLo, S.cfg.kcalHi])).toEqual([2200, 2400]);
});

test('hiç tartı yoksa kart gizli', async ({ page }) => {
  await kur(page, CUT, { gun: 0 });
  await expect(page.locator('#kkCard')).toBeHidden();
});

test('hesap yapılabiliyorsa Plan’daki sabit kalori öğütleri gizlenir, yapılamıyorsa durur', async ({ page }) => {
  const git = () => page.evaluate(() => { location.hash = 'plan'; });
  await kur(page, CUT, { kayit: 6 });
  await git();
  await page.click('#planRD summary');
  await expect(page.locator('#planRS')).toHaveText('Kaloriyi ne zaman değiştireceğin');
  await expect(page.locator('#planR li')).toHaveCount(5);
  await expect(page.locator('#planR')).toContainText('150–200 kcal azalt');
  // cut, bulk ve koru: kalori öğütleri gider, diğerleri kalır
  for (const [mode, n] of [['cut', 2], ['bulk', 3], ['koru', 3]]) {
    await kur(page, Object.assign({}, CUT, { mode }));
    await expect(page.locator('#planRS')).toHaveText('Kalori önerin: Vücut › Kalori kontrolü');
    await expect(page.locator('#planR li')).toHaveCount(n);
    await expect(page.locator('#planR')).not.toContainText(/\d kcal/);
    await expect(page.locator('#planR')).toContainText('Ayda bir bel çevreni ölç');
  }
});
