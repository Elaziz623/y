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
  await expect(bolum.locator('summary b')).toHaveText(['Sorun bildir', 'Paylaş', 'Verilerim', 'Kullanımım', 'Hesabı sil']);
  await expect(page.locator('#s-hesap details.acl[open]')).toHaveCount(0);
  await expect(page.locator('#delOpen')).toBeHidden();
  for (const [kart, ic] of [['#repCard', '#repGo'], ['#shareCard', '#shareBtn'], ['#dataCard', '#expBtn'], ['#kulCard', '#kulKopya'], ['#delCard', '#delOpen']]) {
    await page.click(kart + ' summary');
    await expect(page.locator(ic)).toBeVisible();
    await page.click(kart + ' summary');
    await expect(page.locator(ic)).toBeHidden();
  }
});
