// Uygulama telefondaki kopyadan, internet beklemeden açılır; yeni sürüm arkadan iner ve sonraki açılışta gelir (sw.js tazele).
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
    const d = { surum: '9.0.0', saat: Date.UTC(2026, 11, 1), karisik: false, ek: '', kapali: false, istek: 0 };
    const s = http.createServer((q, r) => {
      d.istek++;
      if (d.kapali) { r.writeHead(503); r.end(); return; }
      const yol = new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html'), f = path.join(KOK, yol);
      if (!f.startsWith(KOK + path.sep) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
      let b = fs.readFileSync(f);
      if (yol === '/js/core.js') b = String(b).replace(/APP_VERSION='[^']*'/, `APP_VERSION='${d.surum}'`);
      if (yol === '/index.html') b = String(b).replace('</body>', d.ek + '</body>');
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
const ac = async (browser, site) => {
  const ctx = await browser.newContext({ serviceWorkers: 'allow' });
  await ctx.route('**/firebasejs/**', r => r.fulfill({ contentType: 'text/javascript', body: r.request().url().includes('app-compat') ? stub : '' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '' }));
  await ctx.addInitScript(() => { window.__TEST__ = { user: { uid: 'u-recep', email: 'recep@test.com', emailVerified: true, password: 'dogru123' } }; });
  const page = await ctx.newPage();
  await page.goto(site.url + '#hesap');
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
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

test('yeni sürüm arkadan iner, haber verilir, yenileyince açılır', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site);
  await page.reload();
  expect(await surum(page)).toBe('9.0.0');
  await expect(page.locator('#yeniVer')).toBeVisible({ timeout: 10000 });
  const yuk = page.waitForEvent('load');
  await page.click('#yeniVer');
  await yuk;
  expect(await surum(page)).toBe('9.1.0');
  await expect(page.locator('#yeniVer')).toBeHidden();
  await ctx.close();
});

test('yayın sürerken iki sürüm karışıksa kopyaya dokunulmaz', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site); site.karisik = true;
  const n = site.istek;
  await page.reload();
  await expect.poll(() => site.istek - n, { timeout: 10000 }).toBeGreaterThan(20);
  await page.waitForTimeout(700);
  await expect(page.locator('#yeniVer')).toBeHidden();
  site.karisik = false;
  await page.reload();
  expect(await surum(page)).toBe('9.0.0');
  await expect(page.locator('#yeniVer')).toBeVisible({ timeout: 10000 });
  await ctx.close();
});

test('ana menüdeyken uygulamadan çıkılınca yeni sürüme geçilir, başka ekranda geçilmez', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site);
  await page.reload();
  await expect(page.locator('#yeniVer')).toBeVisible({ timeout: 10000 });
  const gizle = () => page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await gizle();
  await page.waitForTimeout(300);
  expect(await surum(page)).toBe('9.0.0');
  await page.evaluate(() => { location.hash = '#ana'; });
  await expect(page.locator('#home')).toBeVisible();
  // Dinlenme sayacı çalışırken de geçilmez (yenilenince kaybolurdu)
  await page.evaluate(() => restStart(60));
  await gizle();
  await page.waitForTimeout(300);
  expect(await surum(page)).toBe('9.0.0');
  await page.evaluate(() => restStop());
  const yuk = page.waitForEvent('load');
  await gizle();
  await yuk;
  expect(await surum(page)).toBe('9.1.0');
  await ctx.close();
});

test('açık sayfanın kopyası değişmez; inen sürüm sonraki açılışta geçer ve internetsiz açılır', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site);
  await page.reload();
  await expect(page.locator('#yeniVer')).toBeVisible({ timeout: 10000 });
  // Aynı oturumda istenen dosya hâlâ eski sürümden: sürümler karışmaz
  expect(await page.evaluate(() => fetch('js/core.js').then(r => r.text()))).toContain("APP_VERSION='9.0.0'");
  site.kapali = true;
  await page.reload();
  await expect(page.locator('#s-hesap')).toBeVisible();
  expect(await surum(page)).toBe('9.1.0');
  expect(await page.evaluate(() => caches.has('y-yeni'))).toBe(false);
  await ctx.close();
});

test('yeni index.html listede olmayan bir dosya istiyorsa geçilmez', async ({ browser, site }) => {
  const { ctx, page } = await ac(browser, site);
  yeniYayin(site); site.ek = '<script src="js/yeni-dosya.js"></script>';
  const n = site.istek;
  await page.reload();
  await expect.poll(() => site.istek - n, { timeout: 10000 }).toBeGreaterThan(20);
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => caches.has('y-yeni'))).toBe(false);
  await ctx.close();
});

test('yayın sürerken (karışık sürüm) service worker kurulmaz, uygulama ağdan açılır', async ({ browser, site }) => {
  site.karisik = true;
  const ctx = await browser.newContext({ serviceWorkers: 'allow' });
  await ctx.route('**/firebasejs/**', r => r.fulfill({ contentType: 'text/javascript', body: r.request().url().includes('app-compat') ? stub : '' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '' }));
  const page = await ctx.newPage();
  await page.goto(site.url);
  await expect(page.locator('#auth')).toBeVisible();
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => !!(r && r.active)))).toBe(false);
  await ctx.close();
});
