// Açılış onarımı (js/hata.js hataOnar): yeni sürüm yayınlanırken eski index.html ile yeni betikler karışıp açılışta
// hata olursa, Y'nin önbelleği silinip sayfa bir kez yeniden yüklenir; 10 dakikada en fazla bir kez, internet yoksa hiç.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };

// Eski index.html taklidi: yeni cut.js'in aradığı bir öğe yok → cut.js açılışta yarıda kalır
const kok = u => new URL(u).pathname === '/';
const eski = async r => {
  const res = await r.fetch();
  r.fulfill({ response: res, body: (await res.text()).replace('id="wShare"', 'id="wShare-eski"') });
};
const eskiHtml = page => page.route(kok, eski);

test.describe('Açılış onarımı', () => {
  test.use({ state: { user: RECEP }, hataOlur: true });

  test('açılışta hata olursa önbellek silinip bir kez yeniden yüklenir', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#home')).toBeVisible();
    await page.evaluate(async () => { await caches.open('y-v17'); await caches.open('baska-site'); });
    let yukleme = 0;
    page.on('request', r => { if (r.resourceType() === 'document') yukleme++; });
    await eskiHtml(page);
    await page.reload();
    // Bozuk açılış → onarım yüklemesi (yükleme = sayfa isteği); ikinci kez de bozuk ama artık yenilemez (döngü yok)
    await expect.poll(() => yukleme).toBe(2);
    await page.waitForTimeout(500);
    expect(yukleme).toBe(2);
    expect(page.errors.join('\n')).toMatch(/null/);
    expect(await page.evaluate(() => caches.keys())).toEqual(['baska-site']);
    expect(await page.evaluate(() => +sessionStorage.getItem('y-onarim'))).toBeGreaterThan(0);

    // Dosyalar düzelince uygulama normal açılır
    await page.unroute(kok, eski);
    await page.reload();
    await expect(page.locator('#home')).toBeVisible();
  });

  test('internet yoksa yenilemez', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }));
    let yukleme = 0;
    page.on('request', r => { if (r.resourceType() === 'document') yukleme++; });
    await eskiHtml(page);
    await page.goto('/');
    await page.waitForTimeout(800);
    expect(yukleme).toBe(1);
    expect(await page.evaluate(() => sessionStorage.getItem('y-onarim'))).toBeNull();
  });

  test('açılıştan sonraki hata sayfayı yenilemez', async ({ page }) => {
    await page.goto('/#bugun');
    await expect(page.locator('#v-bugun')).toBeVisible();
    let yukleme = 0;
    page.on('request', r => { if (r.resourceType() === 'document') yukleme++; });
    await page.addScriptTag({ url: '/tests/stubs/hata-at.js' });
    await page.waitForTimeout(500);
    expect(yukleme).toBe(0);
    expect(await page.evaluate(() => sessionStorage.getItem('y-onarim'))).toBeNull();
  });
});
