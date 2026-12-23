// Hesap › Kullanımım: ekran ve düğme kullanımı sadece bu cihazda (localStorage y-kullanim) sayılır, hiçbir yere gönderilmez.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
test.use({ state: { user: RECEP } });

test('açılan ekranlar ve basılan düğmeler sayılır, Hesap ekranında görünür, sıfırlanır', async ({ page, context }) => {
  const disari = [];
  page.on('request', r => { if (/y-kullanim|kullanim/i.test(r.postData() || '')) disari.push(r.url()); });
  await page.goto('/#ana');
  await page.evaluate(() => { location.hash = 'plan'; });
  await expect(page.locator('#v-plan')).toHaveClass(/on/);
  await page.evaluate(() => { location.hash = 'takvim'; });
  await expect(page.locator('#v-takvim')).toHaveClass(/on/);
  await page.evaluate(() => { location.hash = 'plan'; });
  await expect(page.locator('#v-plan')).toHaveClass(/on/);
  const o = await page.evaluate(() => JSON.parse(localStorage.getItem('y-kullanim')));
  expect(o.e['#plan']).toBe(2);
  expect(o.e['#takvim']).toBe(1);

  await page.goto('/#hesap');
  await expect(page.locator('#kulEkran li').first()).toContainText('Y Fit · Plan');
  await expect(page.locator('#kulEkran li').first()).toContainText('2');
  await expect(page.locator('#kulEkran')).toContainText('Y Takvim · Takvim');

  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.click('#kulCard summary');
  await page.click('#kulKopya');
  await expect(page.locator('#kulMsg')).toContainText('Kopyalandı');
  const txt = await page.evaluate(() => navigator.clipboard.readText());
  expect(txt).toContain('Y Fit · Plan: 2');
  // Düğme basışları da sayılır (Kopyala düğmesi)
  await page.evaluate(() => { location.hash = 'ana'; });
  await page.evaluate(() => { location.hash = 'hesap'; });
  await expect(page.locator('#kulBtn')).toContainText('Kopyala');

  await page.click('#kulSil');
  await expect(page.locator('#kulMsg')).toContainText('tekrar dokun');
  await page.click('#kulSil');
  await expect(page.locator('#kulMsg')).toContainText('sıfırlandı');
  await expect(page.locator('#kulEkran')).toContainText('Henüz kayıt yok');
  expect(disari, 'kullanım bilgisi hiçbir yere gönderilmemeli').toEqual([]);
});

test('bozuk kayıt uygulamayı bozmaz, sayaç baştan başlar', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('y-kullanim', '{bozuk'));
  await page.goto('/#hesap');
  await expect(page.locator('#kulEkran')).toContainText('Hesap');
});
