// Service worker kendi dosyalarını tarayıcının HTTP önbelleğinden değil sunucuya sorarak alır.
// Yoksa yeni sürümden hemen sonra eski index.html ile yeni cut.js karışabiliyordu (hatalar: cut.js "null" okuma).
const base = require('@playwright/test');
const { expect } = base;
const fs = require('fs');
const path = require('path');

base.test('yeni yayınlanan dosya eski HTTP önbelleğinden gelmez', async ({ browser }) => {
  const dir = path.join(__dirname, '..', 'tmp-tazelik'), f = path.join(dir, 'x.txt');
  fs.mkdirSync(dir, { recursive: true });
  const yil = Date.now() / 1000 - 365 * 864e2;
  fs.writeFileSync(f, 'eski'); fs.utimesSync(f, yil, yil); // uzun zamandır değişmemiş: tarayıcı kendiliğinden önbelleğe alır
  // Sayfa yönlendirmesi (route) HTTP önbelleğini kapattığı için burada route yok.
  const ctx = await browser.newContext({ serviceWorkers: 'allow', baseURL: 'http://127.0.0.1:4173' });
  try {
    const page = await ctx.newPage();
    await page.goto('/manifest.webmanifest');
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.register('sw.js');
      await new Promise(ok => { const w = reg.installing || reg.waiting || reg.active; if (w.state === 'activated') return ok(); w.addEventListener('statechange', () => w.state === 'activated' && ok()); });
    });
    await page.reload();
    expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    const get = () => page.evaluate(() => fetch('tmp-tazelik/x.txt').then(r => r.text()));
    expect(await get()).toBe('eski');
    fs.writeFileSync(f, 'yeni'); fs.utimesSync(f, yil + 864e2, yil + 864e2);
    expect(await get()).toBe('yeni');
  } finally {
    await ctx.close().catch(() => {});
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
