// Hesap: sık gerekenler (çıkış, görünüm) hemen görünür; az gerekenler kapalı başlıkların altında, dokununca açılır.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.use({ state: { user: RECEP } });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('çıkış ve görünüm açıkta, diğer bölümler kapalı başlar; dokununca açılıp kapanır', async ({ page }) => {
  await page.goto('/#hesap');
  await expect(page.locator('#accOut')).toBeInViewport();
  await expect(page.locator('#temaSeg')).toBeInViewport();
  const bolum = page.locator('#s-hesap details.acl');
  await expect(bolum.locator('summary b')).toHaveText(['Uygulamayı yükle', 'Bize yaz', 'Paylaş', 'Verilerim', 'Kullanımım', 'Hesabı sil']);
  await expect(page.locator('#s-hesap details.acl[open]')).toHaveCount(0);
  await expect(page.locator('#delOpen')).toBeHidden();
  for (const [kart, ic] of [['#instCard', '.instAlt'], ['#repCard', '#repGo'], ['#shareCard', '#shareBtn'], ['#dataCard', '#expBtn'], ['#kulCard', '#kulKopya'], ['#delCard', '#delOpen']]) {
    await page.click(kart + ' summary');
    await expect(page.locator(kart + ' ' + ic)).toBeVisible();
    await page.click(kart + ' summary');
    await expect(page.locator(kart + ' ' + ic)).toBeHidden();
  }
});

test('ekran 360 px telefonda tek ekrana yakın; hesap düğmeleri yan yana, eşit genişlikte', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto('/#hesap');
  await expect(page.locator('#accOut')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(930); // 900 + dil satırı
  const [a, b] = [await page.locator('#accReset').boundingBox(), await page.locator('#accOut').boundingBox()];
  expect(a.y).toBe(b.y);
  expect(Math.abs(a.width - b.width)).toBeLessThan(2);
});

test('"Şifreyi değiştir" ne yapacağını söyler', async ({ page }) => {
  await page.goto('/#hesap');
  await page.click('#accReset');
  await expect(page.locator('#accMsg')).toContainText('recep@test.com adresine bir bağlantı gönderdik');
});
