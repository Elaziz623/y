// Herkese açık gizlilik sayfası: Hesap'tan açılır, geri dönülür, kimsenin adresi görünmez.
const { test, expect } = require('./fixtures');

test.use({ state: { user: { uid: 'u-deneme', email: 'deneme@test.com', emailVerified: true, password: 'dogru123' } } });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('Hesap ekranından açılır, ekrana sığar, Hesap\'a geri dönülür; yarım mesaj kaybolmaz', async ({ page }) => {
  await page.goto('/#hesap');
  await page.click('#repCard summary');
  await page.fill('#repText', 'Yarım kalan mesajım');
  await page.click('#s-hesap a[href="gizlilik.html"]');
  await expect(page).toHaveURL(/gizlilik\.html$/);
  await expect(page.locator('h1')).toHaveText('Gizlilik');
  await expect(page.locator('h2')).toContainText(['Neyi saklıyoruz?']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  // Geliştiricinin adresi görünmez; ulaşma yolu "Bize yaz"
  await expect(page.locator('body')).not.toContainText('@');
  await page.click('a[aria-label="Hesap ekranına dön"]');
  await expect(page.locator('#s-hesap')).toBeVisible();
  await expect(page.locator('#repText')).toHaveValue('Yarım kalan mesajım');
  await page.click('#repGo');
  await expect(page.locator('#repMsg')).toContainText('gönderildi');
  await page.reload();
  await expect(page.locator('#accMail')).toHaveText('deneme@test.com');
  await expect(page.locator('#repText')).toHaveValue('');
});
