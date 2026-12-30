// Uygulama içi hata kaydı (js/hata.js): yakalanmayan hata sessizce kaydedilir, kişisel veri temizlenir,
// saatte en fazla 1 kez errors/{uid}_{saat} belgesine gönderilir.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
const errorDocs = page => page.evaluate(() => Object.entries(window.__fb.docs).filter(([k]) => k.startsWith('errors/')));
const kayit = page => page.evaluate(() => JSON.parse(localStorage.getItem('y-hata') || '[]'));

test.describe('Hata kaydı', () => {
  test.use({ state: { user: RECEP }, hataOlur: true });

  test('yakalanmayan hata kişisel veri olmadan kaydedilip gönderilir', async ({ page }) => {
    await page.goto('/#bugun');
    await expect(page.locator('#v-bugun')).toBeVisible();
    await page.addScriptTag({ url: '/tests/stubs/hata-at.js' });
    await expect.poll(() => kayit(page)).toHaveLength(1);
    const [e] = await kayit(page);
    expect(e.m).toContain('SyntaxError');
    expect(e.m).not.toContain('recep@test.com');
    expect(e.m).not.toContain('gizli');
    expect(e.s).toMatch(/^hataAt@tests\/stubs\/hata-at\.js:2:\d+$/);
    expect(e.v).toBe('bugun');

    // Aynı hata tekrar olursa yeni satır değil sayaç artar
    await page.addScriptTag({ url: '/tests/stubs/hata-at.js?2' });
    await expect.poll(async () => (await kayit(page))[0].n).toBe(2);

    await page.evaluate(() => hataGonder());
    const docs = await errorDocs(page);
    expect(docs).toHaveLength(1);
    const [id, d] = docs[0];
    expect(Object.keys(d).sort()).toEqual(['created', 'list', 'ua', 'uid', 'version']);
    expect(id).toBe('errors/u-recep_' + Math.floor(d.created / 3600000));
    expect(d.uid).toBe('u-recep');
    expect(JSON.stringify(d)).not.toContain('recep@test.com');
    expect(JSON.parse(d.list)[0].n).toBe(2);
    expect(await kayit(page)).toEqual([]);

    // Aynı saatte ikinci gönderim yok (kurallar da reddeder); kayıt bir sonraki saate kalır
    await page.addScriptTag({ url: '/tests/stubs/hata-at.js?3' });
    await expect.poll(() => kayit(page)).toHaveLength(1);
    await page.evaluate(() => hataGonder());
    expect(await errorDocs(page)).toHaveLength(1);
    expect(await kayit(page)).toHaveLength(1);
  });

  test('internet hataları ve başka kaynaklı hatalar kaydedilmez', async ({ page }) => {
    await page.goto('/#bugun');
    await expect(page.locator('#v-bugun')).toBeVisible();
    await page.evaluate(() => {
      Promise.reject(new TypeError('Failed to fetch'));
      Promise.reject(Object.assign(new Error('Firestore çevrimdışı'), { code: 'unavailable' }));
      setTimeout(() => { throw new Error('eklentiden gelen hata'); }, 0);
    });
    await page.waitForTimeout(300);
    expect(await kayit(page)).toEqual([]);
  });

  test('giriş yapılmadan gönderilmez', async ({ page }) => {
    await page.addInitScript(() => { window.__TEST__ = {}; });
    await page.goto('/');
    await expect(page.locator('#auth')).toBeVisible();
    await page.addScriptTag({ url: '/tests/stubs/hata-at.js' });
    await expect.poll(() => kayit(page)).toHaveLength(1);
    await page.evaluate(() => hataGonder());
    expect(await errorDocs(page)).toEqual([]);
  });
});
