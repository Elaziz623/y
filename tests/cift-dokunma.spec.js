// Formda Kaydet'e çift dokunmak: tek kayıt, tek ekran geri; ekran hızlı değişse de ikinci dokunuş yeni ekranda bir şey açmaz.
const { test, expect } = require('./fixtures');

test.use({ state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' } } });
test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });

const cift = async (page, sel) => {
  const l = page.locator(sel);
  await l.scrollIntoViewIfNeeded();
  const k = await l.boundingBox();
  for (let i = 0; i < 2; i++) await page.touchscreen.tap(k.x + k.width / 2, k.y + k.height / 2);
};

test('Y Takvim: tek etkinlik oluşur, takvimde kalınır', async ({ page }) => {
  await page.goto('/#ana');
  await page.click('#apps a[href="#takvim"]');
  await page.click('#tkEvAdd');
  await page.fill('#tkN', 'Dişçi');
  await cift(page, '#tkForm button[type=submit]');
  await expect(page.locator('#tkList .tkev')).toHaveCount(1);
  await page.waitForTimeout(500);
  await expect(page.locator('#v-takvim')).toBeVisible();
  expect(await page.evaluate(() => Object.keys(TK).length)).toBe(1);
});

test('ekran değişince aynı noktadaki ikinci dokunuş yok sayılır, başka nokta ve sonraki dokunuş çalışır', async ({ page }) => {
  await page.goto('/#ana');
  await page.click('#apps a[href="#takvim"]');
  await page.click('#tkEvAdd');
  await expect(page.locator('#v-etkinlik')).toBeVisible();
  const say = () => page.evaluate(() => window.__n);
  await page.evaluate(() => { window.__n = 0; document.addEventListener('click', () => window.__n++); });
  await page.touchscreen.tap(200, 5);
  expect(await say()).toBe(1);
  await page.evaluate(() => { navDone('takvim'); });
  await expect(page.locator('#v-takvim')).toBeVisible();
  await page.touchscreen.tap(202, 6);
  expect(await say()).toBe(1);
  await page.touchscreen.tap(100, 5);
  expect(await say()).toBe(2);
  await page.touchscreen.tap(200, 5); // arada başka yere dokundu: çift dokunma değil
  expect(await say()).toBe(3);
});
