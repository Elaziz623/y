// Takvim ayarları › Bildirimler: "Bildirimlere izin ver" düğmesi altındaki açıklamanın üstüne binmez.
const { test, expect } = require('./fixtures');

test.use({ viewport: { width: 360, height: 760 }, state: { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' } } });

test('bildirim izni düğmesi ile açıklama arasında boşluk var', async ({ page }) => {
  // Başsız tarayıcı izni kendiliğinden reddedebilir; düğme sadece izin sorulmamışken görünür
  await page.addInitScript(() => Object.defineProperty(Notification, 'permission', { get: () => 'default' }));
  await page.goto('/#tkayar');
  const dugme = page.locator('#tkNotifGo');
  await expect(dugme).toBeVisible();
  const a = await dugme.boundingBox(), b = await page.locator('#tkNotifGo + .tknote').boundingBox();
  expect(b.y - (a.y + a.height)).toBeGreaterThanOrEqual(6);
  expect(page.errors).toEqual([]);
});
