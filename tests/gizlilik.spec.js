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
  await page.click('a[aria-label="Geri"]');
  await expect(page.locator('#s-hesap')).toBeVisible();
  await expect(page.locator('#repText')).toHaveValue('Yarım kalan mesajım');
  await page.click('#repGo');
  await expect(page.locator('#repMsg')).toContainText('gönderildi');
  await page.reload();
  await expect(page.locator('#accMail')).toHaveText('deneme@test.com');
  await expect(page.locator('#repText')).toHaveValue('');
});

test('durum çubuğu başlık bandıyla aynı renkte: sistem koyuyken, Y\'de koyu ya da açık seçilince', async ({ page }) => {
  const renkler = () => page.evaluate(() => [document.querySelector('meta[name=theme-color]').content, getComputedStyle(document.querySelector('.hd')).backgroundColor, getComputedStyle(document.querySelector('.hd')).backgroundImage]);
  const ACIK = 'rgb(109, 40, 217)', KOYU = 'rgb(76, 29, 149)';
  for (const [sistem, secim, renk] of [['light', '', ACIK], ['dark', '', KOYU], ['light', 'dark', KOYU], ['dark', 'light', ACIK]]) {
    await page.emulateMedia({ colorScheme: sistem });
    await page.goto('/gizlilik.html');
    await page.evaluate(s => s ? localStorage.setItem('y-tema', s) : localStorage.removeItem('y-tema'), secim);
    await page.reload();
    await expect.poll(renkler, sistem + ' ' + secim).toEqual([renk, renk, 'none']);
  }
  // Sayfa açıkken telefon koyuya geçerse
  await page.evaluate(() => localStorage.removeItem('y-tema'));
  await page.emulateMedia({ colorScheme: 'light' });
  await page.reload();
  await expect.poll(renkler).toEqual([ACIK, ACIK, 'none']);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(renkler).toEqual([KOYU, KOYU, 'none']);
});
