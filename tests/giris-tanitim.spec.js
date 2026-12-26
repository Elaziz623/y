// Giriş ekranı: Y'yi ilk kez açan ne olduğunu ve hesapsız deneyebileceğini kaydırmadan görür.
const { test, expect } = require('./fixtures');

test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('uygulamalar ve "Hesapsız dene" küçük telefonda ilk ekranda; gizlilik sayfasına gidip dönülür', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  await expect(page.locator('#aApps li')).toHaveCount(await page.evaluate(() => APPS.length));
  await expect(page.locator('#aApps li').first()).toHaveText('Fit');
  await expect(page.locator('#aGuest')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#tIn')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.click('#auth a[href="gizlilik.html"]');
  await expect(page.locator('h1')).toHaveText('Gizlilik');
  await page.click('a[aria-label="Geri"]');
  await expect(page.locator('#auth')).toBeVisible();
});

test('hesap oluştururken şifre kuralı baştan yazar', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#aPassL')).toHaveText('Şifre');
  await page.click('#tUp');
  await expect(page.locator('#aPassL')).toHaveText('Şifre (en az 8 karakter)');
  await page.click('#tIn');
  await expect(page.locator('#aPassL')).toHaveText('Şifre');
});
