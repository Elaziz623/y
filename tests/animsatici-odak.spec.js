// Yeni anımsatıcı / yeni liste formu açılınca imleç başlığa gelir; ama kullanıcı o arada başka bir alana
// dokunduysa imleç oradan alınmaz (yoksa not için yazılan metin başlığa karışır).
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.use({ state: { user: RECEP } });
test.afterEach(async ({ page }) => { expect(page.errors, 'sayfada JavaScript hatası olmamalı').toEqual([]); });

// Formu açar ve form çizilir çizilmez (gecikmeli odaklamadan önce) verilen öğeye odaklanır; 200 ms sonraki odağı döndürür
const openAndFocus = (page, hash, sel) => page.evaluate(([h, s]) => new Promise(done => {
  window.addEventListener('hashchange', () => {
    if (s) document.querySelector(s).focus();
    setTimeout(() => done(document.activeElement.id || document.activeElement.dataset.anc), 200);
  }, { once: true });
  location.hash = h;
}), [hash, sel]);

for (const [ad, hash, baslik, baska, beklenen] of [
  ['anımsatıcı', 'anform', 'anN', '#anNot', 'anNot'],
  ['liste', 'anlform', 'anLN', '#anLCols [data-anc="2"]', '2']
]) {
  test(`yeni ${ad} formu: imleç başlığa gelir, başka alana dokunulduysa oradan alınmaz`, async ({ page }) => {
    await page.goto('/#animsatici');
    await expect(page.locator('#anSt')).toHaveText('Kaydedildi');
    expect(await openAndFocus(page, hash, null)).toBe(baslik);
    await page.evaluate(() => { location.hash = 'animsatici'; });
    await expect(page.locator('#v-animsatici')).toBeVisible();
    expect(await openAndFocus(page, hash, baska)).toBe(beklenen);
  });
}
