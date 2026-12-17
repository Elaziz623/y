// Beslenme › Yemeklerim › "Tarif oluştur": malzemeler × porsiyon, toplam ÷ tarif porsiyonu, normal yemek olarak kaydedilir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('tarif oluşturulur, 1 porsiyonu hesaplanır, Yemeklerime eklenir', async ({ page }) => {
  await page.goto('/#menu');
  await page.evaluate(() => {
    S.foods = [
      { id: 'y', n: 'Yulaf <b>', d: '', kcal: 150, p: 5, c: 27, f: 3 },
      { id: 's', n: 'Süt', d: '', kcal: 120, p: 8, c: null, f: null },
      { id: 'm', n: 'Muz', d: '', kcal: 100, p: 1, c: 25, f: 0 }
    ];
    save();
  });
  await page.click('[data-add="fav"]');
  await page.click('#favTarif');
  await expect(page.locator('#tL li')).toHaveCount(3);
  await page.click('#tGo');
  await expect(page.locator('#tErr')).toHaveText('Tarifin adını yaz.');
  await page.fill('#tN', 'Yulaf lapası');
  await page.click('#tGo');
  await expect(page.locator('#tErr')).toHaveText('En az bir malzemeye porsiyon yaz.');
  const q = n => page.locator('#tL li').filter({ hasText: n }).locator('.tq');
  await q('Yulaf').fill('2');
  await q('Süt').fill('1,5');
  await q('Muz').fill('1');
  // Toplam: 300 + 180 + 100 = 580 kcal, 10 + 12 + 1 = 23 g protein; 2 porsiyon
  await page.fill('#tP', '2');
  await expect(page.locator('#tSum')).toHaveText('3 malzeme. 1 porsiyon: 290 kcal · 12 g protein');
  // Arama süzer
  await page.fill('#tQ', 'muz');
  await expect(page.locator('#tL li:visible')).toHaveCount(1);
  await page.click('#tGo');
  await expect(page.locator('#favL')).toBeVisible();
  const f = await page.evaluate(() => S.foods.find(x => x.n === 'Yulaf lapası'));
  expect(f).toMatchObject({ kcal: 290, p: 12, c: 40, f: 3 });
  expect(f.d).toBe('Tarif: Yulaf <b> ×2, Süt ×1,5, Muz ×1');
  await expect(page.locator('#favL li').filter({ hasText: 'Yulaf lapası' })).toContainText('Tarif: Yulaf <b> ×2');
});

test('Yemeklerim boşken açıklama ve kapalı düğme', async ({ page }) => {
  await page.goto('/#menu');
  await page.evaluate(() => { S.foods = []; S.cfg = Object.assign({}, S.cfg, { meals: [] }); save(); });
  await page.click('[data-add="fav"]');
  await page.click('#favTarif');
  await expect(page.locator('#fPanel')).toContainText('Önce malzemeleri Yemeklerime kaydet');
  await expect(page.locator('#tGo')).toBeDisabled();
});
