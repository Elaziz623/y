// Gerçek kullanıcı gibi deneme: baştan sona ilk kullanım (tests/kullanici/senaryo.js) ve rastgele dokunan kullanıcı.
// Android (Chromium) ve iPhone (WebKit, "iphone" projesi) motorlarında çalışır; service worker açıktır, Firebase sahtedir.
const { test: base, expect } = require('@playwright/test');
const { baslat } = require('./kullanici/sunucu');
const { senaryo } = require('./kullanici/senaryo');
const { rastgele } = require('./kullanici/rastgele');

const test = base.extend({
  // eslint-disable-next-line no-empty-pattern
  site: [async ({}, use) => { const s = await baslat(); await use(s); s.kapat(); }, { scope: 'worker' }]
});
// Saat sabit: aynı kod her gün aynı sonucu versin
const SIMDI = new Date('2026-12-09T10:00:00+01:00');
test.beforeEach(({ context }) => context.clock.install({ time: SIMDI }));
test.use({ serviceWorkers: 'allow', contextOptions: { reducedMotion: 'no-preference' } });

function hatalar(page, liste) {
  page.on('pageerror', e => liste.push(String(e.stack || e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) liste.push(m.text()); });
  page.on('dialog', d => { liste.push('pencere açıldı: ' + d.message()); d.dismiss(); });
}

test('ilk kez açan biri: hesap, bütün uygulamalar, geri tuşu, internetsiz, kapatıp açma', async ({ context, page, site }) => {
  test.setTimeout(120000);
  const hata = [];
  hatalar(page, hata);
  const t = {
    page,
    geri: () => t.page.goBack(),
    internet: async acik => { site.kapali = !acik; await context.setOffline(!acik); },
    // Telefon arka plandaki uygulamayı kapatmış, kullanıcı yeniden açıyor: yeni sayfa, aynı adres. Playwright'ın WebKit'i "çevrimdışı"yken
    // sayfayı service worker'a sormadan reddediyor; o sırada sunucu kapalı kalır, çevrimdışı durumu sayfa açılınca geri gelir.
    kapatAc: async () => {
      const u = t.page.url(), y = await context.newPage();
      // Telefon kapatmadan önce hep arka plana alır; page.close() bunu bildirmez
      await t.page.evaluate(() => {
        for (const [k, v] of [['hidden', true], ['visibilityState', 'hidden']]) Object.defineProperty(document, k, { value: v, configurable: true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await t.page.waitForTimeout(300);
      await t.page.close();
      t.page = y; hatalar(y, hata);
      if (site.kapali) await context.setOffline(false);
      await y.goto(u);
      if (site.kapali) await context.setOffline(true);
    },
    adim: (ad, is) => test.step(ad, is)
  };
  await page.goto(site.url);
  await senaryo(t);
  expect(hata, 'JavaScript hatası olmamalı').toEqual([]);
});

// Rastgele dokunan kullanıcı: sabit tohumlarla her çalıştırmada aynı yolu izler. Uzun arama: node tests/kullanici/rastgele.js
for (const [dolu, ad] of [[false, 'boş hesapta'], [true, 'dolu hesapta']]) test(`rastgele dokununca ${ad} hiçbir ekran bozulmaz`, async ({ context, page, site }) => {
  test.setTimeout(90000);
  expect(await rastgele({ context, page, url: site.url, tohum: dolu ? 7 : 8, adim: 80, dolu, simdi: SIMDI })).toEqual([]);
});

test('internetsiz ilk açılış: hiçbir ekran boş kalmaz, bağlantı gelince açılır', async ({ context, page, site }) => {
  await context.addInitScript(() => { window.__TEST__ = { user: { uid: 'u-yeni', email: 'yeni@test.com', emailVerified: true } }; });
  await page.goto(site.url);
  await expect(page.locator('#home')).toBeVisible();
  await context.setOffline(true);
  await page.evaluate(() => { for (const s of SUBS) { s.stop(); s.start(user.uid); } });
  for (const h of await page.evaluate(() => SUBS.flatMap(s => s.views))) {
    await page.evaluate(x => { location.hash = x; }, h);
    await expect(page.locator('.screen.on .view.on'), h).toHaveText(/\S/);
    expect(await page.evaluate(() => document.querySelector('.screen.on .view.on').innerText.trim()), h).not.toBe('');
  }
  for (const h of ['ders', 'aliskanlik', 'alform', 'kelime']) {
    await page.evaluate(x => { location.hash = x; }, h);
    await expect(page.locator('#v-' + h)).toContainText('İnternet yok.');
  }
  // Form açıkken internet giderse yazı da değişir
  await page.evaluate(() => { location.hash = 'alform'; });
  await expect(page.locator('#alFY')).toBeVisible();
  await page.evaluate(() => { $('alFY').textContent = ''; window.dispatchEvent(new Event('offline')); });
  await expect(page.locator('#alFY')).toContainText('İnternet yok.');
  await context.setOffline(false);
  await expect(page.locator('#alF')).toBeVisible();
});
