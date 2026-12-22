// Kilo grafiği: hedef çok uzaktaysa eksen tartılara göre kurulur (çizgi okunur), hedef yazıyla ve yönüyle gösterilir.
const { test, expect } = require('./fixtures');

test.use({ viewport: { width: 360, height: 760 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' } } });
test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });

const kur = async (page, goalLo, goalHi, kgs) => {
  await page.clock.setFixedTime(new Date(2026, 11, 10, 12, 0, 0));
  await page.goto('/#kilo');
  await page.evaluate(([goalLo, goalHi, kgs]) => { S.cfg = { goalLo, goalHi }; S.w = kgs.map((kg, i) => ({ d: '2026-12-0' + (i + 1), kg })); save(); }, [goalLo, goalHi, kgs]);
};
const yukseklik = page => page.locator('#chart circle').evaluateAll(l => { const y = l.map(c => +c.getAttribute('cy')); return Math.max(...y) - Math.min(...y); });

test('hedef uzaktaysa çizgi grafiği doldurur, hedef aşağı okla yazar', async ({ page }) => {
  await kur(page, 72, 74, [92.4, 92, 91.5, 91, 90.4]);
  await expect(page.locator('#chart rect')).toHaveCount(0);
  await expect(page.locator('#chart .uzak')).toHaveText('Hedef 72–74 kg ↓');
  await expect(page.locator('#bandW')).toBeHidden();
  const h = await page.locator('#chart').evaluate(s => s.clientHeight);
  expect(await yukseklik(page)).toBeGreaterThan(h * 0.3);
});

test('hedef yukarıda ve uzaktaysa ok yukarı', async ({ page }) => {
  await kur(page, 80, 80, [60, 60.4, 60.9]);
  await expect(page.locator('#chart .uzak')).toHaveText('Hedef 80 kg ↑');
});

test('hedef yakınsa bant eskisi gibi görünür, tarihler dar telefonda da yazar', async ({ page }) => {
  await kur(page, 72, 74, [76.4, 76, 75.5]);
  await expect(page.locator('#chart rect')).toHaveCount(1);
  await expect(page.locator('#chart .uzak')).toHaveCount(0);
  await expect(page.locator('#bandW')).toBeVisible();
  await expect(page.locator('#chart text').last()).toHaveText('3 Ara Per');
});
