// Hiç verisi olmayan yeni hesap: her ekranda nereden başlanacağı belli, boş grafik ve örnek planın sayıları yok.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const WED = new Date('2026-12-09T10:00:00+01:00');
test.use({ state: { user: RECEP } });
test.beforeEach(async ({ page }) => { await page.clock.install({ time: WED }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });

test('ana menü: karşılama; ilk kayıttan sonra yerine Bugün kartı gelir', async ({ page }) => {
  await page.goto('/#ana');
  await expect(page.locator('#hIlk')).toContainText('Başlamak için bir uygulama seç.');
  await expect(page.locator('#hToday')).toBeHidden();
  const aciklama = page.locator('#apps .tile').first().locator('span', { hasText: 'Antrenman, kilo ve menü' });
  await expect(aciklama).toBeVisible();
  await page.evaluate(() => { S.w.push({ d: '2026-12-09', kg: 79.9 }); save(); });
  await expect(page.locator('#hTodayL')).toContainText('79,9 kg · bugün');
  await expect(page.locator('#hIlk')).toBeHidden();
  await expect(aciklama).toBeHidden(); // uygulamaları tanıyor: kısa kartlar
});

test('Y Fit: programını hazırla düğmesi; boş grafikler gizli, ikinci tartıda grafik gelir', async ({ page }) => {
  await page.goto('/#kilo');
  await expect(page.locator('#wBos')).toContainText('Kilonu yaz');
  await expect(page.locator('#wStats')).toBeHidden();
  await expect(page.locator('#chart')).toBeHidden();
  await page.fill('#wIn', '80');
  await page.click('#wForm button[type="submit"]');
  await expect(page.locator('#wBos')).toHaveText('Bir gün daha tartıl, grafiğin burada çıksın.');
  await expect(page.locator('#wStats')).toBeVisible();
  await page.fill('#wDate', '2026-12-08');
  await page.fill('#wIn', '80,4');
  await page.click('#wForm button[type="submit"]');
  await expect(page.locator('#wBos')).toBeHidden();
  await expect(page.locator('#chart circle')).toHaveCount(2);

  await page.goto('/#menu');
  await expect(page.locator('#fHint')).toBeHidden();
  await expect(page.locator('#fWeekC')).toBeHidden();

  await page.goto('/#bugun');
  await page.locator('#sample').getByText('Programımı hazırla').click();
  await expect(page).toHaveURL(/#program$/);
});

test('Y Anımsatıcı ve Y Takvim: ilk adım düğmesi; takvimde örnek plan görünmez', async ({ page }) => {
  await page.goto('/#animsatici');
  await expect(page.locator('#anAra')).toBeHidden();
  await expect(page.locator('#anHF')).toBeHidden();
  await page.click('#anIlk');
  await expect(page).toHaveURL(/#anform$/);
  await page.fill('#anN', 'Kitap al');
  await page.click('#anForm button[type="submit"]');
  await page.goto('/#animsatici');
  await expect(page.locator('#anAra')).toBeVisible();
  await expect(page.locator('#anHF')).toBeVisible();
  await expect(page.locator('#anBos')).toBeHidden();

  // Tartı girmek örnek planı kullanıcının planı yapmaz; set işaretlemek yapar
  await page.evaluate(() => { S.w.push({ d: '2026-12-09', kg: 80 }); save(); });
  await page.goto('/#takvim');
  await expect(page.locator('#tkGrid button.sel')).toBeVisible();
  await expect(page.locator('#tkFitL')).toContainText('80,0 kg');
  await expect(page.locator('#tkFitL')).not.toContainText('Antrenman');
  await page.evaluate(() => { S.sets['2026-12-08'] = { Plank: [true] }; save(); });
  await expect(page.locator('#tkFitL')).toContainText('Lower A');
});

test('veri yüklenirken ya da çevrimdışı boş önbellekte yeni kullanıcı gibi davranmaz', async ({ page }) => {
  await page.goto('/#ana');
  await expect(page.locator('#hIlk')).toBeVisible();
  // Yanlışlıkla işaretlenip geri alınan set kayıt sayılmaz
  await page.evaluate(() => { S.sets['2026-12-09'] = { Squat: [false] }; homeToday(); });
  await expect(page.locator('#hIlk')).toBeVisible();
  await page.evaluate(() => { cpSrv = false; homeToday(); });
  await expect(page.locator('#hIlk')).toBeHidden();
  await expect(page.locator('#hToday')).toBeHidden();
  await page.evaluate(() => { cpMain = undefined; homeToday(); });
  await expect(page.locator('#hIlk')).toBeHidden();
  await expect(page.locator('#hToday')).toBeHidden();
  await page.evaluate(() => { renderWeight(); });
  expect(await page.locator('#wBos').textContent()).toBe('Yükleniyor…');
  await page.goto('/#tkliste');
  await expect(page.locator('#tkLstAdd')).toBeVisible();
  await page.evaluate(() => { tkLoaded = false; tkRenderList(); });
  await expect(page.locator('#tkLst')).toContainText('Yükleniyor…');
  await expect(page.locator('#tkLstAdd')).toHaveCount(0);
});
