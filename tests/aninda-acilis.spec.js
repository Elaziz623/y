// Uygulama telefondaki kopyadan, internet beklemeden açılır; yeni sürüm arkadan iner ve sayfa kendiliğinden ona geçer (sw.js tazele, main.js guncelle).
const base = require('@playwright/test');
const { expect } = base;
const fs = require('fs');
const http = require('http');
const path = require('path');
const KOK = path.join(__dirname, '..');
const stub = fs.readFileSync(path.join(__dirname, 'firebase-stub.js'), 'utf8');
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/json' };

// GitHub Pages taklidi: bir yayının bütün dosyaları aynı saatte; surum/karisik/kapali testten değiştirilir
const test = base.test.extend({
  site: async ({}, use) => { // eslint-disable-line no-empty-pattern
    const d = { surum: '9.0.0', saat: Date.UTC(2026, 11, 1), karisik: false, ek: '', kapali: false, istek: 0, sw: '', swYok: false, dilTut: null };
    const s = http.createServer(async (q, r) => {
      d.istek++;
      if (d.dilTut && q.url.includes('/diller/')) await d.dilTut;
      if (d.kapali || d.swYok && q.url.startsWith('/sw.js')) { r.writeHead(503); r.end(); return; }
      const yol = new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html'), f = path.join(KOK, yol);
      if (!f.startsWith(KOK + path.sep) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
      let b = fs.readFileSync(f);
      if (yol === '/js/core.js') b = String(b).replace(/APP_VERSION='[^']*'/, `APP_VERSION='${d.surum}'`);
      if (yol === '/index.html') b = String(b).replace('</body>', d.ek + '</body>');
      if (yol === '/sw.js') b = String(b) + d.sw;
      const saat = d.saat - (d.karisik && yol === '/index.html' ? 600000 : 0);
      r.writeHead(200, { 'content-type': TUR[path.extname(f)] || 'application/octet-stream', 'last-modified': new Date(saat).toUTCString(), etag: `"${saat}-${b.length}"` });
      r.end(b);
    });
    await new Promise(ok => s.listen(0, '127.0.0.1', ok));
    d.url = `http://127.0.0.1:${s.address().port}/`;
    await use(d);
    s.closeAllConnections(); s.close();
  }
});
const ac = async (browser, site, swsiz) => {
  const ctx = await browser.newContext({ serviceWorkers: 'allow' });
  await ctx.route('**/firebasejs/**', r => r.fulfill({ contentType: 'text/javascript', body: r.request().url().includes('app-compat') ? stub : '' }));
  await ctx.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, r => r.fulfill({ body: '' }));
  await ctx.addInitScript(() => { window.__TEST__ = { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' } }; });
  const page = await ctx.newPage();
  await page.goto(site.url + '#hesap');
  if (!swsiz) await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  return { ctx, page };
};
const surum = page => page.evaluate(() => APP_VERSION);
const yeniYayin = site => { site.surum = '9.1.0'; site.saat += 3600000; };

test('sunucu cevap vermese de kopyadan açılır, kopya bozulmaz', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  site.kapali = true;
  await page.reload();
  await expect(page.locator('#s-hesap')).toBeVisible();
  await page.waitForTimeout(4000); // arkadan indirme denendi ve başarısız oldu
  await page.reload();
  await expect(page.locator('#s-hesap')).toBeVisible();
  expect(await surum(page)).toBe('9.0.0');
  await ctx.close();
});

const bekleyen = (page, v) => expect.poll(() => page.evaluate(() => guncelSurum), { timeout: 10000 }).toBe(v);
const gecti = (page, v) => expect.poll(() => surum(page).catch(() => ''), { timeout: 12000 }).toBe(v);

test('yeni sürüm arkadan iner, sormadan kendiliğinden açılır ve bir kez yenilenir', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site);
  await page.reload();
  expect(await surum(page)).toBe('9.0.0');
  await gecti(page, '9.1.0');
  await expect(page.locator('#s-hesap')).toBeVisible();
  let yuk = 0; page.on('load', () => yuk++);
  await page.waitForTimeout(4500);
  expect(yuk).toBe(0);
  await ctx.close();
});

test('dokunulan ekranda yenilenmez; ana menüye dönünce yenilenir', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site);
  await page.reload();
  await page.locator('#s-hesap h1, #s-hesap h2').first().click();
  await bekleyen(page, '9.1.0');
  await page.waitForTimeout(3500);
  expect(await surum(page)).toBe('9.0.0');
  await page.evaluate(() => { location.hash = 'ana'; });
  await gecti(page, '9.1.0');
  await ctx.close();
});

test('Y Kelime dil dosyası seçilmeden inmez; bir kez inince internetsiz açılır, yenisi arkadan iner', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  const saklanan = () => page.evaluate(async () => { const r = await caches.match('apps/kelime/diller/pt.js'); return r ? r.headers.get('etag') : null; });
  const yukle = () => page.evaluate(() => kwDilYukle('pt'));
  expect(await saklanan()).toBe(null);
  site.kapali = true;
  expect(await yukle()).toBe(false); // hiç inmemiş ve sunucu yok
  expect(await saklanan()).toBe(null); // hata cevabı saklanmaz
  site.kapali = false;
  expect(await yukle()).toBe(true);
  await expect.poll(saklanan).not.toBe(null);
  const ilk = await saklanan();
  site.kapali = true;
  await page.reload();
  expect(await yukle()).toBe(true);
  expect(await saklanan()).toBe(ilk);
  site.kapali = false;
  yeniYayin(site);
  await page.reload();
  expect(await yukle()).toBe(true);
  await expect.poll(saklanan).not.toBe(ilk);
  await ctx.close();
});

for (const [ne, inerken] of [['sonra', false], ['dosya inerken', true]]) test('ilk ziyarette seçilen dil, service worker ' + ne + ' hazır olursa da internetsiz açılır', async ({ browser, site }) => {
  site.swYok = true;
  const { ctx, page } = await ac(browser, site, true);
  const saklanan = () => page.evaluate(async () => !!await caches.match('apps/kelime/diller/pt.js'));
  let birak = () => {};
  if (inerken) site.dilTut = new Promise(ok => { birak = ok; });
  await page.evaluate(() => { window.indi = kwDilYukle('pt'); });
  if (!inerken) expect(await page.evaluate(() => window.indi)).toBe(true);
  site.swYok = false;
  await page.evaluate(() => navigator.serviceWorker.register('sw.js').then(() => 0));
  if (inerken) {
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    expect(await saklanan()).toBe(false);
  }
  birak();
  await expect.poll(saklanan).toBe(true);
  site.kapali = true;
  await page.reload();
  expect(await page.evaluate(() => kwDilYukle('pt'))).toBe(true);
  await ctx.close();
});

test('yarım kalmış iş varken yenilenmez, bitince yenilenir', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  const mesgul = () => page.evaluate(() => guncelMesgul());
  await page.evaluate(() => { location.hash = 'ana'; });
  await expect(page.locator('#home')).toBeVisible();
  expect(await mesgul()).toBe(false);
  // Form, not, kelime çalışması ve program ekranı
  for (const h of ['anform', 'notyaz', 'kwcalis', 'program', 'hedef', 'anliste']) {
    await page.evaluate(x => { location.hash = x; }, h);
    await expect.poll(mesgul).toBe(true);
  }
  await page.evaluate(() => { location.hash = 'ana'; });
  await expect.poll(mesgul).toBe(false);
  // Yarım yazı başka ekrana geçilse de korunur; giriş e-postası gibi işi bitmiş kutular engellemez
  const yaz = (id, v) => page.evaluate(([i, x]) => { const e = $(i); e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
  await yaz('aMail', 'a@b.co');
  expect(await mesgul()).toBe(false);
  await yaz('tkQI', 'yarın 10');
  expect(await mesgul()).toBe(true);
  await yaz('tkQI', '');
  expect(await mesgul()).toBe(false);
  // Süren iş ve hatırlatma kutusu
  expect(await page.evaluate(() => { hpBusy = true; const a = guncelMesgul(); hpBusy = false; $('accOut').disabled = true; const b = guncelMesgul(); $('accOut').disabled = false; $('tkToast').hidden = false; const c = guncelMesgul(); $('tkToast').hidden = true; return [a, b, c, guncelMesgul()]; })).toEqual([true, true, true, false]);
  // Dinlenme sayacı sürerken yeni sürüm gelir: sayaç bitince geçilir
  await page.evaluate(() => { restStart(); guncelHaber('9.1.0'); });
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => sessionStorage.getItem('y-guncel'))).toBe(null);
  const yuk = page.waitForEvent('load');
  await page.evaluate(() => restStop());
  await yuk;
  await ctx.close();
});

test('yenilenince sürüm değişmediyse döngüye girmez', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  let yuk = 0; page.on('load', () => yuk++);
  await page.evaluate(() => guncelHaber('9.9.9'));
  await expect.poll(() => yuk).toBe(1);
  await page.waitForFunction(() => typeof guncelHaber === 'function' && ready);
  await page.evaluate(() => guncelHaber('9.9.9'));
  await page.waitForTimeout(2500);
  expect(yuk).toBe(1);
  await ctx.close();
});

test('arkada uzun kalan sayfa öne gelince yeni sürüme bakar ve geçer', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  await page.locator('#s-hesap h1, #s-hesap h2').first().click();
  await page.evaluate(() => { location.hash = 'takvim'; });
  yeniYayin(site);
  await page.evaluate(() => {
    const saat = Date.now, gizli = v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); };
    gizli(true); Date.now = () => saat() + 2 * 3600000; gizli(false);
  });
  await gecti(page, '9.1.0');
  expect(await page.evaluate(() => location.hash)).toBe('#takvim');
  await ctx.close();
});

test('yayın sürerken iki sürüm karışıksa kopyaya dokunulmaz', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site); site.karisik = true;
  const n = site.istek;
  await page.reload();
  await expect.poll(() => site.istek - n, { timeout: 10000 }).toBeGreaterThan(20);
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => guncelSurum)).toBe('');
  site.karisik = false;
  await page.reload();
  expect(await surum(page)).toBe('9.0.0');
  await gecti(page, '9.1.0');
  await ctx.close();
});

test('açık sayfanın kopyası değişmez; inen sürüm sonraki açılışta geçer ve internetsiz açılır', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site);
  await page.reload();
  await page.locator('#s-hesap h1, #s-hesap h2').first().click(); // kullanılan ekran kendiliğinden yenilenmez
  await bekleyen(page, '9.1.0');
  // Aynı oturumda istenen dosya hâlâ eski sürümden: sürümler karışmaz
  expect(await page.evaluate(() => fetch('js/core.js').then(r => r.text()))).toContain("APP_VERSION='9.0.0'");
  site.kapali = true;
  await page.reload();
  await expect(page.locator('#s-hesap')).toBeVisible();
  expect(await surum(page)).toBe('9.1.0');
  await ctx.close();
});

test('yeni index.html listede olmayan bir dosya istiyorsa geçilmez', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site); site.ek = '<script src="js/yeni-dosya.js"></script>';
  const n = site.istek;
  await page.reload();
  await expect.poll(() => site.istek - n, { timeout: 10000 }).toBeGreaterThan(20);
  await page.waitForTimeout(700);
  expect(await page.evaluate(async () => (await caches.keys()).filter(k => k.startsWith('y-s-')).length)).toBe(1);
  await ctx.close();
});

test('yayın sürerken (karışık sürüm) service worker kurulmaz, uygulama ağdan açılır', async ({ browser, site }) => {
  site.karisik = true;
  const ctx = await browser.newContext({ serviceWorkers: 'allow' });
  await ctx.route('**/firebasejs/**', r => r.fulfill({ contentType: 'text/javascript', body: r.request().url().includes('app-compat') ? stub : '' }));
  await ctx.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, r => r.fulfill({ body: '' }));
  const page = await ctx.newPage();
  await page.goto(site.url);
  await expect(page.locator('#auth')).toBeVisible();
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => !!(r && r.active)))).toBe(false);
  await ctx.close();
});

test('sw.js değişince de haber verilir; eski düzenin Firebase dosyaları taşınır, eski setler birikmez', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  await page.evaluate(async () => {
    const c = await caches.open('y-v21');
    await c.put('https://www.gstatic.com/firebasejs/1.0.0/eski.js', new Response('eski'));
    await c.put('./js/core.js', new Response('eski'));
  });
  for (const v of ['9.1.0', '9.2.0', '9.3.0']) {
    site.surum = v; site.saat += 3600000; site.sw = '\n/* ' + v + ' */';
    await page.reload();
    await page.locator('#s-hesap h1, #s-hesap h2').first().click();
    await bekleyen(page, v);
    // Açık sayfa service worker yenilense de kendi sürümünün dosyalarını alır
    const kendi = await surum(page);
    expect(await page.evaluate(() => fetch('js/core.js').then(r => r.text()))).toContain(`APP_VERSION='${kendi}'`);
    await page.reload();
    expect(await surum(page)).toBe(v);
  }
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).filter(k => k.startsWith('y-s-')).length), { timeout: 10000 }).toBeLessThanOrEqual(2);
  expect(await page.evaluate(async () => [await caches.has('y-v21'), await (await caches.match('https://www.gstatic.com/firebasejs/1.0.0/eski.js')).text()])).toEqual([false, 'eski']);
  await ctx.close();
});

test('telefonda yer yoksa eski sürüm bozulmadan kalır', async ({ browser, site }) => {
  site.sw = `
let n=0;const put0=Cache.prototype.put;
Cache.prototype.put=function(q,r){return caches.keys().then(k=>k.filter(x=>x.startsWith('y-s-')).length>1&&++n>10?Promise.reject(new DOMException('dolu','QuotaExceededError')):put0.call(this,q,r))};`;
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site);
  for (let i = 0; i < 2; i++) {
    const n = site.istek;
    await page.reload();
    await expect.poll(() => site.istek - n, { timeout: 10000 }).toBeGreaterThan(20);
    await page.waitForTimeout(700);
    expect(await surum(page)).toBe('9.0.0');
    expect(await page.evaluate(() => guncelSurum)).toBe('');
  }
  expect(await page.evaluate(async () => (await caches.keys()).filter(k => k.startsWith('y-s-')).length)).toBe(1);
  await ctx.close();
});

test('telefonun önbelleği hata verirse uygulama ağdan açılır', async ({ browser, site }) => {
  site.sw = `
let bozuk=false;self.addEventListener('message',e=>{bozuk=e.data==='boz'});
for(const k of ['match','keys','has','open']){const f=CacheStorage.prototype[k];CacheStorage.prototype[k]=function(...a){return bozuk?Promise.reject(new Error('bozuk')):f.apply(this,a)}}`;
  const { ctx, page } = await ac(browser, site);
  await page.evaluate(() => navigator.serviceWorker.controller.postMessage('boz'));
  site.surum = '9.1.0';
  await page.reload();
  await expect(page.locator('#s-hesap')).toBeVisible();
  expect(await surum(page)).toBe('9.1.0');
  await ctx.close();
});

test('kopya yokken ağdan açılan sayfa, arkadan set inse de ağdan devam eder', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  await page.evaluate(() => caches.keys().then(k => Promise.all(k.map(x => caches.delete(x)))));
  await page.reload();
  await expect(page.locator('#s-hesap')).toBeVisible();
  await expect.poll(() => page.evaluate(async () => !!await caches.match('./tamam')), { timeout: 10000 }).toBe(true);
  site.surum = '9.1.0';
  expect(await page.evaluate(() => fetch('js/core.js').then(r => r.text()))).toContain("APP_VERSION='9.1.0'");
  await ctx.close();
});

test('yeni Firebase dosyası hata verirse saklanmaz, yeni sürüme geçilmez', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  let istendi = 0;
  await ctx.route('**/firebasejs/99.0.0/**', r => { istendi++; r.fulfill({ status: 503, body: 'hata' }); });
  yeniYayin(site); site.ek = '<script src="https://www.gstatic.com/firebasejs/99.0.0/firebase-app-compat.js"></script>';
  await page.reload();
  await expect.poll(() => istendi, { timeout: 10000 }).toBeGreaterThan(0);
  await page.waitForTimeout(700);
  expect(await page.evaluate(async () => [(await caches.keys()).filter(k => k.startsWith('y-s-')).length, !!await caches.match('https://www.gstatic.com/firebasejs/99.0.0/firebase-app-compat.js')])).toEqual([1, false]);
  await ctx.close();
});
