// Yeni kullanıcıya başkasının sayıları gösterilmez: Y Fit hedefi hesaplanana kadar boş, Y Bütçe para birimi ülkesine göre.
const { test, expect } = require('./fixtures');

const RECEP = { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' };
test.use({ state: { user: RECEP } });
const FIT = 'users/u-recep/apps/cutplan', BT = 'users/u-recep/apps/butce';
test.beforeEach(async ({ page }) => { await page.clock.install({ time: new Date('2026-12-09T10:00:00+01:00') }); });
test.afterEach(async ({ page }) => { expect(page.errors || [], 'sayfada JavaScript hatası olmamalı').toEqual([]); });
const btCfg = page => page.evaluate(d => JSON.parse((window.__fb.docs[d] || {}).cfg || 'null'), BT);
const ekle = async page => { await page.fill('#btA', '10'); await page.click('[data-btq="market"]'); await expect(page.locator('#btSt')).toHaveText('Kaydedildi'); };

test.describe('Y Fit hedefi', () => {
  test.use({ state: { user: RECEP } });

  test('Beslenme hedef göstermez, hesaplayınca aynı ekrana döner ve hedef görünür', async ({ page }) => {
    await page.goto('/#menu');
    await expect(page.locator('#fK')).toHaveText('0 kcal');
    await expect(page.locator('#fKr')).toBeHidden();
    await page.click('#fOner');
    await expect(page.locator('#onerNone')).toContainText('önce kalori ve protein hedefin gerekli');
    await page.click('#fHy a');
    await page.click('#hVaz'); // vazgeçince de geldiği yere
    await expect(page).toHaveURL(/#menu$/);
    await page.click('#fHy a');
    await page.click('[data-hsex="k"]');
    await page.fill('#hAge', '40'); await page.fill('#hCm', '165'); await page.fill('#hKg', '62,5');
    await page.click('[data-hnext]');
    await page.click('[data-hv="1.375"]');
    await page.click('[data-hv="koru"]');
    await page.click('#hUse');
    await expect(page).toHaveURL(/#menu$/);
    await expect(page.locator('#fHy')).toBeHidden();
    await expect(page.locator('#fK')).toHaveText(/^0 \/ [\d.]+ kcal$/);
  });

  test('Plan, Vücut ve Haftalık plan hedefi uydurmaz; hedefsiz günlük ve tartı çalışır', async ({ page }) => {
    await page.goto('/#plan');
    await expect(page.locator('#planLead')).toContainText('hedefin henüz yok');
    await expect(page.locator('#planHy')).toBeVisible();
    await expect(page.locator('#planT')).not.toContainText('Kalori');
    await page.goto('/#hafta');
    await expect(page.locator('#hpHy')).toBeVisible();
    await expect(page.locator('#hpGo')).toHaveCount(0);
    await page.evaluate(() => { S.w = [{ d: '2026-12-07', kg: 60 }, { d: '2026-12-08', kg: 59 }]; S.log = { '2026-12-09': [{ id: 'a', n: 'x', q: 1, kcal: 500, p: 20, src: 'man', t: 1 }] }; save(); });
    await page.goto('/#kilo');
    await expect(page.locator('#stLast')).toHaveText('59,0');
    await expect(page.locator('#stLeftB')).toBeHidden();
    await expect(page.locator('#wHy')).toBeVisible();
    await expect(page.locator('#chart circle')).toHaveCount(2);
    await expect(page.locator('#chart rect')).toHaveCount(0);
    await expect(page.locator('#v-kilo')).not.toContainText('Tebrikler');
    await page.goto('/#menu');
    await expect(page.locator('#fWeekS')).toHaveText('Ortalama 500 kcal');
    await page.goto('/#ana');
    await expect(page.locator('#hTodayL')).toContainText('500 kcal · 20 g protein');
  });

  test('ayarlarda hedefe dokunmadan antrenman kaydedilir; bir hedef yazılırsa hepsi istenir', async ({ page }) => {
    await page.goto('/#ayarlar');
    await expect(page.locator('#cHdS')).toHaveText('Henüz belirlenmedi');
    await page.click('#cHd > summary');
    await page.fill('#cKLo', '2000');
    await page.click('#cfgForm button[type=submit]');
    await expect(page.locator('#cErr')).toContainText('için iki sayı yaz');
    await page.fill('#cKLo', '');
    await page.selectOption('#cMode', 'bulk'); // sadece tür seçmek de hedef yazmaya başlamaktır
    await page.click('#cfgForm button[type=submit]');
    await expect(page.locator('#cErr')).toContainText('Hedef kilo için iki sayı yaz');
    await page.selectOption('#cMode', 'cut');
    await page.click('#cfgForm button[type=submit]');
    await expect(page.locator('#v-bugun')).toBeVisible();
    const c = await page.evaluate(d => JSON.parse(window.__fb.docs[d].cfg), FIT);
    expect(c.saved).toBe(true);
    expect(c.kcalHi).toBeUndefined();
    expect(c.mode).toBeUndefined();
  });
});

test('çevrimdışı boş kopyada hedef sorulmaz, ayarın üstüne yazılmaz', async ({ page }) => {
  await page.goto('/#menu');
  await expect(page.locator('#fHy')).toBeVisible();
  await page.evaluate(() => { cpSrv = false; renderAll(); });
  await expect(page.locator('#fHy')).toBeHidden();
});

test.describe('kendi hedefi olan kullanıcı', () => {
  test.use({ state: { user: RECEP, docs: { [FIT]: { v: 2, t: 1, cfg: JSON.stringify({ kcalLo: 1800, kcalHi: 1900, saved: true }) } } } });
  test('ayarlar doğrudan açılınca form kendi değerleriyle dolar', async ({ page }) => {
    await page.goto('/#ayarlar');
    await expect(page.locator('#cKHi')).toHaveValue('1900');
  });
});

test.describe('Y Bütçe para birimi', () => {
  test.describe('Türkiye', () => {
    test.use({ state: { user: RECEP }, timezoneId: 'Europe/Istanbul' });
    test('lira ile başlar, ilk kayıtta ayara yazılır', async ({ page }) => {
      await page.goto('/#butce');
      await expect(page.locator('#btPbL')).toHaveText('Tutar (₺)');
      expect(await btCfg(page)).toBeNull(); // sadece bakınca bir şey yazılmaz
      await ekle(page);
      expect((await btCfg(page)).pb).toBe('TRY');
      await expect(page.locator('#btPbL')).toHaveText('Tutar (₺)');
    });
  });
  test.describe('sunucu cevabı gelmeden', () => {
    test.use({ state: { user: RECEP }, timezoneId: 'Europe/Istanbul' });
    test('eklenen kayıt yeni kullanıcıyı eski kullanıcı yapmaz', async ({ page }) => {
      await page.goto('/#butce');
      await expect(page.locator('#btSt')).toHaveText('Kaydedildi');
      // Cevap gelmeden önceki durum: yeni kullanıcı mı bilinmiyor
      await page.evaluate(() => { btYeniK = null; btSrv = btMainSrv = false; btPut('x', { a: 500, k: 'market', d: '2026-12-09', c: 1 }); });
      await expect(page.locator('#btPbL')).toHaveText('Tutar (₺)');
      await page.evaluate(() => { btSrv = btMainSrv = true; btKarar(); });
      await expect.poll(async () => (await btCfg(page) || {}).pb).toBe('TRY');
    });
  });
  test.describe('aylar gelmeden ayar yazılırsa', () => {
    test.use({ state: { user: RECEP }, timezoneId: 'Europe/Istanbul' });
    test('her ay tekrarlanan ilk kayıt para birimini KM yapmaz', async ({ page }) => {
      await page.goto('/#butce');
      await expect(page.locator('#btSt')).toHaveText('Kaydedildi');
      await page.evaluate(() => {
        btYeniK = null; btSrv = false;
        const x = { a: 500000, k: 'ev', d: '2026-12-09', c: 1 };
        btPut('x', x, Object.assign({}, btCfg, { tek: [{ i: 'x', a: 500000, k: 'ev', gn: 9, b: '2026-12' }] }));
      });
      await page.evaluate(() => { btSrv = true; btKarar(); });
      await expect.poll(async () => (await btCfg(page) || {}).pb).toBe('TRY');
      expect((await btCfg(page)).tek).toHaveLength(1);
      await expect(page.locator('#btPbL')).toHaveText('Tutar (₺)');
    });
  });
  test.describe('Almanya', () => {
    test.use({ state: { user: RECEP }, timezoneId: 'Europe/Berlin' });
    test('avro ile başlar, ayar ekranında da seçili', async ({ page }) => {
      await page.goto('/#butce');
      await expect(page.locator('#btPbL')).toHaveText('Tutar (€)');
      await page.goto('/#btayar');
      await expect(page.locator('#btSP')).toHaveValue('EUR');
    });
  });
  test.describe('kaydı olan eski kullanıcı', () => {
    test.use({ state: { user: RECEP, docs: { [BT]: { v: 1, t: 1 }, [BT + '/ay/2026-12']: { t: 1, h: { a: JSON.stringify({ a: 500, k: 'market', d: '2026-12-01', c: 1 }) } } } }, timezoneId: 'Europe/Istanbul' });
    test('para birimi değişmez', async ({ page }) => {
      await page.goto('/#butce');
      await expect(page.locator('#btPbL')).toHaveText('Tutar (KM)');
      await ekle(page);
      expect(await btCfg(page)).toBeNull();
    });
    test('tek kaydını silip geri alınca da değişmez', async ({ page }) => {
      await page.goto('/#butce');
      await page.evaluate(() => btPut('a', null));
      await expect(page.locator('#btPbL')).toHaveText('Tutar (KM)');
      await page.evaluate(() => btPut('a', { a: 500, k: 'market', d: '2026-12-01', c: 1 }));
      await expect(page.locator('#btSt')).toHaveText('Kaydedildi');
      expect(await btCfg(page)).toBeNull();
    });
  });
});
